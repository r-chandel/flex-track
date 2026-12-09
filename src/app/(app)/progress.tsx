import { useState } from 'react';
import { View } from 'react-native';
import { addD, dd, fDM, fShort, todayKey } from '@/lib/dates';
import { disp, nf, setStr } from '@/lib/format';
import { better, catSets, chart, delta, e1rm, muscleRows, personalRecords, rangeSum, sessionsOf, sortedKeys, streaks, sumW, usageCounts } from '@/lib/stats';
import type { SetEntry } from '@/lib/types';
import { store, useStore } from '@/state/store';
import { Btn } from '@/ui/Btn';
import { BackHeader, Bar, Card, LineChart, Pill, PillRow, Screen, Segmented } from '@/ui/parts';
import { Label, Txt } from '@/ui/Txt';
import { useColors } from '@/ui/theme';

const PERIODS = [
  ['7d', '7 days', 7],
  ['30d', '30 days', 30],
  ['90d', '90 days', 90],
  ['6m', '6 months', 182],
  ['1y', '1 year', 365],
  ['all', 'All time', 0],
] as const;
type Period = (typeof PERIODS)[number][0];
type Metric = 'sets' | 'reps' | 'vol';

export default function Progress() {
  const c = useColors();
  const s = useStore();
  const [period, setPeriod] = useState<Period>('30d');
  const [metric, setMetric] = useState<Metric>('sets');
  const [progExSel, setProgEx] = useState('bench');
  const W = s.workouts,
    u = s.settings.unit,
    ex = store.exById;
  const TODAY = todayKey();
  const keys = sortedKeys(W);

  const P = PERIODS.find((p) => p[0] === period)![2];
  const pStart = P ? addD(TODAY, -(P - 1)) : keys[0] || TODAY;
  const len = dd(TODAY, pStart) + 1;
  const curP = rangeSum(W, pStart, TODAY),
    prvP = rangeSum(W, addD(pStart, -len), addD(pStart, -1));

  // Consistency
  const st = streaks(W, TODAY, s.settings.weekStart, s.settings.target);
  const cons = [
    { val: String(curP.days), label: 'Workout days' },
    { val: (curP.days / Math.max(1, len / 7)).toFixed(1), label: 'Avg per week' },
    { val: st.current + ' wk', label: 'Current streak at target' },
    { val: st.longest + ' wk', label: 'Longest streak' },
  ];

  // Training volume bars: daily up to a month, weekly beyond.
  const mv = (t: { sets: number; reps: number; vol: number }) => (metric === 'sets' ? t.sets : metric === 'reps' ? t.reps : disp(t.vol, u));
  const daily = len <= 31;
  const bk: number[] = [];
  if (daily) for (let i = 0; i < len; i++) bk.push(mv(rangeSum(W, addD(pStart, i), addD(pStart, i))));
  else for (let a = pStart; a <= TODAY; a = addD(a, 7)) bk.push(mv(rangeSum(W, a, addD(a, 6) < TODAY ? addD(a, 6) : TODAY)));
  const bmax = Math.max(1, ...bk);
  const bd = delta(mv(curP), mv(prvP));

  const pMuscles = muscleRows(catSets(W, pStart, TODAY, ex));

  // Exercise progress
  const pUses = usageCounts(W, pStart);
  const chipIds = Object.keys(pUses)
    .sort((a, b) => pUses[b] - pUses[a])
    .slice(0, 8);
  const progEx = chipIds.includes(progExSel) ? progExSel : chipIds[0];
  const ps = progEx ? sessionsOf(W, progEx, pStart) : [];
  const isBW = ps.length > 0 && ps.every((x) => !x.t.w);
  const pv = ps.map((x) => (isBW ? x.t.r : disp(x.t.w, u)));
  const ch = chart(pv);
  const bestS = ps.reduce<SetEntry | null>((b, x) => (!b || better(x.t, b) ? x.t : b), null);
  const best1 = ps.reduce((m, x) => Math.max(m, ...x.e.sets.map((y) => e1rm(y.w, y.r))), 0);
  const trendV = pv.length > 1 ? pv[pv.length - 1] - pv[0] : 0;

  // Records
  const { best } = personalRecords(W);
  const pKeys = keys.filter((k) => k >= pStart);
  const topW = Object.keys(best)
    .filter((id) => best[id].set.w && best[id].date >= pStart)
    .sort((a, b) => best[b].set.w - best[a].set.w)
    .slice(0, 3);
  const hv = pKeys.reduce<{ k: string; v: number } | null>((b, k) => {
    const v = sumW(W[k]).vol;
    return !b || v > b.v ? { k, v } : b;
  }, null);
  const hr = pKeys.reduce<{ k: string; v: number } | null>((b, k) => {
    const v = sumW(W[k]).reps;
    return !b || v > b.v ? { k, v } : b;
  }, null);
  const records = topW.map((id) => ({ label: ex(id).name, sub: 'Heaviest set · ' + fDM(best[id].date), val: setStr(best[id].set, u) + ' ' + u }));
  if (hv) records.push({ label: 'Highest session volume', sub: fShort(hv.k), val: nf(disp(hv.v, u)) + ' ' + u });
  if (hr) records.push({ label: 'Most reps in a session', sub: fShort(hr.k), val: hr.v + ' reps' });
  if (!records.length) records.push({ label: 'No records in this period', sub: 'Log workouts to build your records', val: '' });

  return (
    <Screen contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28 }}>
      <View style={{ paddingTop: 4, gap: 14 }}>
        <BackHeader title="Progress" onBack={store.back} big />
        <PillRow>
          {PERIODS.map(([k, l]) => (
            <Pill key={k} label={l} active={period === k} onPress={() => setPeriod(k)} height={36} weight={650} />
          ))}
        </PillRow>

        <View style={{ borderRadius: 18, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface, flexDirection: 'row', flexWrap: 'wrap' }}>
          {cons.map((k, i) => (
            <View key={k.label} style={{ width: '50%', paddingVertical: 14, paddingHorizontal: 16, gap: 2, borderLeftWidth: i % 2 ? 1 : 0, borderTopWidth: i > 1 ? 1 : 0, borderColor: c.line }}>
              <Txt size={24} w={650} wd={110} tab>
                {k.val}
              </Txt>
              <Txt size={12} color={c.muted}>
                {k.label}
              </Txt>
            </View>
          ))}
        </View>

        <Card pad={16} gap={12}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Label>Training volume</Label>
            <Segmented
              value={metric}
              onChange={setMetric}
              options={[
                { value: 'sets', label: 'Sets' },
                { value: 'reps', label: 'Reps' },
                { value: 'vol', label: 'Volume' },
              ]}
            />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
            <Txt size={28} w={650} wd={110} tab>
              {metric === 'vol' ? nf(mv(curP)) + ' ' + u : nf(mv(curP)) + ' ' + metric}
            </Txt>
            <Txt size={13} w={600} color={bd.positive ? c.accentText : c.muted}>
              {bd.text + ' vs previous ' + (P ? len + ' days' : 'period')}
            </Txt>
          </View>
          <View style={{ height: 120, flexDirection: 'row', alignItems: 'flex-end', gap: 2, borderBottomWidth: 1, borderBottomColor: c.line2 }}>
            {bk.map((v, i) => (
              <View key={i} style={{ flex: 1, height: `${(v / bmax) * 100}%`, minHeight: v ? 3 : 0, backgroundColor: i === bk.length - 1 ? c.accent : c.accentBar, borderTopLeftRadius: 3, borderTopRightRadius: 3 }} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt size={11} color={c.faint}>
              {fDM(pStart)}
            </Txt>
            <Txt size={11} color={c.faint}>
              {daily ? 'per day' : 'per week'}
            </Txt>
            <Txt size={11} color={c.faint}>
              Today
            </Txt>
          </View>
        </Card>

        <Card pad={16} gap={10}>
          <Label>Muscle groups · sets and sessions</Label>
          {pMuscles.map((g) => (
            <View key={g.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Txt size={13} color={c.muted} style={{ width: 76 }}>
                {g.name}
              </Txt>
              <Bar pct={g.pct} />
              <Txt size={13} tab align="right" style={{ width: 72 }}>
                <Txt size={13} w={650} tab>
                  {g.sets}
                </Txt>
                <Txt size={13} tab color={c.faint}>
                  {' · ' + g.freq + '×'}
                </Txt>
              </Txt>
            </View>
          ))}
        </Card>

        <Card pad={16} gap={12}>
          <Label>Exercise progress</Label>
          <PillRow>
            {chipIds.map((id) => (
              <Pill key={id} label={ex(id).name} active={id === progEx} onPress={() => setProgEx(id)} />
            ))}
          </PillRow>
          {ch && progEx ? (
            <>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {[
                  { v: bestS ? setStr(bestS, u) : '—', l: 'Best set', col: c.text },
                  { v: isBW ? '—' : nf(disp(best1, u)) + ' ' + u, l: 'Est. 1RM', col: c.text },
                  { v: (trendV >= 0 ? '+' : '−') + Math.abs(Math.round(trendV * 10) / 10) + (isBW ? ' reps' : ' ' + u), l: 'Trend', col: trendV > 0 ? c.accentText : c.text },
                ].map((k) => (
                  <View key={k.l} style={{ flex: 1, gap: 2 }}>
                    <Txt size={18} w={650} tab color={k.col}>
                      {k.v}
                    </Txt>
                    <Txt size={12} color={c.muted}>
                      {k.l}
                    </Txt>
                  </View>
                ))}
              </View>
              <LineChart pts={ch.pts} area={ch.area} max={nf(ch.max)} min={nf(ch.min)} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingLeft: 36 }}>
                <Txt size={11} color={c.faint}>
                  {fDM(ps[0].k)}
                </Txt>
                <Txt size={11} color={c.faint}>
                  {isBW ? 'Top set reps' : 'Top set weight (' + u + ')'}
                </Txt>
                <Txt size={11} color={c.faint}>
                  {fDM(ps[ps.length - 1].k)}
                </Txt>
              </View>
              <Btn onPress={() => store.openExHist(progEx)} style={{ height: 44, borderRadius: 12, borderWidth: 1, borderColor: c.line2, alignItems: 'center', justifyContent: 'center' }} pressed={{ backgroundColor: c.surface2 }}>
                <Txt size={14} w={600}>
                  Full exercise history
                </Txt>
              </Btn>
            </>
          ) : (
            <Txt size={13} color={c.muted} style={{ paddingVertical: 10 }}>
              Not enough sessions in this period to chart.
            </Txt>
          )}
        </Card>

        <Card pad={16} gap={0} style={{ paddingBottom: 4 }}>
          <Label style={{ marginBottom: 4 }}>Personal records</Label>
          {records.map((r, i) => (
            <View key={r.label + i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <Txt size={14} w={600}>
                  {r.label}
                </Txt>
                <Txt size={12} color={c.muted}>
                  {r.sub}
                </Txt>
              </View>
              <Txt size={15} w={700} tab>
                {r.val}
              </Txt>
            </View>
          ))}
        </Card>
      </View>
    </Screen>
  );
}
