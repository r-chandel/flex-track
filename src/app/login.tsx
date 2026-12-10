import { Linking, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { backend } from '@/data';
import { store, useStore } from '@/state/store';
import { Btn } from '@/ui/Btn';
import { Icon } from '@/ui/Icon';
import { Spinner } from '@/ui/Spinner';
import { Mark } from '@/ui/parts';
import { Txt } from '@/ui/Txt';
import { useColors } from '@/ui/theme';

// Served by Firebase Hosting from site/ (firebase deploy --only hosting).
const TERMS_URL = 'https://flex-track-ff1b4.web.app/terms';
const PRIVACY_URL = 'https://flex-track-ff1b4.web.app/privacy';

export default function Login() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const state = useStore((s) => s.loginState);
  const loading = state === 'loading';
  const demo = backend.kind === 'demo';
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingHorizontal: 28, paddingTop: insets.top, paddingBottom: 34 + insets.bottom }}>
      <View style={{ flex: 1, justifyContent: 'center', gap: 18 }}>
        <Mark size={64} radius={18} font={27} />
        <Txt size={44} lh={0.95} w={700} wd={122} ls={-0.03}>
          {'Flex\nTrack'}
        </Txt>
        <Txt size={18} color={c.muted}>
          Every rep counts.
        </Txt>
      </View>
      <View style={{ gap: 14 }}>
        {state === 'error' && (
          <View accessibilityRole="alert" style={{ flexDirection: 'row', gap: 10, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12, backgroundColor: c.dangerSoft }}>
            <View style={{ marginTop: 1 }}>
              <Icon name="alert" size={18} color={c.danger} />
            </View>
            <Txt size={14} lh={1.4} color={c.danger} style={{ flex: 1 }}>
              Couldn’t reach Google. Check your connection and try again.
            </Txt>
          </View>
        )}
        <Btn
          onPress={store.login}
          disabled={loading}
          style={{ height: 56, borderRadius: 16, borderWidth: 1, borderColor: c.line2, backgroundColor: c.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}
          pressed={{ backgroundColor: c.surface2 }}
        >
          {loading ? (
            <>
              <Spinner />
              <Txt size={16} w={600}>
                Signing in…
              </Txt>
            </>
          ) : (
            <>
              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: c.text, alignItems: 'center', justifyContent: 'center' }}>
                <Txt size={14} w={800} color={c.bg}>
                  G
                </Txt>
              </View>
              <Txt size={16} w={600}>
                {demo ? 'Continue with demo account' : 'Continue with Google'}
              </Txt>
            </>
          )}
        </Btn>
        <Txt size={12} lh={1.5} color={c.faint} align="center">
          By continuing you agree to our{' '}
          <Txt size={12} color={c.accentText} style={{ textDecorationLine: 'underline' }} onPress={() => Linking.openURL(TERMS_URL)}>
            Terms
          </Txt>{' '}
          and{' '}
          <Txt size={12} color={c.accentText} style={{ textDecorationLine: 'underline' }} onPress={() => Linking.openURL(PRIVACY_URL)}>
            Privacy Policy
          </Txt>
          .
        </Txt>
        {demo && (
          <Txt size={12} lh={1.5} color={c.faint} align="center">
            Demo mode: Firebase isn’t configured, so data stays on this device.
          </Txt>
        )}
      </View>
    </View>
  );
}
