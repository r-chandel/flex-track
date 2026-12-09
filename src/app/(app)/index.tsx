import { View } from 'react-native';
import { addD, DOWS, fDM, fLong, pk, todayKey, wsKey } from '@/lib/dates';
import { disp, initials, nf, setStr, volF } from '@/lib/format';
import { catSets, delta, homeInsight, improvedThisWeek, muscleRows, personalRecords, rangeSum, sortedKeys, sumW } from '@/lib/stats';
import { store, useStore } from '@/state/store';
import { Btn } from '@/ui/Btn';
import { Icon } from '@/ui/Icon';
import { Spinner } from '@/ui/Spinner';
import { Bar, Card, Screen, Segmented, StatCell } from '@/ui/parts';
import { Label, Txt } from '@/ui/Txt';
import { useColors } from '@/ui/theme';

export default function Home() {
  const c = useColors();
  const s = useStore();
  const W = s.workouts,
    u = s.settings.unit,
    ex = store.exById;
  const TODAY = todayKey();
  const keys = sortedKeys(W);
  const hour = new Date().getHours();

  // Today
  const tw = W[TODAY],
    td = s.drafts[TODAY];
  const tsum = sumW(td || tw);
  const tStatus = tw && tw.status === 'completed' ? 'Completed' : tw || (td && td.exercises.length) ? 'In progress' : 'Not started';

  // This week
  const ws = wsKey(TODAY, s.settings.weekStart);
  const week = Array.from({ length: 7 }, (_, i) => {
    const k = addD(ws, i);
    return { k, has: !!W[k], isT: k === TODAY, fut: k > TODAY };
  });
  const weekCount = week.filter((d) => d.has).length;
  const target = s.settings.target;

  // Strength progress vs the same days last week
  const cur = rangeSum(W, ws, TODAY),
    prv = rangeSum(W, addD(ws, -7), addD(TODAY, -7));
  const strength = [
    { label: 'Sets', val: String(cur.sets), d: delta(cur.sets, prv.sets) },
    { label: 'Reps', val: nf(cur.reps), d: delta(cur.reps, prv.reps) },
    { label: 'Volume ' + u, val: volF(disp(cur.vol, u)), d: delta(cur.vol, prv.vol) },
  ];
  const improved = improvedThisWeek(W, ws, TODAY, ex);
  const improvedText = improved.length
    ? improved.length + ' exercise' + (improved.length > 1 ? 's' : '') + ' improved on last session: ' + improved.slice(0, 3).join(', ') + (improved.length > 3 ? '…' : '')
    : 'No exercise has beaten its last session yet this week.';

  const muscles = muscleRows(s.homeRange === 'week' ? catSets(W, ws, TODAY, ex) : catSets(W, addD(TODAY, -29), TODAY, ex));

  const { list: prList } = personalRecords(W);
  const prs: { exId: string; name: string; prev: string; latest: string; date: string }[] = [];
  const seen: Record<string, 1> = {};
  prList
    .slice()
    .reverse()
    .forEach((p) => {
      if (prs.length < 3 && !seen[p.exId]) {
        seen[p.exId] = 1;
        prs.push({ exId: p.exId, name: ex(p.exId).name, prev: setStr(p.prev, u), latest: setStr(p.latest, u) + (p.latest.w ? ' ' + u : ''), date: fDM(p.date) });
      }
    });
  const insight = homeInsight(W, TODAY, weekCount, target, improved, ex);
  const loading = !s.dataLoaded;

  return (
    <Screen contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 28 }}>
      <View style={{ paddingTop: 10, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 6, paddingBottom: 4 }}>
          <View style={{ gap: 3 }}>
            <Txt size={13} color={c.muted}>
              {fLong(TODAY)}
            </Txt>
            <Txt size={26} w={700} wd={115} ls={-0.02}>
              {hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}
            </Txt>
          </View>
          <Btn onPress={() => store.go('/profile')} accessibilityLabel="Profile" style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: c.line2, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={14} w={700}>
              {initials(s.user?.name || '')}
            </Txt>
          </Btn>
        </View>

        {loading ? (
          <View style={{ gap: 14 }}>
            <View style={{ height: 184, borderRadius: 20, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, padding: 18, gap: 12 }}>
              <View style={{ width: '40%', height: 12, borderRadius: 4, backgroundColor: c.surface2 }} />
              <View style={{ width: '70%', height: 22, borderRadius: 6, backgroundColor: c.surface2 }} />
              <View style={{ flex: 1 }} />
              <View style={{ height: 48, borderRadius: 12, backgroundColor: c.surface2 }} />
            </View>
            <View style={{ height: 120, borderRadius: 20, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }} />
            <View style={{ height: 160, borderRadius: 20, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
              <Spinner />
              <Txt size={13} color={c.muted}>
                Syncing your workouts
              </Txt>
            </View>
          </View>
        ) : (
          <>
            <Card gap={16}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Label>Today’s workout</Label>
                <View style={{ paddingVertical: 4, paddingHorizontal: 10, borderRadius: 99, borderWidth: 1, borderColor: tStatus === 'Completed' ? c.accent : c.line2 }}>
                  <Txt size={12} w={600} color={tStatus === 'Completed' ? c.accentText : tStatus === 'In progress' ? c.text : c.muted}>
                    {tStatus}
                  </Txt>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <StatCell value={tsum.ex} label="Exercises" />
                <StatCell value={tsum.sets} label="Sets" />
                <StatCell value={tsum.reps} label="Reps" />
                <StatCell value={tsum.vol ? volF(disp(tsum.vol, u)) : '—'} label={'Volume ' + u} />
              </View>
              <Btn
                onPress={() => (tStatus === 'Completed' ? store.openDetails(TODAY) : store.openLog(TODAY))}
                style={{ height: 52, borderRadius: 14, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}
                pressed={{ opacity: 0.9 }}
              >
                <Txt size={16} w={700} color={c.onAccent}>
                  {tStatus === 'Completed' ? 'View workout' : tStatus === 'In progress' ? 'Continue workout' : 'Log workout'}
                </Txt>
              </Btn>
            </Card>

            {!keys.length && (
              <View style={{ borderRadius: 20, borderWidth: 1, borderStyle: 'dashed', borderColor: c.line2, paddingVertical: 28, paddingHorizontal: 20, alignItems: 'center', gap: 8 }}>
                <Txt size={17} w={650}>
                  No workouts logged yet
                </Txt>
                <Txt size={14} lh={1.5} color={c.muted} align="center" style={{ maxWidth: 260 }}>
                  Start with your first exercise. Your consistency, progress and records will appear here.
                </Txt>
              </View>
            )}

            {!!keys.length && !!insight && (
              <View style={{ paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14, backgroundColor: c.accentSoft, flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                <View style={{ marginTop: 1 }}>
                  <Icon name="trendingUp" size={18} color={c.accentText} />
                </View>
                <Txt size={14} lh={1.45} style={{ flex: 1 }}>
                  {insight}
                </Txt>
              </View>
            )}

            <Card>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <Label>This week</Label>
                <Txt size={14} color={c.muted}>
                  <Txt size={20} w={700} tab>
                    {weekCount}
                  </Txt>{' '}
                  / {target} days
                </Txt>
              </View>
              <View style={{ height: 6, borderRadius: 6, backgroundColor: c.surface2, overflow: 'hidden' }}>
                <View style={{ height: '100%', width: `${Math.min(100, (weekCount / target) * 100)}%`, backgroundColor: c.accent, borderRadius: 6 }} />
              </View>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {week.map((d) => (
                  <Btn
                    key={d.k}
                    onPress={() => (d.has ? store.openDetails(d.k) : store.openLog(d.k))}
                    accessibilityLabel={fLong(d.k) + (d.has ? ', workout logged' : '')}
                    style={{ flex: 1, alignItems: 'center', gap: 6 }}
                  >
                    <Txt size={11} w={600} color={d.isT ? c.text : c.faint}>
                      {DOWS[pk(d.k).getDay()][0]}
                    </Txt>
                    <View
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 12,
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderWidth: 1.5,
                        borderColor: d.has ? c.accent : d.isT ? c.text : c.line,
                        backgroundColor: d.has ? c.accentSoft : 'transparent',
                      }}
                    >
                      <Txt size={14} w={700} tab color={d.has ? c.accentText : d.fut ? c.faint : c.muted}>
                        {d.has ? '✓' : pk(d.k).getDate()}
                      </Txt>
                    </View>
                  </Btn>
                ))}
              </View>
            </Card>

            <Card>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Label>Strength progress</Label>
                <Txt size={12} color={c.faint}>
                  vs same days last week
                </Txt>
              </View>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {strength.map((m) => (
                  <View key={m.label} style={{ flex: 1, gap: 2 }}>
                    <Txt size={22} w={650} wd={110} tab>
                      {m.val}
                    </Txt>
                    <Txt size={12} color={c.muted}>
                      {m.label}
                    </Txt>
                    <Txt size={12} w={600} tab color={m.d.positive ? c.accentText : c.muted} style={{ marginTop: 4 }}>
                      {m.d.text}
                    </Txt>
                  </View>
                ))}
              </View>
              <View style={{ borderTopWidth: 1, borderTopColor: c.line, paddingTop: 12 }}>
                <Txt size={13} color={c.muted}>
                  {improvedText}
                </Txt>
              </View>
            </Card>

            <Card>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Label>Sets by muscle group</Label>
                <Segmented
                  value={s.homeRange}
                  onChange={store.setHomeRange}
                  options={[
                    { value: 'week', label: 'Week' },
                    { value: '30d', label: '30 days' },
                  ]}
                />
              </View>
              <View style={{ gap: 9 }}>
                {muscles.map((g) => (
                  <View key={g.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Txt size={13} color={c.muted} style={{ width: 76 }}>
                      {g.name}
                    </Txt>
                    <Bar pct={g.pct} />
                    <Txt size={13} w={650} tab align="right" style={{ width: 28 }}>
                      {g.sets}
                    </Txt>
                  </View>
                ))}
              </View>
            </Card>

            {prs.length > 0 && (
              <Card style={{ paddingBottom: 6 }} gap={0}>
                <Label style={{ marginBottom: 6 }}>Recent personal records</Label>
                {prs.map((p, i) => (
                  <Btn key={p.exId} onPress={() => store.openExHist(p.exId)} style={{ borderTopWidth: 1, borderTopColor: i ? c.line : 'transparent', paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                      <Txt size={15} w={650}>
                        {p.name}
                      </Txt>
                      <Txt size={12} tab color={c.muted}>
                        Was {p.prev} · {p.date}
                      </Txt>
                    </View>
                    <Txt size={16} w={700} tab color={c.accentText}>
                      {p.latest}
                    </Txt>
                  </Btn>
                ))}
              </Card>
            )}

            <Btn onPress={() => store.go('/progress')} style={{ height: 52, borderRadius: 14, borderWidth: 1, borderColor: c.line2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }} pressed={{ backgroundColor: c.surface }}>
              <Icon name="barChart" size={18} />
              <Txt size={15} w={600}>
                Full progress dashboard
              </Txt>
            </Btn>
          </>
        )}
      </View>
    </Screen>
  );
}
