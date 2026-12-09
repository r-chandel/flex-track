import { addD, wsKey } from './dates.ts';
import type { WorkoutExercise, Workouts } from './types.ts';

// [exerciseId, start kg, step kg, reps per set]
const PROG: Record<string, [string, number, number, number[]][]> = {
  push: [['bench', 60, 2.5, [10, 8, 7]], ['ohp', 37.5, 2.5, [10, 8, 8]], ['incdb', 22, 2, [12, 10, 9]], ['lat', 8, 1, [15, 12, 12]], ['pushdown', 25, 2.5, [12, 12, 10]]],
  pull: [['row', 55, 2.5, [10, 8, 8]], ['pulldown', 50, 2.5, [12, 10, 10]], ['pullup', 0, 0, [8, 7, 6]], ['curl', 27.5, 2.5, [12, 10, 8]], ['face', 20, 2.5, [15, 15, 12]]],
  legs: [['squat', 80, 5, [8, 6, 6]], ['rdl', 70, 5, [10, 8, 8]], ['legpress', 140, 10, [12, 10, 10]], ['legcurl', 35, 2.5, [12, 12, 10]], ['calf', 60, 5, [15, 12, 12]], ['hlr', 0, 0, [12, 10, 10]]],
  upper: [['bench', 60, 2.5, [8, 8, 6]], ['row', 55, 2.5, [10, 10, 8]], ['dbsp', 20, 2, [10, 10, 8]], ['hammer', 14, 2, [12, 10, 10]], ['skull', 25, 2.5, [12, 10, 10]]],
};

export const sessionFor = (p: keyof typeof PROG, k: number): WorkoutExercise[] =>
  PROG[p].map(([id, b, s, reps], j) => {
    const w = b + s * Math.floor(k / 2);
    return {
      exId: id,
      sets: reps.map((r, i) => ({
        w: b === 0 ? 0 : i === 0 ? w - s : w,
        r: b === 0 ? r + Math.floor(k / 3) : r + ((k + i + j) % 3 === 0 ? 1 : 0),
      })),
    };
  });

/** Ten weeks of a push/pull/legs/upper routine ending yesterday (used by demo mode). */
export function sampleWorkouts(today: string): Workouts {
  const W: Workouts = {};
  const start = addD(wsKey(today, 'Mon'), -63);
  const sched: [number, keyof typeof PROG][] = [[0, 'push'], [1, 'pull'], [3, 'legs'], [5, 'upper']];
  for (let k = 0; k < 10; k++)
    for (const [o, p] of sched) {
      if ((k === 3 && o === 5) || (k === 6 && o === 3)) continue;
      const dk = addD(start, k * 7 + o);
      if (dk >= today) continue;
      W[dk] = { status: 'completed', exercises: sessionFor(p, k) };
    }
  return W;
}
