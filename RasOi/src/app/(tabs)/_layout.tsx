import { useCallback, useState } from 'react';
import { Tabs, useFocusEffect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSQLiteContext } from 'expo-sqlite';
import { atRiskCount } from '../../lib/database/queries';
import { palette } from '../../theme';

export default function TabsLayout() {
  const db = useSQLiteContext();
  const [useSoon, setUseSoon] = useState(0);

  const loadBadge = useCallback(() => {
    try { setUseSoon(atRiskCount(db, 4)); } catch { setUseSoon(0); }
  }, [db]);
  // Focus fires on first mount too — one refresh path, no setState-in-effect duplicate.
  useFocusEffect(useCallback(() => { loadBadge(); }, [loadBadge]));

  const icon = (name: keyof typeof MaterialCommunityIcons.glyphMap) =>
    function TabIcon({ color, size }: { color: string | import('react-native').ColorValue; size: number }) {
      const c = typeof color === 'string' ? color : palette.primary;
      return <MaterialCommunityIcons name={name} size={size} color={c} />;
    };

  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: palette.primary, headerShown: false, tabBarStyle: { backgroundColor: palette.surface } }}>
      <Tabs.Screen name="index" options={{ title: 'Tonight', tabBarIcon: icon('silverware-fork-knife') }} />
      <Tabs.Screen name="scan" options={{ title: 'Add', tabBarIcon: icon('camera-outline') }} />
      <Tabs.Screen name="inventory" options={{ title: 'Pantry', tabBarBadge: useSoon > 0 ? useSoon : undefined, tabBarIcon: icon('fridge-outline') }} />
      <Tabs.Screen name="impact" options={{ title: 'Impact', tabBarIcon: icon('leaf') }} />
    </Tabs>
  );
}
