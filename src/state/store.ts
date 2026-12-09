import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useSyncExternalStore } from 'react';
import { BUILTIN_EXERCISES, UNKNOWN_EXERCISE } from '@/lib/catalog';
import { workoutsToCsv } from '@/lib/csv';
import { addD, fShort, todayKey } from '@/lib/dates';
import { disp, toKg } from '@/lib/format';
import { prevPerf, sortedKeys, sumW } from '@/lib/stats';
import { DEFAULT_SETTINGS, type Draft, type Exercise, type SetEntry, type Settings, type Workout, type Workouts } from '@/lib/types';
import { backend, SignInCancelled, withTimeout, type AppUser } from '@/data';
import { shareCsv } from '@/data/exportFile';

export type EditorRow = { w: string; r: string };
export type Editor = { exId: string; idx: number | null; sets: EditorRow[] };
export type ConfirmAction = 'replaceSets' | 'deleteWorkout' | 'deleteAccount';
export type Confirm = { title: string; body: string; ok: string; action: ConfirmAction; danger?: boolean; date?: string };
export type CustomForm = { name: string; cat: string; editId: string | null; fromLog: boolean };

export type AppState = {
  auth: 'loading' | 'signedOut' | 'signedIn';
  user: AppUser | null;
  loginState: 'idle' | 'loading' | 'error';
  dataLoaded: boolean;
  workouts: Workouts;
  customEx: Exercise[];
  settings: Settings;
  /** Unsaved edits per date, kept on the device. */
  drafts: Record<string, Draft>;
  logDate: string;
  editor: Editor | null;
  query: string;
  histDate: string;
  calMonth: string;
  sheet: null | 'cal' | 'custom';
  customForm: CustomForm;
  confirm: Confirm | null;
  toast: string | null;
  saving: boolean;
  saveError: boolean;
  lastComplete: boolean;
  homeRange: 'week' | '30d';
};

const SAVE_TIMEOUT_MS = 12000;
const clone = <T,>(o: T): T => JSON.parse(JSON.stringify(o));
const draftsKey = (uid: string) => 'ft:drafts:' + uid;

const initial = (): AppState => {
  const t = todayKey();
  return {
    auth: 'loading',
    user: null,
    loginState: 'idle',
    dataLoaded: false,
    workouts: {},
    customEx: [],
    settings: DEFAULT_SETTINGS,
    drafts: {},
    logDate: t,
    editor: null,
    query: '',
    histDate: t,
    calMonth: t.slice(0, 7),
    sheet: null,
    customForm: { name: '', cat: 'Chest', editId: null, fromLog: false },
    confirm: null,
    toast: null,
    saving: false,
    saveError: false,
    lastComplete: false,
    homeRange: 'week',
  };
};

/**
 * App-wide state and actions. A direct port of the prototype's component
 * logic, with persistence delegated to the backend (Firebase or demo).
 */
class Store {
  state: AppState = initial();
  private listeners = new Set<() => void>();
  private unsubData: (() => void) | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | undefined;
  private exCache: { src: Exercise[]; all: Exercise[] } | null = null;

  constructor() {
    backend.onAuthChange((u) => this.onAuth(u));
  }

  // ── plumbing ────────────────────────────────────────────────
  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  get = () => this.state;
  set(patch: Partial<AppState> | ((s: AppState) => Partial<AppState> | null)) {
    const p = typeof patch === 'function' ? patch(this.state) : patch;
    if (!p) return;
    const prevDrafts = this.state.drafts;
    this.state = { ...this.state, ...p };
    if (this.state.drafts !== prevDrafts) this.persistDrafts();
    this.listeners.forEach((l) => l());
  }
  private persistDrafts() {
    const uid = this.state.user?.uid;
    if (uid) AsyncStorage.setItem(draftsKey(uid), JSON.stringify(this.state.drafts)).catch(() => {});
  }

  // ── auth & data ─────────────────────────────────────────────
  private async onAuth(u: AppUser | null) {
    this.unsubData?.();
    this.unsubData = null;
    if (!u) {
      const t = todayKey();
      this.set({ ...initial(), auth: 'signedOut', loginState: this.state.loginState === 'error' ? 'error' : 'idle', logDate: t });
      return;
    }
    let drafts: Record<string, Draft> = {};
    try {
      drafts = JSON.parse((await AsyncStorage.getItem(draftsKey(u.uid))) || '{}');
    } catch {}
    this.set({ auth: 'signedIn', user: u, loginState: 'idle', dataLoaded: false, drafts });
    this.unsubData = backend.subscribe(u.uid, {
      onWorkouts: (workouts) => this.set({ workouts, dataLoaded: true }),
      onExercises: (customEx) => this.set({ customEx }),
      onSettings: (s) => this.set((st) => ({ settings: { ...DEFAULT_SETTINGS, ...st.settings, ...s } })),
      onError: () => {
        this.set({ dataLoaded: true });
        this.toast('Couldn’t sync. Check your connection.');
      },
    });
  }

