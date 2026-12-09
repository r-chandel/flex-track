import type { BottomTabBarProps } from 'expo-router/tabs';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { store } from '@/state/store';
import { Btn } from '@/ui/Btn';
import { Icon, type IconName } from '@/ui/Icon';
import { Txt } from '@/ui/Txt';
import { useColors } from '@/ui/theme';

const SECTION: Record<string, string> = {
  index: 'home',
  progress: 'home',
  log: 'log',
  history: 'history',
  'details/[date]': 'history',
  profile: 'profile',
  library: 'profile',
  'exercise/[id]': 'profile',
};

const ITEMS: { key: string; label: string; icon: IconName; onPress: () => void }[] = [
  { key: 'home', label: 'Home', icon: 'home', onPress: () => store.go('/') },
  { key: 'log', label: 'Log', icon: 'plusCircle', onPress: () => store.openLog(store.state.logDate) },
  { key: 'history', label: 'History', icon: 'calendar', onPress: () => store.go('/history') },
  { key: 'profile', label: 'Profile', icon: 'user', onPress: () => store.go('/profile') },
];

export function TabBar({ state }: BottomTabBarProps) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const active = SECTION[state.routes[state.index]?.name] ?? 'home';
  return (
    <View style={{ height: 76 + insets.bottom, paddingTop: 6, paddingHorizontal: 8, paddingBottom: 10 + insets.bottom, flexDirection: 'row', borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.bg }}>
      {ITEMS.map((it) => {
        const on = it.key === active;
        const col = on ? c.text : c.muted;
        return (
          <Btn key={it.key} onPress={it.onPress} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={it.label} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 }} pressed={{ opacity: 0.7 }}>
            <View style={{ width: 56, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.accentSoft : 'transparent' }}>
              <Icon name={it.icon} size={20} color={col} />
            </View>
            <Txt size={12} w={650} color={col}>
              {it.label}
            </Txt>
          </Btn>
        );
      })}
    </View>
  );
}
