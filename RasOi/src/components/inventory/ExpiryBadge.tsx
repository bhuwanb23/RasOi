import { Chip } from 'react-native-paper';
import { palette } from '../../theme';
import { humanDaysLeft, daysBetween, todayISO } from '../../lib/utils/dateHelpers';

/** Color + explicit "(est.)" text — never color alone, never a safety verdict. */
export function ExpiryBadge({ useByEstimate }: { useByEstimate: string | null }) {
  if (!useByEstimate) {
    return <Chip compact style={{ backgroundColor: palette.surfaceVariant }} textStyle={{ color: palette.onSurfaceVariant }}>no estimate</Chip>;
  }
  const daysLeft = daysBetween(todayISO(), useByEstimate);
  const style =
    daysLeft <= 0 ? { backgroundColor: palette.urgencyCriticalBg, color: '#8A1F17' }
    : daysLeft <= 4 ? { backgroundColor: palette.urgencyWarningBg, color: '#7A3E00' }
    : { backgroundColor: palette.urgencySafeBg, color: palette.onPrimaryContainer };
  return (
    <Chip compact style={{ backgroundColor: style.backgroundColor }} textStyle={{ color: style.color }}>
      {humanDaysLeft(daysLeft)}
    </Chip>
  );
}
