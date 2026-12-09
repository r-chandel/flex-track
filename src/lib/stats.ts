import { HOMECATS } from './catalog.ts';
import { addD, dd, wsKey } from './dates.ts';
import type { Exercise, SetEntry, WeekStart, Workout, WorkoutExercise, Workouts } from './types.ts';

type ExLookup = (id: string) => Exercise;

export const sumW = (w: { exercises: WorkoutExercise[] } | null | undefined) => {
  let sets = 0,
    reps = 0,
    vol = 0;
  const ex = (w && w.exercises) || [];
  ex.forEach((e) =>
    e.sets.forEach((x) => {
      sets++;
      reps += x.r;
      vol += x.w * x.r;
    }),
  );
  return { ex: ex.length, sets, reps, vol };
};

/** Heaviest set (ties broken by reps). */
export const topSet = (e: { sets: SetEntry[] }) =>
  e.sets.reduce<SetEntry | null>((b, x) => (!b || x.w > b.w || (x.w === b.w && x.r > b.r) ? x : b), null);
export const better = (a: SetEntry, b: SetEntry) => a.w > b.w || (a.w === b.w && a.r > b.r);

export const sortedKeys = (W: Workouts) => Object.keys(W).sort();

/** Most recent performance of an exercise strictly before `date`. */
export const prevPerf = (W: Workouts, id: string, date: string) => {
  const ks = Object.keys(W)
    .filter((k) => k < date)
    .sort()
    .reverse();
  for (const k of ks) {
    const e = W[k].exercises.find((x) => x.exId === id);
    if (e) return { date: k, sets: e.sets };
  }
  return null;
};

/** Number of sessions each exercise appears in. */
export const usageCounts = (W: Workouts, from = '0000') => {
  const uses: Record<string, number> = {};
  Object.keys(W)
    .filter((k) => k >= from)
    .forEach((k) => W[k].exercises.forEach((e) => (uses[e.exId] = (uses[e.exId] || 0) + 1)));
  return uses;
};

export const rangeSum = (W: Workouts, a: string, b: string) => {
  const t = { sets: 0, reps: 0, vol: 0, days: 0 };
  Object.keys(W)
    .filter((k) => k >= a && k <= b)
    .forEach((k) => {
      const m = sumW(W[k]);
      t.sets += m.sets;
      t.reps += m.reps;
      t.vol += m.vol;
      t.days++;
    });
  return t;
};

/** Sets (c) and sessions (f) per muscle group within [a, b]. Cardio is folded into Other. */
export const catSets = (W: Workouts, a: string, b: string, ex: ExLookup) => {
  const c: Record<string, number> = {},
    f: Record<string, number> = {};
  Object.keys(W)
    .filter((k) => k >= a && k <= b)
    .forEach((k) => {
      const seen: Record<string, 1> = {};
      W[k].exercises.forEach((e) => {
        let cat = ex(e.exId).cat;
        if (cat === 'Cardio') cat = 'Other';
        c[cat] = (c[cat] || 0) + e.sets.length;
        seen[cat] = 1;
      });
      Object.keys(seen).forEach((x) => (f[x] = (f[x] || 0) + 1));
    });
  return { c, f };
};

export const muscleRows = (cs: { c: Record<string, number>; f: Record<string, number> }) => {
  const max = Math.max(1, ...HOMECATS.map((c) => cs.c[c] || 0));
  return HOMECATS.map((c) => ({ name: c, sets: cs.c[c] || 0, freq: cs.f[c] || 0, pct: ((cs.c[c] || 0) / max) * 100 }));
};

export type Delta = { text: string; positive: boolean | null };
/** Percent change label: "▲ 12%", "▼ 4%", "New this week" or "—". */
export const delta = (a: number, b: number): Delta => {
  if (!b) return { text: a ? 'New this week' : '—', positive: null };
  const p = Math.round(((a - b) / b) * 100);
  return { text: (p >= 0 ? '▲ ' : '▼ ') + Math.abs(p) + '%', positive: p >= 0 };
};

