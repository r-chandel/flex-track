import { useEffect, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { useColors } from './theme';

export function Spinner({ size = 18 }: { size?: number }) {
  const c = useColors();
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: 800, easing: Easing.linear, useNativeDriver: true }));
    a.start();
    return () => a.stop();
  }, [v]);
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Animated.View
      style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: c.line2, borderTopColor: c.accent, transform: [{ rotate }] }}
    />
  );
}

/** Indeterminate 72×2 loading bar used on the splash screen. */
export function LoaderBar() {
  const c = useColors();
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }));
    a.start();
    return () => a.stop();
  }, [v]);
  const W = 72;
  const translateX = v.interpolate({ inputRange: [0, 1], outputRange: [-0.4 * W, 0.4 * W * 2.5] });
  return (
    <View style={{ width: W, height: 2, borderRadius: 2, backgroundColor: c.line2, overflow: 'hidden', marginTop: 8 }}>
      <Animated.View style={{ width: '40%', height: '100%', backgroundColor: c.accent, transform: [{ translateX }] }} />
    </View>
  );
}
