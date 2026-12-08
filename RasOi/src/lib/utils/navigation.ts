/**
 * Expo Router's `back()` throws "The action 'GO_BACK' was not handled by any navigator"
 * when a screen is opened directly (deep link, HMR reload, first screen). Every Appbar
 * back button uses this guard instead: go back only when a previous route exists,
 * otherwise land on the tab home.
 */
type MinimalRouter = {
  canGoBack: () => boolean;
  back: () => void;
  replace: (to: '/(tabs)') => void;
};

export function safeGoBack(router: MinimalRouter): void {
  if (router.canGoBack()) router.back();
  else router.replace('/(tabs)');
}
