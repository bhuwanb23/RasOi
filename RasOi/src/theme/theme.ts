import { MD3LightTheme, type MD3Theme } from 'react-native-paper';
import { palette } from './colors';
import { typography } from './typography';
import { spacing, radius } from './spacing';

/** MD3 theme bound to the A.5 palette. Wrap the app in <PaperProvider theme={rasOiTheme}>. */
export const rasOiTheme: MD3Theme = {
  ...MD3LightTheme,
  roundness: 12,
  colors: {
    ...MD3LightTheme.colors,
    primary: palette.primary,
    primaryContainer: palette.primaryContainer,
    onPrimary: palette.onPrimary,
    onPrimaryContainer: palette.onPrimaryContainer,
    secondary: palette.secondary,
    secondaryContainer: palette.secondaryContainer,
    onSecondary: palette.onSecondary,
    background: palette.background,
    surface: palette.surface,
    surfaceVariant: palette.surfaceVariant,
    onSurface: palette.onSurface,
    onSurfaceVariant: palette.onSurfaceVariant,
    onBackground: palette.onBackground,
    outline: palette.outline,
    error: palette.urgencyCritical,
  },
};
/** Back-compat alias (screens import `theme`). */
export const theme = rasOiTheme;
export { palette, typography, spacing, radius };
