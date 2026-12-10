import AsyncStorage from '@react-native-async-storage/async-storage';
import { todayKey } from '@/lib/dates';
import { sampleWorkouts } from '@/lib/sample';
import type { Exercise, Settings, Workout, Workouts } from '@/lib/types';
import type { AppUser, Backend, DataListener } from './backend';

const KEY = 'ft:demo';
const DEMO_USER: AppUser = { uid: 'demo', name: 'Sam Rivera', email: 'demo@flextrack.app', provider: 'Demo account' };
type Db = { signedIn: boolean; workouts: Workouts; exercises: Exercise[]; settings: Partial<Settings> };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Local, on-device backend used when Firebase isn't configured. Seeds the
 * 10-week sample history from the design on first sign-in.
 */
export function createDemoBackend(): Backend {
  let db: Db | null = null;
  const authCbs = new Set<(u: AppUser | null) => void>();
  const dataCbs = new Set<DataListener>();

  const load = async (): Promise<Db> => {
    if (db) return db;
    try {
      const raw = await AsyncStorage.getItem(KEY);
      db = raw ? JSON.parse(raw) : null;
    } catch {
      db = null;
    }
    db = db || { signedIn: false, workouts: {}, exercises: [], settings: {} };
    return db;
  };
  const persist = async () => {
    try {
      if (db) await AsyncStorage.setItem(KEY, JSON.stringify(db));
    } catch {
      // Storage can be unavailable (private mode, sandboxed iframes); keep the in-memory copy.
    }
  };
  const emit = () => {
    if (!db) return;
    dataCbs.forEach((l) => {
      l.onWorkouts({ ...db!.workouts });
      l.onExercises([...db!.exercises]);
      l.onSettings({ ...db!.settings });
    });
  };
  const emitAuth = () => authCbs.forEach((cb) => cb(db?.signedIn ? DEMO_USER : null));

  return {
    kind: 'demo',
    onAuthChange(cb) {
      authCbs.add(cb);
      load().then(() => cb(db!.signedIn ? DEMO_USER : null));
      return () => authCbs.delete(cb);
    },
    async signIn() {
      await sleep(900);
      const d = await load();
      if (!Object.keys(d.workouts).length) d.workouts = sampleWorkouts(todayKey());
      d.signedIn = true;
      await persist();
      emitAuth();
    },
    async signOut() {
      const d = await load();
      d.signedIn = false;
      await persist();
      emitAuth();
    },
    async deleteAccount() {
      db = { signedIn: false, workouts: {}, exercises: [], settings: {} };
      await persist();
      emitAuth();
    },
    subscribe(_uid, l) {
      dataCbs.add(l);
      load()
        .then(() => sleep(900))
        .then(() => dataCbs.has(l) && emit());
      return () => dataCbs.delete(l);
    },
    async saveWorkout(_uid, date, w: Workout) {
      await sleep(650);
      const d = await load();
      d.workouts = { ...d.workouts, [date]: w };
      await persist();
      emit();
    },
    async deleteWorkout(_uid, date) {
      const d = await load();
      const w = { ...d.workouts };
      delete w[date];
      d.workouts = w;
      await persist();
      emit();
    },
    async saveExercise(_uid, e) {
      const d = await load();
      d.exercises = [...d.exercises.filter((x) => x.id !== e.id), e];
      await persist();
      emit();
    },
    async saveSettings(_uid, s) {
      const d = await load();
      d.settings = { ...d.settings, ...s };
      await persist();
    },
  };
}
