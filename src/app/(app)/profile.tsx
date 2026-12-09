import Constants from 'expo-constants';
import { View } from 'react-native';
import { initials } from '@/lib/format';
import type { Settings } from '@/lib/types';
import { store, useStore } from '@/state/store';
import { Btn } from '@/ui/Btn';
import { Screen, Segmented } from '@/ui/parts';
import { Txt } from '@/ui/Txt';
import { useColors } from '@/ui/theme';

export default function Profile() {
  const c = useColors();
  const s = useStore();
  const st = s.settings;
  const user = s.user;
  const active = store.exercises().filter((e) => !e.archived).length;
  const prefs: { label: string; key: keyof Settings; value: string; opts: { value: string; label: string }[] }[] = [
    { label: 'Weight unit', key: 'unit', value: st.unit, opts: [{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }] },
    { label: 'Theme', key: 'theme', value: st.theme, opts: [{ value: 'system', label: 'Auto' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }] },
    { label: 'Week starts', key: 'weekStart', value: st.weekStart, opts: [{ value: 'Mon', label: 'Mon' }, { value: 'Sun', label: 'Sun' }] },
  ];
  const links = [
    { label: 'Exercise library', meta: active + ' exercises', onPress: () => store.go('/library') },
    { label: 'Progress dashboard', meta: '', onPress: () => store.go('/progress') },
    { label: 'Export data (CSV)', meta: '', onPress: store.exportCsv },
    { label: 'Sign out', meta: '', onPress: store.signOut },
    { label: 'Delete account and data', meta: '', onPress: store.askDeleteAccount, danger: true },
  ];
  const stepper = { width: 44, height: 44, borderRadius: 12, borderWidth: 1, borderColor: c.line2, alignItems: 'center' as const, justifyContent: 'center' as const };
  return (
    <Screen contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28 }}>
      <View style={{ paddingTop: 10, gap: 14 }}>
        <Txt size={26} w={700} wd={115} ls={-0.02} style={{ paddingTop: 6, paddingHorizontal: 4 }}>
          Profile
        </Txt>
        <View style={{ borderRadius: 20, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={18} w={800} color={c.onAccent}>
              {initials(user?.name || '')}
            </Txt>
          </View>
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Txt size={16} w={700} numberOfLines={1}>
              {user?.name}
            </Txt>
            <Txt size={13} color={c.muted} numberOfLines={1}>
              {user?.email}
            </Txt>
            <Txt size={12} color={c.faint}>
              {user?.provider}
            </Txt>
          </View>
        </View>

        <View style={{ borderRadius: 20, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingRight: 12, paddingLeft: 16 }}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt size={15} w={600}>
                Weekly target
              </Txt>
              <Txt size={12} color={c.muted}>
                Workout days per week
              </Txt>
            </View>
            <Btn onPress={() => store.setSettings({ target: Math.max(1, st.target - 1) })} accessibilityLabel="Decrease target" style={stepper}>
              <Txt size={20} w={600}>
                −
              </Txt>
            </Btn>
            <Txt size={20} w={700} tab align="center" style={{ width: 28 }}>
              {st.target}
            </Txt>
            <Btn onPress={() => store.setSettings({ target: Math.min(7, st.target + 1) })} accessibilityLabel="Increase target" style={stepper}>
              <Txt size={20} w={600}>
                +
              </Txt>
            </Btn>
          </View>
          {prefs.map((p) => (
            <View key={p.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingRight: 12, paddingLeft: 16, borderTopWidth: 1, borderTopColor: c.line }}>
              <Txt size={15} w={600} style={{ flex: 1 }}>
                {p.label}
              </Txt>
              <Segmented value={p.value} options={p.opts} onChange={(v) => store.setSettings({ [p.key]: v } as Partial<Settings>)} height={36} minWidth={52} pad={3} size={13} radius={9} />
            </View>
          ))}
        </View>

        <View style={{ borderRadius: 20, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, overflow: 'hidden' }}>
          {links.map((l, i) => (
            <Btn key={l.label} onPress={l.onPress} style={{ height: 56, borderTopWidth: i ? 1 : 0, borderTopColor: c.line, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 }} pressed={{ backgroundColor: c.surface2 }}>
              <Txt size={15} w={600} color={l.danger ? c.danger : c.text} style={{ flex: 1 }}>
                {l.label}
              </Txt>
              <Txt size={13} w={500} color={c.faint}>
                {l.meta}
              </Txt>
            </Btn>
          ))}
        </View>
        <Txt size={12} color={c.faint} align="center">
          {'Flex Track ' + (Constants.expoConfig?.version ?? '1.0').replace(/\.0$/, '')}
        </Txt>
      </View>
    </Screen>
  );
}