export type PR = { exId: string; date: string; prev: SetEntry; latest: SetEntry };
/** Every time an exercise's top set beat its previous best, plus the current best per exercise. */
export const personalRecords = (W: Workouts) => {
  const best: Record<string, { val: number; set: SetEntry; date: string }> = {};
  const list: PR[] = [];
  sortedKeys(W).forEach((k) =>
    W[k].exercises.forEach((e) => {
      const t = topSet(e);
      if (!t) return;
      const b = best[e.exId];
      const val = t.w || t.r / 1000;
      if (b && val > b.val) list.push({ exId: e.exId, date: k, prev: b.set, latest: t });
      if (!b || val > b.val) best[e.exId] = { val, set: t, date: k };
    }),
  );
  return { best, list, keys: new Set(list.map((p) => p.exId + p.date)) };
};

/** Sessions of one exercise from `from` onwards, oldest first. */
export const sessionsOf = (W: Workouts, id: string, from: string) =>
  sortedKeys(W)
    .filter((k) => k >= from)
    .map((k) => {
      const e = W[k].exercises.find((x) => x.exId === id);
      return e ? { k, e, t: topSet(e)! } : null;
    })
    .filter((x): x is { k: string; e: WorkoutExercise; t: SetEntry } => !!x && !!x.t);

/** Points for a 300×110 line chart. */
export const chart = (vals: number[]) => {
  if (vals.length < 2) return null;
  const max = Math.max(...vals),
    min = Math.min(...vals);
  const rng = max - min || 1;
  const pts = vals.map((v, i) => [((i / (vals.length - 1)) * 300).toFixed(1), (104 - ((v - min) / rng) * 98).toFixed(1)]);
  const line = pts.map((p) => p.join(',')).join(' ');
  return { pts: line, area: '0,110 ' + line + ' 300,110', max, min };
};

/** Exercises whose top set this week beat the previous session. */
export const improvedThisWeek = (W: Workouts, ws: string, today: string, ex: ExLookup) => {
  const out: string[] = [];
  sortedKeys(W)
    .filter((k) => k >= ws && k <= today)
    .forEach((k) =>
      W[k].exercises.forEach((e) => {
        const p = prevPerf(W, e.exId, k);
        const a = topSet(e),
          b = p && topSet({ sets: p.sets });
        if (a && b && better(a, b)) out.push(ex(e.exId).name);
      }),
    );
  return out;
};

export const homeInsight = (
  W: Workouts,
  today: string,
  weekCount: number,
  target: number,
  improved: string[],
  ex: ExLookup,
) => {
  const keys = sortedKeys(W);
  if (!keys.length) return '';
  const gaps = ['Legs', 'Back', 'Chest', 'Shoulders']
    .map((c) => {
      const last = keys
        .slice()
        .reverse()
        .find((k) => W[k].exercises.some((e) => ex(e.exId).cat === c));
      return { c, g: last ? dd(today, last) : 99 };
    })
    .sort((a, b) => b.g - a.g)[0];
  if (gaps.g >= 5 && gaps.g < 99)
    return 'You haven’t trained ' + gaps.c.toLowerCase() + ' in ' + gaps.g + ' days. Consider scheduling a ' + gaps.c.toLowerCase() + ' session.';
  if (weekCount < target)
    return 'You’ve trained ' + weekCount + ' time' + (weekCount === 1 ? '' : 's') + ' this week. ' + (target - weekCount) + ' more to reach your target.';
  if (improved.length) return 'Your ' + improved[0].toLowerCase() + ' improved compared to your last session.';
  return 'Weekly target reached: ' + weekCount + ' of ' + target + ' sessions.';
};

/** Current and longest run of weeks where workout days ≥ target. The current week never breaks a streak. */
export const streaks = (W: Workouts, today: string, ws: WeekStart, target: number) => {
  const keys = sortedKeys(W);
  const starts: string[] = [];
  const thisWeek = wsKey(today, ws);
  if (keys.length) for (let w = wsKey(keys[0], ws); w <= thisWeek; w = addD(w, 7)) starts.push(w);
  const met = starts.map((w) => rangeSum(W, w, addD(w, 6)).days >= target);
  let current = 0;
  for (let i = met.length - 1; i >= 0; i--) {
    if (met[i]) current++;
    else if (i === met.length - 1) continue;
    else break;
  }
  let longest = 0,
    run = 0;
  met.forEach((m) => {
    run = m ? run + 1 : 0;
    longest = Math.max(longest, run);
  });
  return { current, longest };
};

/** Estimated one-rep max (Epley). */
export const e1rm = (w: number, r: number) => w * (1 + r / 30);

export const workoutStatusLabel = (w: Workout | undefined) => (w && w.status === 'completed' ? 'Completed' : 'In progress');
