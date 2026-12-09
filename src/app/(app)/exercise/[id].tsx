import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { fDM, fShort } from '@/lib/dates';
import { disp, nf, setStr } from '@/lib/format';
import { better, chart, personalRecords, sessionsOf } from '@/lib/stats';
import type { SetEntry } from '@/lib/types';
import { store, useStore } from '@/state/store';
import { Btn } from '@/ui/Btn';
import { Icon } from '@/ui/Icon';
import { BackHeader, Card, LineChart, Screen } from '@/ui/parts';
import { Label, Txt } from '@/ui/Txt';
import { useColors } from '@/ui/theme';

export default function ExerciseHistory() {
  const c = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useStore();
  const u = s.settings.unit;
  const xe = store.exById(id);
  const xs = sessionsOf(s.workouts, id, '0000');
  const bw = xs.length > 0 && xs.every((x) => !x.t.w);
  const ch = chart(xs.map((x) => (bw ? x.t.r : disp(x.t.w, u))));
  const xb = xs.reduce<SetEntry | null>((b, x) => (!b || better(x.t, b) ? x.t : b), null);
  const prKeys = personalRecords(s.workouts).keys;
  const cell = { flex: 1, paddingVertical: 14, paddingHorizontal: 12, gap: 2 };
  return (
    <Screen contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28 }}>
      <View style={{ paddingTop: 4, gap: 14 }}>
        <BackHeader title="Exercise history" onBack={store.back} />
        <View style={{ gap: 4, paddingHorizontal: 2 }}>
          <Txt size={26} lh={1.05} w={700} wd={115} ls={-0.02}>
            {xe.name}
          </Txt>
          <Txt size={13} color={c.muted}>
            {xe.cat + (xe.sec.length ? ' · also ' + xe.sec.join(', ') : '')}
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', borderRadius: 18, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface }}>
          {[
            { v: String(xs.length), l: 'Sessions' },
            { v: xs.length ? fDM(xs[xs.length - 1].k) : '—', l: 'Last performed' },
            { v: xb ? setStr(xb, u) : '—', l: 'Best set' },
          ].map((k, i) => (
            <View key={k.l} style={[cell, i ? { borderLeftWidth: 1, borderLeftColor: c.line } : null]}>
              <Txt size={20} w={650} tab numberOfLines={1} adjustsFontSizeToFit>
                {k.v}
              </Txt>
              <Txt size={12} color={c.muted}>
                {k.l}
              </Txt>
            </View>
          ))}
        </View>
        {xs.length > 0 ? (
          <>
            {ch && (
              <Card pad={16} gap={10}>
                <Label>{(bw ? 'Top set reps' : 'Top set weight (' + u + ')') + ' per session'}</Label>
                <LineChart pts={ch.pts} area={ch.area} max={nf(ch.max)} min={nf(ch.min)} />
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingLeft: 36 }}>
                  <Txt size={11} color={c.faint}>
                    {fDM(xs[0].k)}
                  </Txt>
                  <Txt size={11} color={c.faint}>
                    {fDM(xs[xs.length - 1].k)}
                  </Txt>
                </View>
              </Card>
            )}
            <View>
              {xs
                .slice()
                .reverse()
                .map((x) => (
                  <Btn key={x.k} onPress={() => store.openDetails(x.k)} style={{ borderBottomWidth: 1, borderBottomColor: c.line, paddingVertical: 12, paddingHorizontal: 4, flexDirection: 'row', alignItems: 'center', gap: 12 }} pressed={{ backgroundColor: c.surface }}>
                    <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                      <Txt size={14} w={650}>
                        {fShort(x.k)}
                      </Txt>
                      <Txt size={13} tab color={c.muted}>
                        {x.e.sets.map((y) => setStr(y, u)).join('  ·  ')}
                      </Txt>
                    </View>
                    {prKeys.has(id + x.k) && (
                      <View style={{ borderWidth: 1, borderColor: c.accent, borderRadius: 5, paddingVertical: 2, paddingHorizontal: 6 }}>
                        <Txt size={11} w={700} color={c.accentText}>
                          PR
                        </Txt>
                      </View>
                    )}
                    <Icon name="chevronRight" size={16} color={c.faint} />
                  </Btn>
                ))}
            </View>
          </>
        ) : (
          <View style={{ borderRadius: 18, borderWidth: 1, borderStyle: 'dashed', borderColor: c.line2, paddingVertical: 28, paddingHorizontal: 20 }}>
            <Txt size={14} color={c.muted} align="center">
              No performance history available for this exercise.
            </Txt>
          </View>
        )}
      </View>
    </Screen>
  );
}
