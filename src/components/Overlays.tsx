import { useEffect, useState } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LIBCATS } from '@/lib/catalog';
import { dowHeaders, monthGrid, monthLabel, shiftMonth, todayKey } from '@/lib/dates';
import { store, useStore } from '@/state/store';
import { Btn } from '@/ui/Btn';
import { Icon } from '@/ui/Icon';
import { CalendarGrid, DowHeader, Pill } from '@/ui/parts';
import { Input } from '@/ui/Input';
import { Txt } from '@/ui/Txt';
import { useColors } from '@/ui/theme';

const fill = { position: 'absolute' as const, top: 0, left: 0, right: 0, bottom: 0 };

export function Overlays() {
  const s = useStore();
  return (
    <>
      {s.toast && <Toast msg={s.toast} />}
      {s.sheet && <Sheet kind={s.sheet} />}
      {s.confirm && <ConfirmDialog />}
    </>
  );
}

function Toast({ msg }: { msg: string }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 92 + insets.bottom, alignItems: 'center', zIndex: 20 }}>
      <View accessibilityLiveRegion="polite" style={{ backgroundColor: c.text, paddingVertical: 12, paddingHorizontal: 18, borderRadius: 12, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 15, shadowOffset: { width: 0, height: 10 }, elevation: 8 }}>
        <Txt size={14} w={600} color={c.bg}>
          {msg}
        </Txt>
      </View>
    </View>
  );
}

function Sheet({ kind }: { kind: 'cal' | 'custom' }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 220, easing: Easing.out(Easing.ease), useNativeDriver: true }).start();
  }, [v]);
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'web' ? undefined : 'padding'} style={[fill, { zIndex: 10, justifyContent: 'flex-end' }]}>
      <Pressable accessibilityLabel="Close" onPress={store.closeSheet} style={[fill, { backgroundColor: c.scrim }]} />
      <Animated.View
        style={{
          backgroundColor: c.surface,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          paddingTop: 10,
          paddingHorizontal: 18,
          paddingBottom: 30 + insets.bottom,
          gap: 14,
          opacity: v,
          transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
        }}
      >
        <View style={{ width: 36, height: 4, borderRadius: 4, backgroundColor: c.line2, alignSelf: 'center' }} />
        {kind === 'cal' ? <CalendarSheet /> : <CustomSheet />}
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

function CalendarSheet() {
  const c = useColors();
  const s = useStore();
  const today = todayKey();
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Btn onPress={() => store.shiftCalMonth(shiftMonth(s.calMonth, -1))} accessibilityLabel="Previous month" style={{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="chevronLeft" />
        </Btn>
        <Txt size={16} w={700}>
          {monthLabel(s.calMonth)}
        </Txt>
        <Btn onPress={() => store.shiftCalMonth(shiftMonth(s.calMonth, 1))} accessibilityLabel="Next month" style={{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="chevronRight" />
        </Btn>
      </View>
      <DowHeader labels={dowHeaders(s.settings.weekStart)} />
      <CalendarGrid cells={monthGrid(s.calMonth, s.settings.weekStart)} selected={s.logDate} today={today} hasWorkout={(k) => !!s.workouts[k]} onPick={(k) => store.openLog(k)} />
      <Btn onPress={() => store.openLog(today)} style={{ height: 48, borderRadius: 14, borderWidth: 1, borderColor: c.line2, alignItems: 'center', justifyContent: 'center' }}>
        <Txt size={15} w={650}>
          Jump to today
        </Txt>
      </Btn>
    </>
  );
}

function CustomSheet() {
  const c = useColors();
  const f = useStore((s) => s.customForm);
  const invalid = !f.name.trim();
  return (
    <>
      <Txt size={20} w={700} wd={112}>
        {f.editId ? 'Edit exercise' : 'New custom exercise'}
      </Txt>
      <View style={{ gap: 6 }}>
        <Txt size={12} w={600} color={c.muted}>
          Name
        </Txt>
        <Input value={f.name} onChangeText={(name) => store.setCustomForm({ name })} placeholder="e.g. Landmine Press" autoFocus={!f.editId} inputStyle={{ height: 50, borderRadius: 12, paddingHorizontal: 14, fontSize: 16 }} />
      </View>
      <View style={{ gap: 8 }}>
        <Txt size={12} w={600} color={c.muted}>
          Primary muscle group
        </Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {LIBCATS.slice(1).map((cat) => (
            <Pill key={cat} label={cat} active={f.cat === cat} height={36} onPress={() => store.setCustomForm({ cat })} />
          ))}
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
        {f.editId && (
          <Btn onPress={store.archiveCustom} style={{ height: 50, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1, borderColor: c.line2, justifyContent: 'center' }}>
            <Txt size={15} w={650} color={c.danger}>
              Archive
            </Txt>
          </Btn>
        )}
        <Btn onPress={store.saveCustom} disabled={invalid} style={{ flex: 1, height: 50, borderRadius: 14, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
          <Txt size={15} w={700} color={c.onAccent}>
            {f.editId ? 'Save changes' : f.fromLog ? 'Add & log it' : 'Add exercise'}
          </Txt>
        </Btn>
      </View>
    </>
  );
}

function ConfirmDialog() {
  const c = useColors();
  const conf = useStore((s) => s.confirm)!;
  return (
    <View style={[fill, { zIndex: 12, alignItems: 'center', justifyContent: 'center', padding: 28 }]}>
      <Pressable accessibilityLabel="Cancel" onPress={store.cancelConfirm} style={[fill, { backgroundColor: c.scrim }]} />
      <View accessibilityRole="alert" style={{ width: '100%', backgroundColor: c.surface, borderRadius: 24, paddingTop: 22, paddingHorizontal: 20, paddingBottom: 16, gap: 10 }}>
        <Txt size={19} w={700}>
          {conf.title}
        </Txt>
        <Txt size={14} lh={1.5} color={c.muted}>
          {conf.body}
        </Txt>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 6, marginTop: 8 }}>
          <Btn onPress={store.cancelConfirm} style={{ height: 44, paddingHorizontal: 16, borderRadius: 12, justifyContent: 'center' }} pressed={{ backgroundColor: c.surface2 }}>
            <Txt size={14} w={650}>
              Cancel
            </Txt>
          </Btn>
          <Btn onPress={store.confirmOk} style={{ height: 44, paddingHorizontal: 16, borderRadius: 12, justifyContent: 'center' }} pressed={{ backgroundColor: c.surface2 }}>
            <Txt size={14} w={700} color={conf.danger ? c.danger : c.accentText}>
              {conf.ok}
            </Txt>
          </Btn>
        </View>
      </View>
    </View>
  );
}
