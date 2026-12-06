/** Phase C wires scheduling; the hook exposes the user preference and a no-op register. */
import { useAppStore } from '../stores/appStore';

export function useNotifications() {
  const enabled = useAppStore((s) => s.notificationsEnabled);
  const setEnabled = useAppStore((s) => s.setNotificationsEnabled);
  return { enabled, setEnabled };
}
