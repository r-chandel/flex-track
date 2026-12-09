import { useState } from 'react';
import { View } from 'react-native';
import { LIBCATS } from '@/lib/catalog';
import { usageCounts } from '@/lib/stats';
import { store, useStore } from '@/state/store';
import { Btn } from '@/ui/Btn';
import { Icon } from '@/ui/Icon';
import { BareInput } from '@/ui/Input';
import { Pill, PillRow, Screen } from '@/ui/parts';
import { Txt } from '@/ui/Txt';
import { useColors } from '@/ui/theme';

export default function Library() {
  const c = useColors();
  const s = useStore();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const uses = usageCounts(s.workouts);
  const lq = query.trim().toLowerCase();
  const list = store
    .exercises()
    .filter((e) => !e.archived && (cat === 'All' || e.cat === cat) && (!lq || e.name.toLowerCase().includes(lq)))
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <Screen contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28 }}>
      <View style={{ paddingTop: 4, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: -8 }}>
          <Btn onPress={store.back} accessibilityLabel="Back" style={{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }} pressed={{ backgroundColor: c.surface }}>
            <Icon name="arrowLeft" size={22} />
          </Btn>
          <Txt size={24} w={700} wd={115} ls={-0.02} style={{ flex: 1 }}>
            Exercises
          </Txt>
          <Btn onPress={() => store.openCustom(false)} style={{ height: 40, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: c.accent, flexDirection: 'row', alignItems: 'center', gap: 6 }} pressed={{ backgroundColor: c.accentSoft }}>
            <Icon name="plus" size={16} color={c.accentText} stroke={2.2} />
            <Txt size={13} w={700} color={c.accentText}>
              Custom
            </Txt>
          </Btn>
        </View>
        <View style={{ height: 48, borderRadius: 14, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line2, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 }}>
          <Icon name="search" size={18} color={c.muted} />
          <BareInput value={query} onChangeText={setQuery} placeholder="Search exercises" size={15} autoCorrect={false} />
        </View>
        <PillRow>
          {LIBCATS.map((k) => (
            <Pill key={k} label={k} active={cat === k} onPress={() => setCat(k)} />
          ))}
        </PillRow>
        <View>
          {list.map((e) => (
            <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: c.line }}>
              <Btn onPress={() => store.openExHist(e.id)} style={{ flex: 1, minWidth: 0, minHeight: 60, paddingVertical: 10, paddingHorizontal: 4, gap: 3, justifyContent: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Txt size={15} w={650} style={{ flexShrink: 1 }}>
                    {e.name}
                  </Txt>
                  {e.custom && (
                    <View style={{ borderWidth: 1, borderColor: c.accent, borderRadius: 5, paddingVertical: 1, paddingHorizontal: 5 }}>
                      <Txt size={11} w={600} color={c.accentText}>
                        Custom
                      </Txt>
                    </View>
                  )}
                </View>
                <Txt size={12} color={c.muted}>
                  {e.cat + (e.sec.length ? ' · ' + e.sec.join(', ') : '')}
                </Txt>
              </Btn>
              {e.custom && (
                <Btn onPress={() => store.openCustom(false, '', e.id)} accessibilityLabel="Edit exercise" style={{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }} pressed={{ backgroundColor: c.surface }}>
                  <Icon name="pencil" size={16} color={c.muted} />
                </Btn>
              )}
              <Txt size={12} tab color={c.faint} style={{ paddingHorizontal: 4 }}>
                {uses[e.id] ? uses[e.id] + '×' : ''}
              </Txt>
            </View>
          ))}
          {!list.length && (
            <Txt size={14} color={c.muted} align="center" style={{ paddingVertical: 28 }}>
              No exercises match. Add it as a custom exercise.
            </Txt>
          )}
        </View>
      </View>
    </Screen>
  );
}
