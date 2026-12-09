import { sortedKeys } from './stats.ts';
import { disp } from './format.ts';
import type { Exercise, Unit, Workouts } from './types.ts';

const q = (s: string) => (/[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);

/** One row per set. */
export function workoutsToCsv(W: Workouts, ex: (id: string) => Exercise, u: Unit) {
  const rows = [['date', 'status', 'exercise', 'muscle_group', 'set', 'weight_' + u, 'reps'].join(',')];
  sortedKeys(W).forEach((k) =>
    W[k].exercises.forEach((e) => {
      const x = ex(e.exId);
      e.sets.forEach((s, i) => rows.push([k, W[k].status, q(x.name), q(x.cat), String(i + 1), s.w ? String(disp(s.w, u)) : '', String(s.r)].join(',')));
    }),
  );
  return rows.join('\n') + '\n';
}
