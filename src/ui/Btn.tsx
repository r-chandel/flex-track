import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

type Props = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  /** Style applied while pressed (the design's hover state). */
  pressed?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/** Pressable with the design's disabled (35% opacity) and pressed states. */
export function Btn({ style, pressed, disabled, children, ...rest }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled ?? undefined}
      {...rest}
      style={({ pressed: p }) => [style, p && !disabled ? (pressed ?? { opacity: 0.85 }) : null, disabled ? { opacity: 0.35 } : null]}
    >
      {children}
    </Pressable>
  );
}