  login = async () => {
    this.set({ loginState: 'loading' });
    try {
      await backend.signIn();
      this.set({ loginState: 'idle' });
    } catch (e) {
      this.set({ loginState: e instanceof SignInCancelled ? 'idle' : 'error' });
    }
  };

  signOut = async () => {
    this.set({ loginState: 'idle' });
    await backend.signOut();
  };

  // ── lookups ─────────────────────────────────────────────────
  exercises() {
    const src = this.state.customEx;
    if (!this.exCache || this.exCache.src !== src) this.exCache = { src, all: [...BUILTIN_EXERCISES, ...src] };
    return this.exCache.all;
  }
  exById = (id: string) => this.exercises().find((e) => e.id === id) || UNKNOWN_EXERCISE;
  getDraft(s: AppState, date: string): Draft {
    return s.drafts[date] || (s.workouts[date] ? clone(s.workouts[date]) : { status: 'none', exercises: [] });
  }
  private mutDraft(fn: (d: Draft) => void) {
    this.set((s) => {
      const d = clone(this.getDraft(s, s.logDate));
      fn(d);
      return { drafts: { ...s.drafts, [s.logDate]: d } };
    });
  }
  private toRows(sets: SetEntry[]): EditorRow[] {
    const u = this.state.settings.unit;
    return sets.map((x) => ({ w: x.w ? String(disp(x.w, u)) : '', r: String(x.r) }));
  }

