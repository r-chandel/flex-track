import { forwardRef, useState } from 'react';
import { TextInput, type TextInputInstance, type TextInputProps, type TextStyle } from 'react-native';
import { fontFamily } from './fonts';
import { useColors } from './theme';

type Props = TextInputProps & { weight?: number; focusRing?: boolean; inputStyle?: TextStyle };

/** Bordered text field with the design's accent focus state. */
export const Input = forwardRef<TextInputInstance, Props>(function Input({ weight = 400, focusRing, inputStyle, onFocus, onBlur, ...rest }, ref) {
  const c = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      ref={ref}
      allowFontScaling={false}
      placeholderTextColor={c.faint}
      selectionColor={c.accent}
      {...rest}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[
        { borderWidth: 1, borderColor: focused ? c.accent : c.line2, backgroundColor: c.bg, color: c.text, fontFamily: fontFamily(weight), padding: 0 },
        focused && focusRing ? { boxShadow: `0 0 0 3px ${c.accentSoft}` } : null,
        inputStyle,
      ]}
    />
  );
});

/** Borderless field used inside the search bars. */
export const BareInput = forwardRef<TextInputInstance, TextInputProps & { size?: number }>(function BareInput({ size = 16, style, ...rest }, ref) {
  const c = useColors();
  return (
    <TextInput
      ref={ref}
      allowFontScaling={false}
      placeholderTextColor={c.faint}
      selectionColor={c.accent}
      {...rest}
      style={[{ flex: 1, minWidth: 0, height: '100%', fontSize: size, fontFamily: fontFamily(400), color: c.text, padding: 0, outlineStyle: 'none' } as unknown as TextStyle, style]}
    />
  );
});
