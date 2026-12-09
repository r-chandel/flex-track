import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useState } from 'react';
import { BackHandler, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Overlays } from '@/components/Overlays';
import { Splash } from '@/components/Splash';
import { store, useStore } from '@/state/store';
import { FONT_FILES } from '@/ui/fonts';
import { ThemeProvider, useTheme } from '@/ui/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

/** Minimum time the in-app splash stays up, so it doesn't flash. */
const MIN_SPLASH_MS = 900;

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(FONT_FILES);
  const theme = useStore((s) => s.settings.theme);
  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded, fontError]);
  if (!fontsLoaded && !fontError) return null;
  return (
    <SafeAreaProvider>
      <ThemeProvider pref={theme}>
        <Shell />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function Shell() {
  const { c, scheme } = useTheme();
  const auth = useStore((s) => s.auth);
  const [minElapsed, setMinElapsed] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMinElapsed(true), MIN_SPLASH_MS);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(c.bg).catch(() => {});
  }, [c.bg]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => store.dismissOverlay());
    return () => sub.remove();
  }, []);
  const signedIn = auth === 'signedIn';
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg }, animation: 'fade' }}>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="login" />
        </Stack.Protected>
      </Stack>
      {signedIn && <Overlays />}
      {(auth === 'loading' || !minElapsed) && <Splash />}
    </View>
  );
}
