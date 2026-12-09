import { useRef } from 'react';
import { KeyboardAvoidingView, Platform, View, type ScrollViewInstance, type TextInputInstance } from 'react-native';
import { fShort, relDay, todayKey } from '@/lib/dates';
import { disp, nf, setStr } from '@/lib/format';
import { prevPerf, sumW, usageCounts } from '@/lib/stats';
import { store, useStore } from '@/state/store';
import { Btn } from '@/ui/Btn';
import { Icon } from '@/ui/Icon';
import { BareInput, Input } from '@/ui/Input';
import { Screen } from '@/ui/parts';
import { Label, Txt } from '@/ui/Txt';
import { useColors } from '@/ui/theme';

export default function Log() {
  const c = useColors();
  const s = useStore();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const searchRef = useRef<TextInputInstance>(null);
  const W = s.workouts,
    u = s.settings.unit,
    ex = store.exById;
  const TODAY = todayKey();
  const date = s.logDate;
  const draft = store.getDraft(s, date);
  const dirty = !!s.drafts[date];
  const ed = s.editor;
  const savedW = W[date];
  const n = draft.exercises.length;
  const logStatus = savedW
    ? (savedW.status === 'completed' ? 'Completed' : 'In progress') + ' · ' + n + ' exercise' + (n === 1 ? '' : 's')
    : n
      ? 'Not saved yet'
      : 'No workout yet';
  const rel = relDay(date, TODAY);

  // Search
  const uses = usageCounts(W);
  const q = s.query.trim().toLowerCase();
  const results = q
    ? store
        .exercises()
        .filter((e) => !e.archived && e.name.toLowerCase().includes(q))
        .sort((a, b) => (uses[b.id] || 0) - (uses[a.id] || 0) || a.name.localeCompare(b.name))
        .slice(0, 6)
        .map((e) => {
          const i = e.name.toLowerCase().indexOf(q);
          const p = prevPerf(W, e.id, date);
          return { id: e.id, pre: e.name.slice(0, i), mid: e.name.slice(i, i + q.length), post: e.name.slice(i + q.length), cat: e.cat, hint: p ? 'Last: ' + p.sets.map((x) => setStr(x, u)).join(', ') : 'Not logged yet' };
        })
    : [];
  const inDraft = new Set(draft.exercises.map((e) => e.exId));
  const freq = Object.keys(uses)
    .filter((id) => !inDraft.has(id) && !ex(id).archived)
    .sort((a, b) => uses[b] - uses[a])
    .slice(0, 6);

  const iconBtn = { width: 44, height: 44, borderRadius: 12, alignItems: 'center' as const, justifyContent: 'center' as const };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'web' ? undefined : 'padding'} style={{ flex: 1, backgroundColor: c.bg }}>
      <Screen ref={scrollRef} keepScroll contentContainerStyle={{ flexGrow: 1 }}>
        {/* Date switcher */}
        <View style={{ paddingTop: 6, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Btn onPress={store.prevDay} accessibilityLabel="Previous day" style={iconBtn} pressed={{ backgroundColor: c.surface }}>
            <Icon name="chevronLeft" size={22} />
          </Btn>
          <Btn onPress={store.openCal} accessibilityLabel={'Choose date, ' + fShort(date)} style={{ flex: 1, height: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 1 }} pressed={{ backgroundColor: c.surface }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Txt size={19} w={700} wd={112}>
                {fShort(date)}
              </Txt>
              <Icon name="chevronDown" size={14} color={c.muted} stroke={2.4} />
            </View>
            <Txt size={12} w={600} color={c.accentText}>
              {rel}
            </Txt>
          </Btn>
          <Btn onPress={store.nextDay} accessibilityLabel="Next day" style={iconBtn} pressed={{ backgroundColor: c.surface }}>
            <Icon name="chevronRight" size={22} />
          </Btn>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingTop: 2, paddingBottom: 10, minHeight: 38 }}>
          <Txt size={12} color={c.muted}>
            {logStatus}
          </Txt>
          {dirty && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.accent }} />
              <Txt size={12}>Unsaved changes</Txt>
            </View>
          )}
          {date !== TODAY && (
            <Btn onPress={() => store.openLog(TODAY)} style={{ borderWidth: 1, borderColor: c.line2, borderRadius: 99, height: 26, paddingHorizontal: 10, justifyContent: 'center' }}>
              <Txt size={12} w={600}>
                Go to today
              </Txt>
            </Btn>
          )}
        </View>

        <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 12, flex: 1 }}>
          {s.saveError && (
            <View accessibilityRole="alert" style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 12, paddingLeft: 14, paddingRight: 12, borderRadius: 14, backgroundColor: c.dangerSoft }}>
              <Icon name="alert" size={18} color={c.danger} />
              <Txt size={13} lh={1.4} color={c.danger} style={{ flex: 1 }}>
                Couldn’t save. Your entries are kept on this device.
              </Txt>
              <Btn onPress={store.retrySave} style={{ height: 34, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: c.danger, justifyContent: 'center' }}>
                <Txt size={13} w={700} color={c.danger}>
                  Retry
                </Txt>
              </Btn>
            </View>
          )}

          {!ed && (
            <View style={{ gap: 8 }}>
              <View style={{ height: 52, borderRadius: 14, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line2, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 }}>
                <Icon name="search" size={18} color={c.muted} />
                <BareInput ref={searchRef} value={s.query} onChangeText={store.setQuery} placeholder="Add exercise — type to search" returnKeyType="search" autoCorrect={false} />
                {!!q && (
                  <Btn onPress={() => store.setQuery('')} accessibilityLabel="Clear" style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="x" size={16} color={c.muted} />
                  </Btn>
                )}
              </View>
              {!!q && (
                <View style={{ borderRadius: 14, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, overflow: 'hidden', boxShadow: '0 12px 30px rgba(0,0,0,0.18)' }}>
                  {results.map((r) => (
                    <Btn key={r.id} onPress={() => store.selectEx(r.id)} style={{ minHeight: 52, borderBottomWidth: 1, borderBottomColor: c.line, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 14 }} pressed={{ backgroundColor: c.surface2 }}>
                      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                        <Txt size={15} color={c.muted}>
                          {r.pre}
                          <Txt size={15} w={700}>
                            {r.mid}
                          </Txt>
                          {r.post}
                        </Txt>
                        <Txt size={12} tab color={c.faint} numberOfLines={1}>
                          {r.hint}
                        </Txt>
                      </View>
                      <CatTag cat={r.cat} />
                    </Btn>
                  ))}
                  {!results.length && (
                    <Txt size={13} color={c.muted} style={{ padding: 14 }}>
                      No matching exercise.
                    </Txt>
                  )}
                  <Btn onPress={() => store.openCustom(true, s.query.trim())} style={{ height: 50, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 }} pressed={{ backgroundColor: c.surface2 }}>
                    <Icon name="plus" size={18} color={c.accentText} />
                    <Txt size={14} w={650} color={c.accentText} numberOfLines={1} style={{ flex: 1 }}>
                      {'Add “' + s.query.trim() + '” as custom exercise'}
                    </Txt>
                  </Btn>
                </View>
              )}
              {!q && freq.length > 0 && (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 2 }}>
                  {freq.map((id) => (
                    <Btn key={id} onPress={() => store.selectEx(id)} style={{ height: 36, paddingHorizontal: 12, borderRadius: 99, borderWidth: 1, borderColor: c.line2, justifyContent: 'center' }} pressed={{ backgroundColor: c.surface }}>
                      <Txt size={13} w={550}>
                        {ex(id).name}
                      </Txt>
                    </Btn>
                  ))}
                </View>
              )}
            </View>
          )}

          {ed && <EditorCard />}

          {n > 0 && (
            <View style={{ gap: 10, paddingTop: 4 }}>
              <Label style={{ paddingHorizontal: 4 }}>{'This workout · ' + n + ' exercise' + (n === 1 ? '' : 's')}</Label>
              {draft.exercises.map((e, i) => {
                const m = sumW({ exercises: [e] });
                const x = ex(e.exId);
                const ctl = { height: 44, paddingHorizontal: 10, borderRadius: 10, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 6 };
                return (
                  <View key={i + e.exId} style={{ borderRadius: 18, backgroundColor: c.surface, borderWidth: 1, borderColor: ed && ed.idx === i ? c.accent : c.line, paddingTop: 14, paddingRight: 10, paddingBottom: 6, paddingLeft: 16, gap: 10 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingRight: 6 }}>
                      <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                        <Txt size={17} w={700} wd={108}>
                          {x.name}
                        </Txt>
                        <Txt size={12} color={c.muted}>
                          {m.sets + ' sets · ' + m.reps + ' reps' + (m.vol ? ' · ' + nf(disp(m.vol, u)) + ' ' + u : '')}
                        </Txt>
                      </View>
                      <CatTag cat={x.cat} />
                    </View>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingRight: 6 }}>
                      {e.sets.map((y, j) => (
                        <View key={j} style={{ paddingVertical: 4, paddingHorizontal: 8, borderRadius: 7, borderWidth: 1, borderColor: c.line }}>
                          <Txt size={13} w={600} tab>
                            {setStr(y, u)}
                          </Txt>
                        </View>
                      ))}
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: c.line, marginLeft: -6 }}>
                      <Btn onPress={() => store.editEx(i)} style={ctl} pressed={{ backgroundColor: c.surface2 }}>
                        <Icon name="pencil" size={15} />
                        <Txt size={13} w={600}>
                          Edit
                        </Txt>
                      </Btn>
                      <Btn onPress={() => store.delEx(i)} style={ctl} pressed={{ backgroundColor: c.surface2 }}>
                        <Icon name="trash" size={15} color={c.muted} />
                        <Txt size={13} w={600} color={c.muted}>
                          Delete
                        </Txt>
                      </Btn>
                      <View style={{ flex: 1 }} />
                      <Btn onPress={() => store.moveEx(i, -1)} disabled={i === 0} accessibilityLabel="Move up" style={{ ...ctl, width: 44, paddingHorizontal: 0, justifyContent: 'center' }}>
                        <Icon name="chevronUp" size={18} color={c.muted} />
                      </Btn>
                      <Btn onPress={() => store.moveEx(i, 1)} disabled={i === n - 1} accessibilityLabel="Move down" style={{ ...ctl, width: 44, paddingHorizontal: 0, justifyContent: 'center' }}>
                        <Icon name="chevronDown" size={18} color={c.muted} />
                      </Btn>
                    </View>
                  </View>
                );
              })}
              {!ed && (
                <Btn
                  onPress={() => {
                    scrollRef.current?.scrollTo({ y: 0, animated: true });
                    searchRef.current?.focus();
                  }}
                  style={{ height: 48, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed', borderColor: c.line2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                >
                  <Icon name="plus" size={16} color={c.muted} />
                  <Txt size={14} w={600} color={c.muted}>
                    Add another exercise
                  </Txt>
                </Btn>
              )}
            </View>
          )}

          {!n && !ed && !q && (
            <View style={{ paddingVertical: 36, paddingHorizontal: 20, alignItems: 'center', gap: 8 }}>
              <View style={{ width: 52, height: 52, borderRadius: 16, borderWidth: 1, borderColor: c.line2, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="calendar" size={24} color={c.muted} stroke={1.8} />
              </View>
              <Txt size={16} w={650} style={{ marginTop: 6 }} align="center">
                {'No exercises for ' + (rel === 'Today' ? 'today' : fShort(date)) + ' yet'}
              </Txt>
              <Txt size={14} lh={1.5} color={c.muted} align="center" style={{ maxWidth: 250 }}>
                Search above or tap a frequent exercise to start.
              </Txt>
            </View>
          )}
        </View>
      </Screen>

      {/* Sticky save bar */}
      <View style={{ paddingTop: 12, paddingHorizontal: 16, paddingBottom: 14, backgroundColor: c.bg, borderTopWidth: 1, borderTopColor: c.line, flexDirection: 'row', gap: 10 }}>
        <Btn onPress={() => store.saveWorkout(false)} disabled={s.saving} style={{ flex: 1, height: 50, borderRadius: 14, borderWidth: 1, borderColor: c.line2, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }} pressed={{ backgroundColor: c.surface2 }}>
          <Txt size={15} w={700}>
            {s.saving ? 'Saving…' : 'Save'}
          </Txt>
        </Btn>
        <Btn onPress={() => store.saveWorkout(true)} disabled={s.saving} style={{ flex: 1.25, height: 50, borderRadius: 14, backgroundColor: c.accent, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }} pressed={{ opacity: 0.9 }}>
          <Icon name="check" size={18} color={c.onAccent} stroke={2.4} />
          <Txt size={15} w={700} color={c.onAccent}>
            {draft.status === 'completed' ? 'Save & close' : 'Mark complete'}
          </Txt>
        </Btn>
      </View>
    </KeyboardAvoidingView>
  );
}

