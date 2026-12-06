import { View } from 'react-native';
import { Button } from 'react-native-paper';
import { spacing } from '../../theme';
import type { OutcomeKind } from '../../types/inventory';

const OPTIONS: Array<{ kind: OutcomeKind; label: string; icon: string }> = [
  { kind: 'used', label: 'Used', icon: 'check-circle' },
  { kind: 'frozen', label: 'Frozen', icon: 'snowflake' },
  { kind: 'partial_used', label: 'Part-used', icon: 'pie-chart' },
  { kind: 'tossed', label: 'Tossed', icon: 'delete' },
];

/** 1-tap logging. "Tossed" is grey, not red — forgiveness, never guilt. Part-used counts as unresolved. */
export function OutcomeLogger({ onOutcome }: { onOutcome: (kind: OutcomeKind) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
      {OPTIONS.map((o) => (
        <Button key={o.kind} mode="outlined" compact icon={o.icon} onPress={() => onOutcome(o.kind)}>
          {o.label}
        </Button>
      ))}
    </View>
  );
}
