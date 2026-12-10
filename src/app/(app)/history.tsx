import { View } from 'react-native';
import { dowHeaders, fLong, monthGrid, monthLabel, relDay, shiftMonth, todayKey } from '@/lib/dates';
import { disp, nf, plural } from '@/lib/format';
import { sortedKeys, sumW, workoutStatusLabel } from '@/lib/stats';
import { store, useStore } from '@/state/store';
import { Btn } from '@/ui/Btn';
import { Icon } from '@/ui/Icon';
import { CalendarGrid, DowHeader, Screen, StatusBadge } from '@/ui/parts';
import { Txt } from '@/ui/Txt';
import { useColors } from '@/ui/theme';

export default function History() {
  const c = useColors();
  const s = useStore();
  const W = s.workouts,
    u = s.settings.unit;
  const TODAY = todayKey();
  const mKeys = sortedKeys(W).filter((k) => k.startsWith(s.calMonth));
  const mSets = mKeys.reduce((a, k) => a + sumW(W[k]).sets, 0);
  const hw = W[s.histDate];
  const hs = sumW(hw);
  const navBtn = { width: 44, height: 44, borderRadius: 12, alignItems: 'center' as const, justifyContent: 'center' as const };
  return (
    <Screen contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28 }}>
      <View style={{ paddingTop: 10, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 6, paddingHorizontal: 4 }}>
          <Txt size={26} w={700} wd={115} ls={-0.02}>
            History
          </Txt>
          <Btn onPress={() => store.pickHistDate(TODAY)} style={{ height: 36, paddingHorizontal: 14, borderRadius: 99, borderWidth: 1, borderColor: c.line2, justifyContent: 'center' }} pressed={{ backgroundColor: c.surface }}>
            <Txt size={13} w={600}>
              Today
            </Txt>
          </Btn>
        </View>
        <View style={{ borderRadius: 20, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, paddingTop: 10, paddingHorizontal: 12, paddingBottom: 14, gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Btn onPress={() => store.shiftCalMonth(shiftMonth(s.calMonth, -1))} accessibilityLabel="Previous month" style={navBtn} pressed={{ backgroundColor: c.surface2 }}>
              <Icon name="chevronLeft" />
            </Btn>
            <View style={{ alignItems: 'center', gap: 1 }}>
              <Txt size={16} w={700}>
                {monthLabel(s.calMonth)}
              </Txt>
              <Txt size={12} tab color={c.muted}>
                {plural(mKeys.length, 'workout') + ' · ' + plural(mSets, 'set')}
              </Txt>
            </View>
            <Btn onPress={() => store.shiftCalMonth(shiftMonth(s.calMonth, 1))} accessibilityLabel="Next month" style={navBtn} pressed={{ backgroundColor: c.surface2 }}>
              <Icon name="chevronRight" />
            </Btn>
          </View>
          <DowHeader labels={dowHeaders(s.settings.weekStart)} />
          <CalendarGrid cells={monthGrid(s.calMonth, s.settings.weekStart)} selected={s.histDate} today={TODAY} hasWorkout={(k) => !!W[k]} onPick={store.pickHistDate} />
        </View>
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 4 }}>
            <Txt size={15} w={700}>
              {fLong(s.histDate)}
            </Txt>
            <Txt size={12} color={c.muted}>
              {relDay(s.histDate, TODAY)}
            </Txt>
          </View>
          {hw ? (
            <Btn onPress={() => store.openDetails(s.histDate)} style={{ borderRadius: 18, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, padding: 16, gap: 10 }} pressed={{ borderColor: c.line2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <StatusBadge completed={hw.status === 'completed'} label={workoutStatusLabel(hw)} padV={3} padH={9} />
                <Icon name="chevronRight" size={18} color={c.faint} />
              </View>
              <Txt size={15} lh={1.45} w={600}>
                {hw.exercises.map((e) => store.exById(e.exId).name).join(' · ')}
              </Txt>
              <Txt size={13} tab color={c.muted}>
                {plural(hs.ex, 'exercise') + ' · ' + plural(hs.sets, 'set') + ' · ' + plural(hs.reps, 'rep') + (hs.vol ? ' · ' + nf(disp(hs.vol, u)) + ' ' + u : '')}
              </Txt>
            </Btn>
          ) : (
            <View style={{ borderRadius: 18, borderWidth: 1, borderStyle: 'dashed', borderColor: c.line2, paddingVertical: 24, paddingHorizontal: 20, alignItems: 'center', gap: 12 }}>
              <Txt size={15} color={c.muted}>
                No workout on this date.
              </Txt>
              <Btn onPress={() => store.openLog(s.histDate)} style={{ height: 44, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: c.accent, justifyContent: 'center' }} pressed={{ backgroundColor: c.accentSoft }}>
                <Txt size={14} w={700} color={c.accentText}>
                  Log workout for this date
                </Txt>
              </Btn>
            </View>
          )}
        </View>
      </View>
    </Screen>
  );
}
