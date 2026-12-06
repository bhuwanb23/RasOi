import { View } from 'react-native';
import { FAB } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { InventoryList } from '../../components/inventory/InventoryList';
import { palette } from '../../theme';

export default function InventoryScreen() {
  const router = useRouter();
  return (
    <View style={{ flex: 1, backgroundColor: palette.surface, paddingTop: 8 }}>
      <InventoryList onAdd={() => router.push('/manual-add')} />
      <FAB icon="plus" label="Add" onPress={() => router.push('/manual-add')} style={{ position: 'absolute', right: 16, bottom: 24, backgroundColor: palette.primary }} color="#fff" />
    </View>
  );
}
