import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { fLong, relDay, todayKey } from '@/lib/dates';
import { disp, volF } from '@/lib/format';
import { sumW, workoutStatusLabel } from '@/lib/stats';
import { store, useStore } from '@/state/store';
import { Btn } from '@/ui/Btn';
import { Icon } from '@/ui/Icon';
import { BackHeader, Screen, StatCell, StatusBadge } from '@/ui/parts';
import { Txt } from '@/ui/Txt';
import { useColors } from '@/ui/theme';

export default function Details() {
  const c = useColors();
  const { date } = useLocalSearchParams<{ date: string }>();
  const s = useStore();
  const u = s.settings.unit;
  const dw = s.workouts[date];
  const sum = sumW(dw);
  const completed = dw?.status === 'completed';
  const cellBorder = { borderLeftWidth: 1, borderLeftColor: c.line };
  const half = { flex: 1, height: 50, borderRadius: 14, alignItems: 'center' as const, justifyContent: 'center' as const };
  return (
    <Screen contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28 }}>
      <View style={{ paddingTop: 4, gap: 14 }}>
        <BackHeader title="Workout" onBack={store.back} />
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, paddingHorizontal: 2 }}>
          <View style={{ gap: 4, flexShrink: 1 }}>
            <Txt size={26} lh={1.05} w={700} wd={115} ls={-0.02}>
              {fLong(date)}
            </Txt>
            <Txt size={13} color={c.muted}>
              {relDay(date, todayKey())}
            </Txt>
          </View>
          {dw && <StatusBadge completed={completed} label={workoutStatusLabel(dw)} />}
        </View>
        {dw ? (
          <>
            <View style={{ flexDirection: 'row', borderRadius: 18, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface }}>
              <StatCell value={sum.ex} label="Exercises" size={22} style={{ paddingVertical: 14, paddingHorizontal: 12 }} />
              <StatCell value={sum.sets} label="Sets" size={22} style={[{ paddingVertical: 14, paddingHorizontal: 12 }, cellBorder]} />
              <StatCell value={sum.reps} label="Reps" size={22} style={[{ paddingVertical: 14, paddingHorizontal: 12 }, cellBorder]} />
              <StatCell value={sum.vol ? volF(disp(sum.vol, u)) : '—'} label={'Volume ' + u} size={22} style={[{ paddingVertical: 14, paddingHorizontal: 12 }, cellBorder]} />
            </View>
            {dw.exercises.map((e, i) => {
              const x = store.exById(e.exId);
              const m = sumW({ exercises: [e] });
              return (
                <View key={i} style={{ borderRadius: 18, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, paddingVertical: 14, paddingHorizontal: 16, gap: 10 }}>
                  <Btn onPress={() => store.openExHist(e.exId)} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                    <View style={{ flex: 1, gap: 3 }}>
                      <Txt size={17} w={700} wd={108}>
                        {x.name}
                      </Txt>
                      <Txt size={12} color={c.muted}>
                        {x.cat + ' · ' + m.sets + ' sets · ' + m.reps + ' reps'}
                      </Txt>
                    </View>
                    <View style={{ marginTop: 2 }}>
                      <Icon name="chevronRight" size={18} color={c.faint} />
                    </View>
                  </Btn>
                  <View>
                    {e.sets.map((y, j) => (
                      <View key={j} style={{ flexDirection: 'row', paddingVertical: 7, borderTopWidth: 1, borderTopColor: c.line }}>
                        <Txt size={14} w={600} tab color={c.faint} style={{ width: 40 }}>
                          {'Set ' + (j + 1)}
                        </Txt>
                        <Txt size={14} w={650} tab style={{ flex: 1 }}>
                          {y.w ? disp(y.w, u) + ' ' + u : 'Bodyweight'}
                        </Txt>
                        <Txt size={14} w={650} tab style={{ flex: 1 }}>
                          {y.r + ' reps'}
                        </Txt>
                      </View>
                    ))}
                  </View>
                </View>
              );
            })}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Btn onPress={() => store.openLog(date)} style={[half, { backgroundColor: c.accent }]} pressed={{ opacity: 0.9 }}>
                <Txt size={15} w={700} color={c.onAccent}>
                  Edit workout
                </Txt>
              </Btn>
              <Btn onPress={() => store.toggleComplete(date)} style={[half, { borderWidth: 1, borderColor: c.line2, backgroundColor: c.surface }]} pressed={{ backgroundColor: c.surface2 }}>
                <Txt size={15} w={700}>
                  {completed ? 'Reopen' : 'Mark complete'}
                </Txt>
              </Btn>
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Btn onPress={() => store.openLog(date)} style={[half, { height: 48, borderWidth: 1, borderColor: c.line2 }]} pressed={{ backgroundColor: c.surface }}>
                <Txt size={14} w={600}>
                  Add exercise
                </Txt>
              </Btn>
              <Btn onPress={() => store.askDeleteWorkout(date)} style={[half, { height: 48, borderWidth: 1, borderColor: c.line2 }]} pressed={{ backgroundColor: c.dangerSoft }}>
                <Txt size={14} w={600} color={c.danger}>
                  Delete workout
                </Txt>
              </Btn>
            </View>
          </>
        ) : (
          <View style={{ borderRadius: 18, borderWidth: 1, borderStyle: 'dashed', borderColor: c.line2, paddingVertical: 32, paddingHorizontal: 20, alignItems: 'center', gap: 12 }}>
            <Txt size={16} w={650}>
              No workout on this date.
            </Txt>
            <Btn onPress={() => store.openLog(date)} style={{ height: 46, paddingHorizontal: 18, borderRadius: 12, backgroundColor: c.accent, justifyContent: 'center' }}>
              <Txt size={14} w={700} color={c.onAccent}>
                Log a workout
              </Txt>
            </Btn>
          </View>
        )}
      </View>
    </Screen>
  );
}
