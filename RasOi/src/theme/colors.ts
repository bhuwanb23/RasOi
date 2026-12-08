/**
 * RasOi "Kitchen Ledger" palette (7 Dec 2026).
 * Deep herb green panels + warm paper + turmeric action. Material 3 roles are derived from
 * these values in theme.ts. Urgency and outcome colors are semantic and must keep their
 * documented contrast: Tossed is grey, never red.
 */
export const palette = {
  // Brand roles — forest / paper / turmeric
  primary: '#103B22',
  primaryLight: '#1C4A31',
  primaryDark: '#0A2A18',
  primaryContainer: '#D8EAD9',
  onPrimary: '#FFFFFF',
  onPrimaryContainer: '#123A22',
  secondary: '#E39B18',
  secondaryContainer: '#FFF1D6',
  onSecondary: '#17231B',
  // Named materials (used by the ledger composition)
  forest: '#103B22',
  forestSoft: '#1C4A31',
  turmeric: '#E39B18',
  ink: '#17231B',
  paper: '#F6F3EA',
  chalk: '#FFFFFF',
  muted: '#5E6B61',
  rule: '#D8D6CB',
  // Semantic urgency system
  urgencySafe: '#2E7D32',
  urgencyWarning: '#B26A00',
  urgencyCritical: '#C44436',
  urgencyFrozen: '#2D6FA3',
  // Outcome colors (tossed is deliberately NOT red)
  outcomeUsed: '#2E7D32',
  outcomeFrozen: '#2D6FA3',
  outcomeStillHave: '#B26A00',
  outcomeTossed: '#9E9E9E',
  // Surface roles
  background: '#F6F3EA',
  surface: '#FFFFFF',
  surfaceVariant: '#EDEBE1',
  outline: '#D8D6CB',
  onBackground: '#17231B',
  onSurface: '#17231B',
  onSurfaceVariant: '#5E6B61',
  // Derived chip/badge backgrounds (documented derivations, AA-reviewed with dark text)
  urgencySafeBg: '#E3F1E4',
  urgencyWarningBg: '#FFF0D8',
  urgencyCriticalBg: '#FBE6E3',
  urgencyFrozenBg: '#E3F0FA',
  onUrgencyFill: '#17231B',
} as const;
export type AppColors = typeof palette;
