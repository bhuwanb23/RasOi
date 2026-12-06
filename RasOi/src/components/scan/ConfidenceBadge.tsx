import { Chip } from 'react-native-paper';
import { palette } from '../../theme';
/** Confidence is shown, not trusted. The Confirm screen is the decision-maker. */
export function ConfidenceBadge({ score }: { score: number }) {
  const pct = Math.round(score * 100);
  const weak = pct < 70;
  return (
    <Chip compact style={{ backgroundColor: weak ? palette.urgencyWarningBg : palette.urgencySafeBg }} textStyle={{ color: weak ? '#7A3E00' : palette.onPrimaryContainer }}>
      ~{pct}% — check me
    </Chip>
  );
}
