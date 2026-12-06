/**
 * B.12 — Settings. DATA SOURCES & METHOD + LIMITATIONS are mandatory and always visible.
 * Corrections vs the supplied spec (each fixes a false claim; see decision-log):
 *  - "Madurai climate multipliers (×0.70/×0.75/×0.85/×1.00)" REMOVED — withdrawn, provenance-less.
 *    Shelf life described as storage-class defaults, not climate-adjusted.
 *  - "Mirage by Cactus Compute" REMOVED — tested in-house 4 Dec 2026, rejected (OCR failure,
 *    no Indic support); it is not in this build in any form (A.9 Gemini remains the only AI extra).
 *  - "Approximate Madurai retail averages" → "Approximate Indian retail estimates (Dec 2026)".
 *  - "github.com/[your-username]/rasoi" placeholder REMOVED — no repo URL is known yet.
 *  - "Madurai, Tamil Nadu" location claim removed — the location decision is still open.
 */
import { useState } from 'react';
import { ScrollView, View, Pressable } from 'react-native';
import { Text, Appbar, List, Switch, Divider, Portal, Modal, Snackbar } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAppStore } from '../stores/appStore';
import { palette, spacing } from '../theme';
import { LABEL_OFFLINE_OK } from '../lib/utils/constants';
import type { StorageClass } from '../types/food';

const MUT = '#6B6B60';
const SECTION_LABEL = { color: '#2E7D32' } as const;

