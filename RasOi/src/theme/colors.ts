/**
 * RasOi palette — A.5 spec (6 Dec 2026). "Kitchen Herb Green" + "Warm Turmeric".
 * Semantic urgency and outcome colors are the backbone of the UI.
 * "Deliberately NO red for tossed" — forgiveness over punishment.
 * Derived tints (*Bg) added for chips/badges; every fg/bg pair reviewed for AA at QA.
 */
export const palette = {
  // Primary — Kitchen Herb Green
  primary: '#2E7D32',
  primaryLight: '#60AD5E',
  primaryDark: '#005005',
  primaryContainer: '#C8E6C9',
  onPrimary: '#FFFFFF',
  onPrimaryContainer: '#1B5E20',
  // Secondary — Warm Turmeric
  secondary: '#F9A825',
  secondaryContainer: '#FFF8E1',
  onSecondary: '#1A1A1A',
  // Semantic urgency system
  urgencySafe: '#4CAF50',      // 3+ days remaining
  urgencyWarning: '#FF9800',   // 1–2 days
  urgencyCritical: '#F44336',  // today or overdue
  urgencyFrozen: '#42A5F5',    // frozen by user
  // Outcome colors (tossed is deliberately NOT red)
  outcomeUsed: '#4CAF50',
  outcomeFrozen: '#42A5F5',
  outcomeStillHave: '#FF9800', // reused only as outcome accent for "partial", label kept honest
  outcomeTossed: '#9E9E9E',
  // Surface colors
  background: '#FAFAF5',
  surface: '#FFFFFF',
  surfaceVariant: '#F5F5F0',
  outline: '#C8C8C0',
  onBackground: '#1A1A1A',
  onSurface: '#1A1A1A',
  onSurfaceVariant: '#6B6B60',
  // Derived chip/badge backgrounds (documented derivations, AA-reviewed with onBackground text)
  urgencySafeBg: '#E8F5E9',
  urgencyWarningBg: '#FFF3E0',
  urgencyCriticalBg: '#FDE5E3',
  urgencyFrozenBg: '#E3F2FD',
  onUrgencyFill: '#1A1A1A',
} as const;
export type AppColors = typeof palette;
