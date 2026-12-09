/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BUILTIN_EXERCISES, UNKNOWN_EXERCISE } from '../catalog.ts';
import { addD, fShort, monthGrid, relDay, wsKey } from '../dates.ts';
import { disp, setStr, toKg } from '../format.ts';
import { sampleWorkouts } from '../sample.ts';
import { chart, delta, homeInsight, personalRecords, prevPerf, rangeSum, sortedKeys, streaks, sumW } from '../stats.ts';
import { workoutsToCsv } from '../csv.ts';

const ex = (id: string) => BUILTIN_EXERCISES.find((e) => e.id === id) || UNKNOWN_EXERCISE;
// The design's reference day: Wednesday 9 Dec 2026.
const TODAY = '2026-12-09';
const W = sampleWorkouts(TODAY);

test('dates', () => {
  assert.equal(wsKey(TODAY, 'Mon'), '2026-12-07');
  assert.equal(wsKey(TODAY, 'Sun'), '2026-12-06');
  assert.equal(addD('2026-12-31', 1), '2027-01-01');
  assert.equal(fShort('2026-12-08'), 'Tue, 8 Dec');
  assert.equal(relDay('2026-12-08', TODAY), 'Yesterday');
  assert.equal(relDay('2026-12-02', TODAY), '7 days ago');
  const g = monthGrid('2026-12', 'Mon');
  assert.equal(g.length % 7, 0);
  assert.equal(g[0].key, '2026-11-30');
  assert.equal(g.filter((c) => c.inMonth).length, 31);
});

test('units round-trip', () => {
  assert.equal(disp(100, 'lb'), 220);
  assert.equal(toKg(220, 'lb'), 99.8);
  assert.equal(setStr({ w: 0, r: 8 }, 'kg'), 'BW × 8');
  assert.equal(setStr({ w: 62.5, r: 8 }, 'kg'), '62.5 × 8');
});

test('sample data matches the design (10 weeks, ends yesterday)', () => {
  const keys = sortedKeys(W);
  assert.equal(keys[0], '2026-10-05');
  assert.equal(keys[keys.length - 1], '2026-12-08');
  // 4 sessions × 10 weeks, minus 2 skipped and the 2 still ahead this week.
  assert.equal(keys.length, 36);
  assert.ok(!W[TODAY]);
  // Legs last trained Thu 3 Dec → the Home insight from the design.
  assert.equal(homeInsight(W, TODAY, 2, 4, [], ex), 'You haven’t trained legs in 6 days. Consider scheduling a legs session.');
});

test('summaries and previous performance', () => {
  const m = sumW(W['2026-12-08']);
  assert.equal(m.ex, 5);
  assert.equal(m.sets, 15);
  assert.ok(m.reps > 100 && m.vol > 0);
  const p = prevPerf(W, 'bench', TODAY);
  assert.equal(p?.date, '2026-12-07');
  assert.equal(prevPerf(W, 'bench', '2026-10-05'), null);
  assert.equal(rangeSum(W, '2026-12-07', TODAY).days, 2);
});

test('delta labels', () => {
  assert.deepEqual(delta(110, 100), { text: '▲ 10%', positive: true });
  assert.deepEqual(delta(90, 100), { text: '▼ 10%', positive: false });
  assert.deepEqual(delta(5, 0), { text: 'New this week', positive: null });
  assert.deepEqual(delta(0, 0), { text: '—', positive: null });
});

test('personal records and streaks', () => {
  const { best, list } = personalRecords(W);
  assert.equal(best.bench.set.w, 70);
  assert.ok(list.length > 0);
  assert.ok(list.every((p) => p.latest.w > p.prev.w || (p.latest.w === 0 && p.latest.r > p.prev.r)));
  const s = streaks(W, TODAY, 'Mon', 4);
  assert.ok(s.longest >= 1 && s.current <= s.longest);
});

test('chart geometry', () => {
  assert.equal(chart([1]), null);
  const c = chart([10, 20])!;
  assert.equal(c.pts, '0.0,104.0 300.0,6.0');
  assert.equal(c.max, 20);
});

test('csv export', () => {
  const csv = workoutsToCsv({ '2026-12-08': { status: 'completed', exercises: [{ exId: 'farmer', sets: [{ w: 40, r: 1 }] }] } }, ex, 'kg');
  assert.equal(csv, 'date,status,exercise,muscle_group,set,weight_kg,reps\n2026-12-08,completed,Farmer’s Carry,Other,1,40,1\n');
});