export default function SettingsScreen() {
  const router = useRouter();
  const {
    notificationsEnabled, setNotificationsEnabled,
    sundayClearOut, setSundayClearOut,
    defaultStorage, setDefaultStorage,
    dailyAlertTime,
  } = useAppStore();
  const [storagePickerOpen, setStoragePickerOpen] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);

  const storageLabel = defaultStorage.charAt(0).toUpperCase() + defaultStorage.slice(1);

  const storageOption = (v: StorageClass, label: string) => (
    <Pressable key={v} onPress={() => { setDefaultStorage(v); setStoragePickerOpen(false); }} accessibilityRole="radio" accessibilityState={{ selected: defaultStorage === v }} style={{ paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: '#F0F0EA' }}>
      <Text variant="bodyLarge" style={{ color: defaultStorage === v ? '#2E7D32' : '#1A1A1A' }}>{defaultStorage === v ? '● ' : '○ '}{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF5' }}>
      <Appbar.Header elevated={false} style={{ backgroundColor: '#FAFAF5' }}>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Settings" titleStyle={{ color: palette.onSurface }} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl }}>
        {/* NOTIFICATIONS */}
        <List.Subheader style={{ textTransform: 'uppercase', color: MUT }}>Notifications</List.Subheader>
        <List.Item title="Expiry reminders" description="One check a day, only when something is due" right={() => <Switch value={notificationsEnabled} onValueChange={setNotificationsEnabled} color="#2E7D32" />} />
        <List.Item title="Remind me at" description={dailyAlertTime} descriptionStyle={{ color: '#2E7D32' }} right={() => <Text style={{ color: MUT }}>▼</Text>} onPress={() => setSnack('Time picker wires in Phase C — stored as 08:00 for now')} accessibilityRole="button" />
        <List.Item title="Weekly summary" description="Sunday 10:00 clear-out prompt" right={() => <Switch value={sundayClearOut} onValueChange={setSundayClearOut} color="#2E7D32" />} />

        <Divider style={{ marginVertical: spacing.xs }} />

        {/* STORAGE */}
        <List.Subheader style={{ textTransform: 'uppercase', color: MUT }}>Storage</List.Subheader>
        <List.Item title="Default storage" description={storageLabel} descriptionStyle={{ color: '#2E7D32' }} right={() => <Text style={{ color: MUT }}>▼</Text>} onPress={() => setStoragePickerOpen(true)} accessibilityRole="button" />

        <Divider style={{ marginVertical: spacing.xs }} />

        {/* DATA SOURCES & METHOD — mandatory, always visible */}
        <List.Subheader style={{ textTransform: 'uppercase', color: MUT }}>Data sources & method</List.Subheader>
        <View style={{ paddingHorizontal: spacing.md, gap: spacing.sm }}>
          <Text variant="labelLarge" style={SECTION_LABEL}>CO₂e emission factors</Text>
          <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>
            Poore, J. & Nemecek, T. (2018). “Reducing food's environmental impacts through producers and consumers.” Science, 360(6392), 987–992.{'\n\n'}
            Accessed via Our World in Data (CC BY). Global averages, cradle-to-retail. Not India-specific. Where the checked extract has no category, the estimate is shown as absent — never guessed.
          </Text>

          <Text variant="labelLarge" style={SECTION_LABEL}>Shelf-life estimates</Text>
          <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>
            Based on FSSAI general guidance and common storage references. Shown as storage-class defaults (counter / fridge / freezer) — not climate-adjusted. Conservative estimates, not food safety guarantees.
          </Text>

          <Text variant="labelLarge" style={SECTION_LABEL}>Market prices</Text>
          <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>
            Approximate Indian retail estimates (Dec 2026), mid-range. Not real-time. Not your actual purchase price.
          </Text>

          <Text variant="labelLarge" style={SECTION_LABEL}>AI vision model</Text>
          <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>
            None in this build. A Mirage (Cactus Compute) on-device test was run 4 Dec 2026 and rejected: the OCR failed on a synthetic label and produce was unidentified; the model has no Indic support. There is no on-device scanner here, and the demo does not depend on one.
          </Text>

          <Text variant="labelLarge" style={SECTION_LABEL}>Recipe generation</Text>
          <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>
            Optional extra (A.9): Gemini Flash by Google. Recipes it generates are AI-generated. Not verified by a chef. Use your judgment. The app never depends on it — the 30 curated recipes always work offline.
          </Text>
        </View>

        <Divider style={{ marginVertical: spacing.sm }} />

        {/* LIMITATIONS — mandatory */}
        <List.Subheader style={{ textTransform: 'uppercase', color: MUT }}>Limitations</List.Subheader>
        <View style={{ paddingHorizontal: spacing.md, gap: spacing.xs }}>
          {[
            'Shelf-life figures are not food safety guarantees. When in doubt, discard.',
            'CO₂e factors are global averages. India-specific supply chains may differ significantly.',
            '“Food cooked” value is based on average price estimates, not your actual cost.',
            'Impact numbers are estimates, not measurements. They show a possible scenario, not a proven outcome.',
            '50 food items supported. Items outside this list cannot be tracked.',
            LABEL_OFFLINE_OK,
          ].map((line, i) => (
            <Text key={i} variant="bodyMedium" style={{ color: '#1A1A1A' }}>• {line}</Text>
          ))}
        </View>

        <Divider style={{ marginVertical: spacing.sm }} />

        {/* ABOUT */}
        <List.Subheader style={{ textTransform: 'uppercase', color: MUT }}>About</List.Subheader>
        <List.Item title="RasOi (ரசோய்)" description="Version 1.0.0 · Built for Green Shift Hacks 2026" descriptionNumberOfLines={2} />
        <List.Item title="License" description="MIT · value-holder interim: RasOi contributors" />
      </ScrollView>

      {/* STORAGE PICKER */}
      <Portal>
        <Modal visible={storagePickerOpen} onDismiss={() => setStoragePickerOpen(false)} contentContainerStyle={{ margin: spacing.md, backgroundColor: '#FAFAF5', borderRadius: 16, padding: spacing.lg }}>
          <Text variant="titleMedium" style={{ color: '#1A1A1A', marginBottom: spacing.sm }}>Default storage</Text>
          {storageOption('counter', 'Counter')}
          {storageOption('fridge', 'Fridge')}
          {storageOption('freezer', 'Freezer')}
        </Modal>
      </Portal>

      <Snackbar visible={snack !== null} onDismiss={() => setSnack(null)} duration={3000}>{snack ?? ''}</Snackbar>
    </View>
  );
}
