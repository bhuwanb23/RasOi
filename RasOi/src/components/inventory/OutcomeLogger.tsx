/**
 * B.9 — "What happened to <item>?" bottom sheet. 2×2 grid, zero guilt copy.
 * Tossed is ALWAYS neutral grey — never red, no sad face, no follow-up question.
 * "Still have" snoozes the reminder +2 days and is persisted as a zero-impact outcome.
 * "No worries either way." is load-bearing copy — do not soften or cute it up.
 * Persistence IS live since Phase C: the B.5 screen calls inventoryStore.logOutcome /
 * undoOutcome (idempotent, execution-verified). This component stays presentation-only.
 */
import { View, Animated, Pressable } from 'react-native';
import { Text, Portal, Modal, Snackbar } from 'react-native-paper';
import { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { haptics } from '../../lib/utils/haptics';
import { spacing, radius } from '../../theme';
import type { OutcomeKind } from '../../types/inventory';
import { formatRupees } from '../../lib/utils/formatters';

export interface OutcomeLoggerProps {
  visible: boolean;
  itemName: string;                     // "your Coriander?"
  /** "~₹N (est.)" is appended to the snackbar only for 'used', and only when provided. */
  estValueInr?: number | null;
  onDismiss: () => void;
  onOutcome: (kind: OutcomeKind) => void;  // 'used' | 'frozen' | 'tossed'
  onStillHave: () => void;
  /** Undo an outcome within the 5 s window (reverses the DB write in Phase C). */
  onUndo?: () => void;
}

const CELLS: Array<{ key: string; emoji: string; label: string; bg: string; fg: string; action: 'used' | 'frozen' | 'tossed' | 'still' }> = [
  { key: 'used',   emoji: '✅', label: 'Used it',   bg: '#E8F5E9', fg: '#2E7D32', action: 'used' },
  { key: 'frozen', emoji: '🧊', label: 'Froze it',  bg: '#E3F2FD', fg: '#1565C0', action: 'frozen' },
  { key: 'still',  emoji: '📦', label: 'Still have', bg: '#FFF8E1', fg: '#F57F17', action: 'still' },
  { key: 'tossed', emoji: '🗑️', label: 'Tossed',    bg: '#F5F5F5', fg: '#616161', action: 'tossed' },
];

const VERB: Record<'used' | 'frozen' | 'tossed', string> = { used: 'used', frozen: 'frozen', tossed: 'tossed' };

export function OutcomeLogger({ visible, itemName, estValueInr, onDismiss, onOutcome, onStillHave, onUndo }: OutcomeLoggerProps) {
  const [lastOutcome, setLastOutcome] = useState<'used' | 'frozen' | 'tossed' | null>(null);
  const reducedMotion = useReducedMotion();
  // E.2 — ✅ scale-up on the confirmation snackbar (spring, native driver). Reduced motion → static.
  // Stable animation object via useMemo — no ref read during render (React Compiler rule).
  const celebrate = useMemo(() => new Animated.Value(1), []);
  useEffect(() => {
    if (lastOutcome !== 'used' || reducedMotion) { celebrate.setValue(1); return; }
    celebrate.setValue(0.5);
    Animated.spring(celebrate, { toValue: 1, friction: 4, tension: 200, useNativeDriver: true }).start();
  }, [lastOutcome, reducedMotion, celebrate]);

  // Reset the transient snackbar whenever the sheet is re-opened (controlled-form reset on open, not a derived render value).
  // eslint-disable-next-line react-hooks/set-state-in-effect -- reset per-sheet local state on open; the effect is the only correct trigger.
  useEffect(() => { if (visible) setLastOutcome(null); }, [visible]);

  const press = (cell: (typeof CELLS)[number]) => {
    if (cell.action === 'still') {
      onStillHave();
      onDismiss();
      return;
    }
    onOutcome(cell.action);
    setLastOutcome(cell.action);
    onDismiss();
  };
  const cell = (c: (typeof CELLS)[number]) => (
    <Pressable
      key={c.key}
      accessibilityRole="button"
      accessibilityLabel={c.label}
      onPress={() => press(c)}
      style={({ pressed }) => ({
        backgroundColor: c.bg, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center',
        paddingVertical: spacing.lg, flex: 1, opacity: pressed ? 0.85 : 1,
      })}
    >
      <Text style={{ fontSize: 36 }}>{c.emoji}</Text>
      <Text variant="titleMedium" style={{ color: c.fg }}>{c.label}</Text>
    </Pressable>
  );

  const snackText = lastOutcome === null
    ? ''
    : `${itemName} → ${VERB[lastOutcome]} ✓${lastOutcome === 'used' && estValueInr != null ? ` · ~₹${formatRupees(estValueInr)} (est.)` : ''}`;

  return (
    <Portal>
      <Modal visible={visible} onDismiss={onDismiss} contentContainerStyle={{ margin: spacing.md, backgroundColor: '#FAFAF5', borderRadius: radius.lg, padding: spacing.lg }}>
        <Text variant="titleMedium" style={{ color: '#1A1A1A' }}>What happened to{'\n'}your {itemName}?</Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>{CELLS.slice(0, 2).map(cell)}</View>
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>{CELLS.slice(2, 4).map(cell)}</View>
        <Text variant="bodySmall" style={{ color: '#6B6B60', textAlign: 'center', marginTop: spacing.md }}>
          No worries either way. This just helps track your kitchen.
        </Text>
      </Modal>
      <Snackbar visible={lastOutcome !== null} onDismiss={() => setLastOutcome(null)} duration={5000} action={{ label: 'UNDO', onPress: () => { haptics.medium(); setLastOutcome(null); onUndo?.(); } }}>
        {lastOutcome === 'used' ? <Animated.Text style={{ transform: [{ scale: celebrate }] }}>✅ </Animated.Text> : null}{snackText}
      </Snackbar>
    </Portal>
  );
}
