import { Tabs } from 'expo-router/tabs';
import { TabBar } from '@/components/TabBar';
import { useColors } from '@/ui/theme';

// The custom TabBar only renders the four primary sections; the other routes are
// reached from within screens and highlight their parent section (see TabBar).
export default function AppLayout() {
  const c = useColors();
  return (
    <Tabs backBehavior="history" tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.bg } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="log" />
      <Tabs.Screen name="history" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="progress" />
      <Tabs.Screen name="details/[date]" />
      <Tabs.Screen name="library" />
      <Tabs.Screen name="exercise/[id]" />
    </Tabs>
  );
}
