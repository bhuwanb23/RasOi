import { Chip } from 'react-native-paper';
import { palette } from '../../theme';
export function IngredientChip({ name, atRisk }: { name: string; atRisk?: boolean }) {
  return (
    <Chip compact style={{ backgroundColor: atRisk ? palette.urgencyWarningBg : palette.surfaceVariant }}
          textStyle={{ color: atRisk ? '#7A3E00' : palette.onSurfaceVariant }}>
      {name}{atRisk ? ' · soon' : ''}
    </Chip>
  );
}
