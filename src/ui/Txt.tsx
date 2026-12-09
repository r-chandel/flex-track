import { Text, type TextProps, type TextStyle } from 'react-native';
import { fontFamily } from './fonts';
import { useColors } from './theme';

type Props = TextProps & {
  /** Font size in px. */
  size?: number;
  /** CSS font-weight. */
  w?: number;
  /** CSS font-stretch percentage. */
  wd?: number;
  color?: string;
  /** Letter-spacing in em. */
  ls?: number;
  /** Line-height multiplier. */
  lh?: number;
  upper?: boolean;
  tab?: boolean;
  align?: TextStyle['textAlign'];
};

export function Txt({ size = 14, w = 400, wd = 100, color, ls, lh, upper, tab, align, style, ...rest }: Props) {
  const c = useColors();
  return (
    <Text
      allowFontScaling={false}
      {...rest}
      style={[
        {
          fontFamily: fontFamily(w, wd),
          fontSize: size,
          color: color ?? c.text,
          letterSpacing: ls ? ls * size : undefined,
          lineHeight: lh ? lh * size : undefined,
          textTransform: upper ? 'uppercase' : undefined,
          fontVariant: tab ? ['tabular-nums'] : undefined,
          textAlign: align,
        },
        style,
      ]}
    />
  );
}

/** The small uppercase section heading used on every card. */
export function Label({ children, color, style }: { children: React.ReactNode; color?: string; style?: TextStyle }) {
  const c = useColors();
  return (
    <Txt size={11} w={600} ls={0.08} upper color={color ?? c.muted} style={style}>
      {children}
    </Txt>
  );
}
