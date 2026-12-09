import { forwardRef, useCallback, useRef, type ReactNode } from 'react';
import { ScrollView, View, type ScrollViewInstance, type ScrollViewProps, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Line, Polygon, Polyline } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Btn } from './Btn';
import { Icon } from './Icon';
import { Txt } from './Txt';
import { useColors } from './theme';

export function Card({ children, style, pad = 18, gap = 14 }: { children: ReactNode; style?: StyleProp<ViewStyle>; pad?: number; gap?: number }) {
  const c = useColors();
  return <View style={[{ borderRadius: 20, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, padding: pad, gap }, style]}>{children}</View>;
}

/** Scrollable screen body that resets to the top whenever the screen gains focus. */
export const Screen = forwardRef<ScrollViewInstance, ScrollViewProps & { children: ReactNode; keepScroll?: boolean }>(function Screen(
  { children, contentContainerStyle, keepScroll, ...rest },
  ref,
) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const local = useRef<ScrollViewInstance>(null);
  useFocusEffect(
    useCallback(() => {
      if (!keepScroll) local.current?.scrollTo({ y: 0, animated: false });
    }, [keepScroll]),
  );
  return (
    <ScrollView
      ref={(r) => {
        local.current = r;
        if (typeof ref === 'function') ref(r);
        else if (ref) ref.current = r;
      }}
      style={{ flex: 1, backgroundColor: c.bg }}
      contentContainerStyle={[{ paddingTop: insets.top }, contentContainerStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      {...rest}
    >
      {children}
    </ScrollView>
  );
});

export function BackHeader({ title, onBack, big }: { title: string; onBack: () => void; big?: boolean }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: -8 }}>
      <Btn onPress={onBack} accessibilityLabel="Back" style={{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }} pressed={{ backgroundColor: c.surface }}>
        <Icon name="arrowLeft" size={22} />
      </Btn>
      {big ? (
        <Txt size={24} w={700} wd={115} ls={-0.02}>
          {title}
        </Txt>
      ) : (
        <Txt size={15} w={600} color={c.muted}>
          {title}
        </Txt>
      )}
    </View>
  );
}

/** Rounded filter chip. */
export function Pill({ label, active, onPress, height = 34, size = 13, weight = 600 }: { label: string; active: boolean; onPress: () => void; height?: number; size?: number; weight?: number }) {
  const c = useColors();
  return (
    <Btn
      onPress={onPress}
      accessibilityState={{ selected: active }}
      style={{ height, paddingHorizontal: 12, borderRadius: 99, borderWidth: 1, borderColor: active ? c.accent : c.line2, backgroundColor: active ? c.accentSoft : 'transparent', justifyContent: 'center' }}
    >
      <Txt size={size} w={weight} color={active ? c.accentText : c.text}>
        {label}
      </Txt>
    </Btn>
  );
}

export function PillRow({ children }: { children: ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16, flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 6 }}>
      {children}
    </ScrollView>
  );
}

/** Segmented control on a surface2 track. */
export function Segmented<T extends string>({ value, options, onChange, height = 28, minWidth, pad = 2, size = 12, radius = 8 }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; height?: number; minWidth?: number; pad?: number; size?: number; radius?: number }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', padding: pad, borderRadius: radius + 2 + (pad - 2), backgroundColor: c.surface2 }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Btn key={o.value} onPress={() => onChange(o.value)} accessibilityState={{ selected: on }} style={{ height, minWidth, paddingHorizontal: 10, borderRadius: radius, backgroundColor: on ? c.bg : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={size} w={size > 12 ? 650 : 600} color={on ? c.text : c.muted}>
              {o.label}
            </Txt>
          </Btn>
        );
      })}
    </View>
  );
}

export function StatusBadge({ completed, label, size = 12, padV = 4, padH = 10 }: { completed: boolean; label: string; size?: number; padV?: number; padH?: number }) {
  const c = useColors();
  return (
    <View style={{ paddingVertical: padV, paddingHorizontal: padH, borderRadius: 99, borderWidth: 1, borderColor: completed ? c.accent : c.line2 }}>
      <Txt size={size} w={600} color={completed ? c.accentText : c.text}>
        {label}
      </Txt>
    </View>
  );
}

