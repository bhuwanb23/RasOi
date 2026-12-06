import { ScrollView } from 'react-native';
import { List, Switch, Divider, Text, Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAppStore } from '../stores/appStore';
import { palette, spacing } from '../theme';
import { LABEL_NOT_SAFETY_TOOL, LABEL_OFFLINE_OK } from '../lib/utils/constants';
import { CO2E_SOURCE } from '../lib/data/co2eFactors';

export default function SettingsScreen() {
  const router = useRouter();
  const { notificationsEnabled, sundayClearOut, setNotificationsEnabled, setSundayClearOut } = useAppStore();
  const resetOnboarding = () => { useAppStore.setState({ hasOnboarded: false }); router.replace('/onboarding'); };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.surface }} contentContainerStyle={{ paddingBottom: spacing.xl }}>
      <List.Section>
        <List.Subheader>Notifications (local only)</List.Subheader>
        <List.Item title="Expiry nudges" description="One check a day, only when something is due" right={() => <Switch value={notificationsEnabled} onValueChange={setNotificationsEnabled} />} />
        <List.Item title="Sunday clear-out" description="Weekly 10:00 prompt to cook what's expiring" right={() => <Switch value={sundayClearOut} onValueChange={setSundayClearOut} />} />
      </List.Section>
      <Divider />
      <List.Section>
        <List.Subheader>Data sources</List.Subheader>
        <List.Item title="Emissions" description={CO2E_SOURCE} left={(p) => <List.Icon {...p} icon="earth" />} />
        <List.Item title="Prices" description="Mid-range Indian retail estimates, Dec 2026 — not live prices" left={(p) => <List.Icon {...p} icon="currency-inr" />} />
        <List.Item title="Shelf life" description="Conservative estimates by storage class. FSSAI use-by outranks everything." left={(p) => <List.Icon {...p} icon="clock-outline" />} />
      </List.Section>
      <Divider />
      <List.Section>
        <List.Subheader>Limitations, stated plainly</List.Subheader>
        <List.Item title="Not a food-safety tool" description={LABEL_NOT_SAFETY_TOOL} left={(p) => <List.Icon {...p} icon="shield-alert" />} />
        <List.Item title="Privacy" description={LABEL_OFFLINE_OK} left={(p) => <List.Icon {...p} icon="lock" />} />
        <List.Item title="Estimates" description="CO₂e shown as a 0–100% displacement scenario, not measured. Money shown as value of food used, never 'savings'." left={(p) => <List.Icon {...p} icon="information" />} />
      </List.Section>
      <Divider />
      <List.Section>
        <List.Subheader>About</List.Subheader>
        <List.Item title="RasOi (working title)" description="v0.1.0 — name undecided; open-source demo for Green Shift Hacks" left={(p) => <List.Icon {...p} icon="information-outline" />} />
        <Button style={{ marginHorizontal: spacing.md }} mode="text" onPress={resetOnboarding}>Replay onboarding</Button>
      </List.Section>
    </ScrollView>
  );
}
