import type { ConfigContext, ExpoConfig } from 'expo/config';
/**
 * Expo evaluates this with app.json as the base `config`.
 * Honest limitations, stated: any key shipped in the app is extractable from the bundle.
 * Fine for a hackathon demo with a restricted throwaway key; NOT production-grade.
 * Production: proxy Gemini through a backend and keep the key server-side.
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(config as unknown as ExpoConfig), // app.json base carries the required fields
  extra: {
    ...(config.extra ?? {}),
    geminiApiKey: process.env.GEMINI_API_KEY ?? null, // null when unset — app must fall back to curated recipes
  },
});