  // ── ui ──────────────────────────────────────────────────────
  toast = (msg: string) => {
    this.set({ toast: msg });
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.set({ toast: null }), 2000);
  };
  setHomeRange = (homeRange: AppState['homeRange']) => this.set({ homeRange });
  closeSheet = () => this.set({ sheet: null });
  cancelConfirm = () => this.set({ confirm: null });
  /** Closes the top-most overlay. Returns true if something was closed (for the Android back button). */
  dismissOverlay = () => {
    if (this.state.confirm) return this.set({ confirm: null }), true;
    if (this.state.sheet) return this.set({ sheet: null }), true;
    return false;
  };

  // ── navigation ──────────────────────────────────────────────
  go = (path: '/' | '/history' | '/profile' | '/progress' | '/library') => {
    this.set({ sheet: null, confirm: null });
    router.navigate(path);
  };
  back = () => {
    if (router.canGoBack()) router.back();
    else router.navigate('/');
  };
  openLog = (date: string) => {
    this.set((s) => ({ logDate: date, editor: s.logDate === date ? s.editor : null, query: '', saveError: false, sheet: null, calMonth: date.slice(0, 7) }));
    router.navigate('/log');
  };
  openDetails = (date: string) => {
    this.set({ sheet: null, confirm: null });
    router.navigate({ pathname: '/details/[date]', params: { date } });
  };
  openExHist = (id: string) => router.navigate({ pathname: '/exercise/[id]', params: { id } });

  // ── log: exercise editor ────────────────────────────────────
  setQuery = (query: string) => this.set({ query });
  selectEx = (id: string) =>
    this.set((s) => ({ editor: { exId: id, idx: null, sets: prevPerf(s.workouts, id, s.logDate) ? [] : [{ w: '', r: '' }] }, query: '' }));
  editEx = (i: number) =>
    this.set((s) => {
      const e = this.getDraft(s, s.logDate).exercises[i];
      return { editor: { exId: e.exId, idx: i, sets: this.toRows(e.sets) } };
    });
  closeEditor = () => this.set({ editor: null });
  setRow = (i: number, f: 'w' | 'r', v: string) => {
    v = String(v)
      .replace(f === 'w' ? /[^0-9.]/g : /[^0-9]/g, '')
      .slice(0, 5);
    this.set((s) => (s.editor ? { editor: { ...s.editor, sets: s.editor.sets.map((x, j) => (j === i ? { ...x, [f]: v } : x)) } } : null));
  };
  addSet = () =>
    this.set((s) => {
      if (!s.editor) return null;
      const l = s.editor.sets[s.editor.sets.length - 1];
      return { editor: { ...s.editor, sets: [...s.editor.sets, { w: l ? l.w : '', r: '' }] } };
    });
  dupSet = () =>
    this.set((s) => {
      const l = s.editor?.sets[s.editor.sets.length - 1];
      return l && s.editor ? { editor: { ...s.editor, sets: [...s.editor.sets, { ...l }] } } : null;
    });
  delSet = (i: number) => this.set((s) => (s.editor ? { editor: { ...s.editor, sets: s.editor.sets.filter((_, j) => j !== i) } } : null));
  usePrev = (force = false) => {
    const s = this.state;
    if (!s.editor) return;
    const p = prevPerf(s.workouts, s.editor.exId, s.logDate);
    if (!p) return;
    if (!force && s.editor.sets.some((x) => x.w || x.r)) {
      this.set({
        confirm: {
          title: 'Replace entered sets?',
          body: 'The sets you’ve typed for this exercise will be replaced with last session’s values. You can still edit them before saving.',
          ok: 'Replace',
          action: 'replaceSets',
        },
      });
      return;
    }
    this.set((st) => ({ confirm: null, editor: st.editor ? { ...st.editor, sets: this.toRows(p.sets) } : null }));
  };
  saveEx = () => {
    const s = this.state,
      ed = s.editor;
    if (!ed) return;
    const sets = ed.sets.filter((x) => Number(x.r) > 0).map((x) => ({ w: x.w ? toKg(Number(x.w), s.settings.unit) : 0, r: Number(x.r) }));
    if (!sets.length) return this.toast('Enter reps for at least one set');
    this.mutDraft((d) => {
      const e = { exId: ed.exId, sets };
      if (ed.idx == null) d.exercises.push(e);
      else d.exercises[ed.idx] = e;
      if (d.status === 'none') d.status = 'in-progress';
    });
    this.set({ editor: null });
  };
  delEx = (i: number) => {
    const name = this.exById(this.getDraft(this.state, this.state.logDate).exercises[i].exId).name;
    this.mutDraft((d) => {
      d.exercises.splice(i, 1);
    });
    this.set((s) => ({ editor: s.editor && s.editor.idx === i ? null : s.editor }));
    this.toast(name + ' removed');
  };
  moveEx = (i: number, dir: number) =>
    this.mutDraft((d) => {
      const j = i + dir;
      if (j < 0 || j >= d.exercises.length) return;
      [d.exercises[i], d.exercises[j]] = [d.exercises[j], d.exercises[i]];
    });

  // ── log: saving ─────────────────────────────────────────────
  saveWorkout = async (complete: boolean) => {
    const s = this.state;
    if (s.editor) return this.toast('Save or close the open exercise first');
    const date = s.logDate;
    const d = this.getDraft(s, date);
    if (!d.exercises.length) return this.toast('Add an exercise first');
    this.set({ saving: true, saveError: false, lastComplete: complete });
    const w: Workout = { status: complete || d.status === 'completed' ? 'completed' : 'in-progress', exercises: clone(d.exercises) };
    try {
      await withTimeout(backend.saveWorkout(s.user!.uid, date, w), SAVE_TIMEOUT_MS);
    } catch {
      this.set((st) => ({ saving: false, saveError: true, drafts: { ...st.drafts, [date]: this.getDraft(st, date) } }));
      return;
    }
    this.set((st) => {
      const drafts = { ...st.drafts };
      delete drafts[date];
      return { saving: false, saveError: false, workouts: { ...st.workouts, [date]: w }, drafts };
    });
    this.toast(complete ? 'Workout complete' : 'Workout saved');
    if (complete) this.openDetails(date);
  };
  retrySave = () => this.saveWorkout(this.state.lastComplete);

  // ── workouts ────────────────────────────────────────────────
  toggleComplete = async (date: string) => {
    const w = this.state.workouts[date];
    if (!w) return;
    const next: Workout = { ...w, status: w.status === 'completed' ? 'in-progress' : 'completed' };
    this.set((s) => ({ workouts: { ...s.workouts, [date]: next } }));
    try {
      await backend.saveWorkout(this.state.user!.uid, date, next);
    } catch {
      this.set((s) => ({ workouts: { ...s.workouts, [date]: w } }));
      this.toast('Couldn’t update. Try again.');
    }
  };
  askDeleteWorkout = (date: string) => {
    const n = sumW(this.state.workouts[date]).ex;
    this.set({ confirm: { title: 'Delete this workout?', body: fShort(date) + ' and its ' + n + ' exercise' + (n === 1 ? '' : 's') + ' will be permanently removed.', ok: 'Delete', action: 'deleteWorkout', danger: true, date } });
  };
  askDeleteAccount = () => {
    const n = sortedKeys(this.state.workouts).length;
    this.set({ confirm: { title: 'Delete account?', body: 'Your profile and all ' + n + ' logged workouts will be permanently deleted. This can’t be undone.', ok: 'Delete everything', action: 'deleteAccount', danger: true } });
  };
  confirmOk = async () => {
    const c = this.state.confirm;
    if (!c) return;
    if (c.action === 'replaceSets') return this.usePrev(true);
    if (c.action === 'deleteWorkout' && c.date) {
      const d = c.date;
      const prev = this.state.workouts[d];
      this.set((s) => {
        const w = { ...s.workouts },
          dr = { ...s.drafts };
        delete w[d];
        delete dr[d];
        return { workouts: w, drafts: dr, confirm: null, histDate: d, calMonth: d.slice(0, 7) };
      });
      router.navigate('/history');
      try {
        await backend.deleteWorkout(this.state.user!.uid, d);
        this.toast('Workout deleted');
      } catch {
        if (prev) this.set((s) => ({ workouts: { ...s.workouts, [d]: prev } }));
        this.toast('Couldn’t delete. Try again.');
      }
    }
    if (c.action === 'deleteAccount') {
      this.set({ confirm: null });
      try {
        await backend.deleteAccount(this.state.user!.uid);
      } catch (e) {
        if (!(e instanceof SignInCancelled)) this.toast('Couldn’t delete account. Try again.');
      }
    }
  };

  // ── custom exercises ────────────────────────────────────────
  openCustom = (fromLog: boolean, name = '', editId: string | null = null) => {
    const e = editId ? this.exById(editId) : null;
    this.set({ sheet: 'custom', customForm: { name: e ? e.name : name, cat: e ? e.cat : 'Chest', editId, fromLog } });
  };
  setCustomForm = (p: Partial<CustomForm>) => this.set((s) => ({ customForm: { ...s.customForm, ...p } }));
  saveCustom = async () => {
    const c = this.state.customForm;
    const name = c.name.trim();
    if (!name) return;
    const uid = this.state.user!.uid;
    if (c.editId) {
      const e = { ...this.exById(c.editId), name, cat: c.cat };
      this.set((s) => ({ customEx: s.customEx.map((x) => (x.id === e.id ? e : x)), sheet: null }));
      this.toast('Exercise updated');
      backend.saveExercise(uid, e).catch(() => this.toast('Couldn’t sync exercise.'));
      return;
    }
    const e: Exercise = { id: 'c' + Date.now(), name, cat: c.cat, sec: [], custom: true, archived: false };
    this.set((s) => ({ customEx: [...s.customEx, e], sheet: null }));
    if (c.fromLog) this.selectEx(e.id);
    else this.toast(name + ' added');
    backend.saveExercise(uid, e).catch(() => this.toast('Couldn’t sync exercise.'));
  };
  archiveCustom = () => {
    const id = this.state.customForm.editId;
    if (!id) return;
    const e = { ...this.exById(id), archived: true };
    this.set((s) => ({ customEx: s.customEx.map((x) => (x.id === id ? e : x)), sheet: null }));
    this.toast('Exercise archived');
    backend.saveExercise(this.state.user!.uid, e).catch(() => this.toast('Couldn’t sync exercise.'));
  };

  // ── calendar & history ──────────────────────────────────────
  openCal = () => this.set((s) => ({ sheet: 'cal', calMonth: s.logDate.slice(0, 7) }));
  shiftCalMonth = (ym: string) => this.set({ calMonth: ym });
  pickHistDate = (k: string) => this.set({ histDate: k, calMonth: k.slice(0, 7) });
  prevDay = () => this.openLog(addD(this.state.logDate, -1));
  nextDay = () => this.openLog(addD(this.state.logDate, 1));

  // ── settings & account ──────────────────────────────────────
  setSettings = (p: Partial<Settings>) => {
    this.set((s) => ({ settings: { ...s.settings, ...p } }));
    if (this.state.user) backend.saveSettings(this.state.user.uid, p).catch(() => this.toast('Couldn’t sync settings.'));
  };
  exportCsv = async () => {
    const name = 'flex-track-' + todayKey() + '.csv';
    try {
      await shareCsv(name, workoutsToCsv(this.state.workouts, this.exById, this.state.settings.unit));
      this.toast('Exported ' + name);
    } catch {
      this.toast('Export failed');
    }
  };
}

export const store = new Store();

export function useStore<T = AppState>(sel?: (s: AppState) => T): T {
  const s = useSyncExternalStore(store.subscribe, store.get, store.get);
  return sel ? sel(s) : (s as unknown as T);
}
