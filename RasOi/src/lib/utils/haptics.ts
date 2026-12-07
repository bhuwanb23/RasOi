/**
 * E.3 — haptics CONFIRM state changes. Never decorative, never on passive events
 * (navigation / scroll / typing / filter toggles / tab switches / skeletons).
 * Fire-and-forget and failure-proof: devices without a haptic motor, or users with
 * system haptics disabled, get a silent no-op — never a crash, never an unhandled rejection.
 * VIBRATE is auto-granted on Android; no runtime permission flow exists or is needed.
 */
import * as Haptics from 'expo-haptics';

const run = (fn: () => Promise<unknown>): void => {
  try {
    fn().catch(() => { /* no motor / disabled — fine */ });
  } catch {
    /* synchronous throw from the bridge — fine */
  }
};

export const haptics = {
  /** Medium impact — capture button (photo taken), UNDO. */
  medium(): void { run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)); },
  /** Light impact — neutral confirmations: add, swipe threshold, frozen / still have / tossed, sheet add. */
  light(): void { run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)); },
  /** Success notification — ONLY for a completed 'used' outcome. Never for tossed. No guilt in haptics. */
  success(): void { run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)); },
};