/** Month grid used by History and the date-picker sheet. */
export function CalendarGrid({ cells, selected, today, hasWorkout, onPick }: { cells: { key: string; day: number; inMonth: boolean }[]; selected: string; today: string; hasWorkout: (k: string) => boolean; onPick: (k: string) => void }) {
  const c = useColors();
  const rows: (typeof cells)[] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return (
    <View style={{ gap: 2 }}>
      {rows.map((row, ri) => (
        <View key={ri} style={{ flexDirection: 'row', gap: 2 }}>
          {row.map((cell) => {
            const isSel = cell.key === selected,
              isT = cell.key === today;
            return (
              <Btn
                key={cell.key}
                onPress={() => onPick(cell.key)}
                accessibilityState={{ selected: isSel }}
                style={{ flex: 1, height: 44, borderRadius: 12, borderWidth: 1.5, borderColor: isSel ? c.accent : isT ? c.line2 : 'transparent', backgroundColor: isSel ? c.accentSoft : 'transparent', alignItems: 'center', justifyContent: 'center', gap: 3, opacity: cell.inMonth ? 1 : 0.3 }}
              >
                <Txt size={14} w={isT || isSel ? 750 : 500} tab color={isSel || isT ? c.accentText : c.text}>
                  {cell.day}
                </Txt>
                <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: hasWorkout(cell.key) ? c.accent : 'transparent' }} />
              </Btn>
            );
          })}
        </View>
      ))}
    </View>
  );
}

export function DowHeader({ labels }: { labels: string[] }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row' }}>
      {labels.map((w) => (
        <Txt key={w} size={11} w={600} color={c.faint} align="center" style={{ flex: 1 }}>
          {w}
        </Txt>
      ))}
    </View>
  );
}

/** 300×110 area + line chart with min/max axis labels. */
export function LineChart({ pts, area, max, min }: { pts: string; area: string; max: string; min: string }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <View style={{ width: 28, justifyContent: 'space-between', height: 110 }}>
        <Txt size={11} color={c.faint} tab align="right">
          {max}
        </Txt>
        <Txt size={11} color={c.faint} tab align="right">
          {min}
        </Txt>
      </View>
      <Svg viewBox="0 0 300 110" preserveAspectRatio="none" style={{ flex: 1, height: 110, overflow: 'visible' }}>
        <Line x1="0" y1="0" x2="300" y2="0" stroke={c.line} vectorEffect="non-scaling-stroke" />
        <Line x1="0" y1="110" x2="300" y2="110" stroke={c.line2} vectorEffect="non-scaling-stroke" />
        <Polygon points={area} fill={c.accentSoft} />
        <Polyline points={pts} fill="none" stroke={c.accent} strokeWidth={2.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </Svg>
    </View>
  );
}

/** Horizontal bar used in the muscle-group breakdowns. */
export function Bar({ pct }: { pct: number }) {
  const c = useColors();
  return (
    <View style={{ height: 10, borderRadius: 3, backgroundColor: c.surface2, flex: 1 }}>
      <View style={{ height: '100%', width: `${pct}%`, backgroundColor: c.accent, borderRadius: 3 }} />
    </View>
  );
}

/** The "FT" app mark. */
export function Mark({ size, radius, font }: { size: number; radius: number; font: number }) {
  const c = useColors();
  return (
    <View style={{ width: size, height: size, borderRadius: radius, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
      <Txt size={font} w={800} wd={125} ls={-0.04} color={c.onAccent}>
        FT
      </Txt>
    </View>
  );
}

export function StatCell({ value, label, size = 26, wd = 110, style }: { value: ReactNode; label: string; size?: number; wd?: number; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  // Long values (e.g. "1,793") shrink so they stay inside narrow 4-up columns on every platform.
  const len = String(value).length;
  const fs = len > 4 ? Math.round(size * Math.min(1, 4.3 / len)) : size;
  return (
    <View style={[{ flex: 1, minWidth: 0, gap: 2 }, style]}>
      <Txt size={fs} lh={(size * 1.2) / fs} w={650} wd={wd} tab numberOfLines={1}>
        {value}
      </Txt>
      <Txt size={12} color={c.muted}>
        {label}
      </Txt>
    </View>
  );
}