function CatTag({ cat }: { cat: string }) {
  const c = useColors();
  return (
    <View style={{ paddingVertical: 3, paddingHorizontal: 8, borderRadius: 6, backgroundColor: c.surface2 }}>
      <Txt size={12} w={600} color={c.muted}>
        {cat}
      </Txt>
    </View>
  );
}

function EditorCard() {
  const c = useColors();
  const s = useStore();
  const ed = s.editor!;
  const u = s.settings.unit;
  const x = store.exById(ed.exId);
  const p = prevPerf(s.workouts, ed.exId, s.logDate);
  const grid = { flexDirection: 'row' as const, gap: 8, alignItems: 'center' as const };
  const cell = { height: 48, flex: 1, flexBasis: 0, minWidth: 0, width: '100%' as const, borderRadius: 12, textAlign: 'center' as const, fontSize: 18 };
  const outline = { height: 44, borderRadius: 12, borderWidth: 1, borderColor: c.line2, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 6 };
  return (
    <View style={{ borderRadius: 20, backgroundColor: c.surface, borderWidth: 1.5, borderColor: c.accent, padding: 16, gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
        <View style={{ flex: 1, gap: 3 }}>
          <Label color={c.accentText}>{ed.idx == null ? 'Adding' : 'Editing'}</Label>
          <Txt size={21} w={700} wd={110} ls={-0.01}>
            {x.name}
          </Txt>
          <Txt size={13} color={c.muted}>
            {x.cat + (x.sec.length ? ' · also ' + x.sec.join(', ') : '')}
          </Txt>
        </View>
        <Btn onPress={store.closeEditor} accessibilityLabel="Close" style={{ width: 44, height: 44, marginTop: -8, marginRight: -8, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }} pressed={{ backgroundColor: c.surface2 }}>
          <Icon name="x" size={20} color={c.muted} />
        </Btn>
      </View>

      {p ? (
        <View style={{ borderRadius: 14, backgroundColor: c.surface2, paddingVertical: 12, paddingHorizontal: 14, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Txt size={12} w={600} ls={0.06} upper color={c.muted}>
              Last time
            </Txt>
            <Txt size={12} color={c.muted}>
              {fShort(p.date)}
            </Txt>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {p.sets.map((y, i) => (
              <View key={i} style={{ paddingVertical: 5, paddingHorizontal: 9, borderRadius: 8, backgroundColor: c.surface, flexDirection: 'row' }}>
                <Txt size={14} w={500} tab color={c.faint} style={{ marginRight: 6 }}>
                  {i + 1}
                </Txt>
                <Txt size={14} w={600} tab>
                  {setStr(y, u)}
                </Txt>
              </View>
            ))}
          </View>
          <Btn onPress={() => store.usePrev(false)} style={{ height: 44, borderRadius: 12, borderWidth: 1, borderColor: c.accent, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }} pressed={{ backgroundColor: c.accentSoft }}>
            <Icon name="copy" size={16} color={c.accentText} />
            <Txt size={14} w={700} color={c.accentText}>
              Use previous sets
            </Txt>
          </Btn>
        </View>
      ) : (
        <View style={{ borderRadius: 14, borderWidth: 1, borderStyle: 'dashed', borderColor: c.line2, paddingVertical: 12, paddingHorizontal: 14 }}>
          <Txt size={13} color={c.muted}>
            No performance history for this exercise. Enter your first sets below.
          </Txt>
        </View>
      )}

      <View style={{ gap: 8 }}>
        <View style={[grid, { paddingHorizontal: 2 }]}>
          <Txt size={11} w={600} ls={0.06} upper color={c.faint} style={{ width: 32 }}>
            Set
          </Txt>
          <Txt size={11} w={600} ls={0.06} upper color={c.faint} align="center" style={{ flex: 1 }}>
            {'Weight ' + u}
          </Txt>
          <Txt size={11} w={600} ls={0.06} upper color={c.faint} align="center" style={{ flex: 1 }}>
            Reps
          </Txt>
          <View style={{ width: 44 }} />
        </View>
        {ed.sets.map((row, i) => (
          <View key={i} style={grid}>
            <Txt size={15} w={700} tab color={c.muted} align="center" style={{ width: 32 }}>
              {i + 1}
            </Txt>
            <Input value={row.w} onChangeText={(v) => store.setRow(i, 'w', v)} keyboardType="decimal-pad" placeholder="BW" accessibilityLabel={'Set ' + (i + 1) + ' weight'} weight={650} focusRing inputStyle={cell} />
            <Input value={row.r} onChangeText={(v) => store.setRow(i, 'r', v)} keyboardType="number-pad" placeholder="0" accessibilityLabel={'Set ' + (i + 1) + ' reps'} weight={650} focusRing inputStyle={cell} />
            <Btn onPress={() => store.delSet(i)} accessibilityLabel="Remove set" style={{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }} pressed={{ backgroundColor: c.surface2 }}>
              <Icon name="x" size={18} color={c.faint} />
            </Btn>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Btn onPress={store.addSet} style={[outline, { flex: 1 }]} pressed={{ backgroundColor: c.surface2 }}>
          <Icon name="plus" size={16} />
          <Txt size={14} w={600}>
            Add set
          </Txt>
        </Btn>
        <Btn onPress={store.dupSet} disabled={!ed.sets.length} style={[outline, { flex: 1 }]} pressed={{ backgroundColor: c.surface2 }}>
          <Icon name="copy" size={16} />
          <Txt size={14} w={600}>
            Duplicate last
          </Txt>
        </Btn>
      </View>
      <Btn onPress={store.saveEx} style={{ height: 50, borderRadius: 14, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }} pressed={{ opacity: 0.9 }}>
        <Txt size={15} w={700} color={c.onAccent}>
          Save exercise
        </Txt>
      </Btn>
    </View>
  );
}
