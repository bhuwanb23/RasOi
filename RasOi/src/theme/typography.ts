/** A.5 spec — Android Roboto / iOS SF Pro (system fonts). Tabular numerals for ₹/dates. */
export const typography = {
  displayLarge: { fontSize: 32, fontWeight: '700' as const },
  headlineMedium: { fontSize: 24, fontWeight: '600' as const },
  headlineSmall: { fontSize: 20, fontWeight: '600' as const }, // screen subtitles (extension of spec)
  titleLarge: { fontSize: 20, fontWeight: '600' as const },
  titleMedium: { fontSize: 16, fontWeight: '500' as const },
  bodyLarge: { fontSize: 16, fontWeight: '400' as const },
  bodyMedium: { fontSize: 14, fontWeight: '400' as const },
  labelLarge: { fontSize: 14, fontWeight: '500' as const },
  labelSmall: { fontSize: 11, fontWeight: '500' as const, letterSpacing: 0.4 },
} as const;
