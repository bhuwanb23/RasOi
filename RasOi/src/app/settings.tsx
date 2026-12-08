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
import { useEffect, useState } from 'react';
import { ScrollView, View, Pressable, Platform } from 'react-native';
import { Text, Appbar, List, Switch, Divider, Portal, Modal, SegmentedButtons } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { safeGoBack } from '../lib/utils/navigation';
import { useAppStore } from '../stores/appStore';
import { refreshNotificationSchedules } from '../lib/engines/notificationScheduler';
import * as Notifications from 'expo-notifications';
import { palette, spacing } from '../theme';
import { LABEL_OFFLINE_OK } from '../lib/utils/constants';
import { isMirageEnabled, isGeminiEnabled } from '../lib/ai/aiConfig';
import type { StorageClass } from '../types/food';

const MUT = '#6B6B60';
const SECTION_LABEL = { color: '#2E7D32' } as const;

export default function SettingsScreen() {
  const router = useRouter();
  const {
    notificationsEnabled, setNotificationsEnabled,
    sundayClearOut, setSundayClearOut,
    defaultStorage, setDefaultStorage,
    defaultReduceDays, setDefaultReduceDays,
    dailyAlertTime, setDailyAlertTime,
  } = useAppStore();
  const reschedule = () => { refreshNotificationSchedules().catch((err) => console.warn('[settings] notification reschedule failed', err)); };
  const [storagePickerOpen, setStoragePickerOpen] = useState(false);
  const [timePickerOpen, setTimePickerOpen] = useState(false);
  // E.5 row 12 — if the OS denied notification permission, say so and grey the switches out; never nag for a permission.
  const [notifDenied, setNotifDenied] = useState(false);
  /* eslint-disable react-hooks/set-state-in-effect -- OS permission is external state; web has no notifications so the denied fallback is intentional. */
  useEffect(() => {
    if (Platform.OS === 'web') { setNotifDenied(true); return; } // no local notifications on web
    Notifications.getPermissionsAsync()
      .then((perm) => setNotifDenied(perm.status !== 'granted'))
      .catch(() => setNotifDenied(true));
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const storageLabel = defaultStorage.charAt(0).toUpperCase() + defaultStorage.slice(1);

  const storageOption = (v: StorageClass, label: string) => (
    <Pressable key={v} onPress={() => { setDefaultStorage(v); setStoragePickerOpen(false); }} accessibilityRole="radio" accessibilityState={{ selected: defaultStorage === v }} style={{ paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: '#F0F0EA' }}>
      <Text variant="bodyLarge" style={{ color: defaultStorage === v ? '#2E7D32' : '#1A1A1A' }}>{defaultStorage === v ? '● ' : '○ '}{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <Appbar.Header elevated={false} style={{ backgroundColor: palette.forest }}>
        <Appbar.BackAction onPress={() => safeGoBack(router)} iconColor={palette.chalk} />
        <Appbar.Content title="Settings & method" titleStyle={{ color: palette.chalk, fontWeight: '700' }} subtitle="How the numbers are made" subtitleStyle={{ color: '#C6D8CB' }} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl }}>
        {/* NOTIFICATIONS */}
        <List.Subheader style={{ textTransform: 'uppercase', color: MUT }}>Notifications</List.Subheader>
        <List.Item title="Expiry reminders" description={notifDenied ? 'Notifications are disabled in system settings.' : 'One check a day, only when something is due'} descriptionStyle={notifDenied ? { color: '#6B6B60' } : undefined} right={() => <Switch value={notificationsEnabled && !notifDenied} disabled={notifDenied} onValueChange={(v) => { setNotificationsEnabled(v); reschedule(); }} color="#2E7D32" />} />
        <List.Item title="Remind me at" description={dailyAlertTime} descriptionStyle={{ color: '#2E7D32' }} right={() => <Text style={{ color: MUT }}>▼</Text>} onPress={() => setTimePickerOpen(true)} accessibilityRole="button" />
        <List.Item title="Weekly summary" description={notifDenied ? 'Notifications are disabled in system settings.' : 'Sunday 10:00 clear-out prompt'} descriptionStyle={notifDenied ? { color: '#6B6B60' } : undefined} right={() => <Switch value={sundayClearOut && !notifDenied} disabled={notifDenied} onValueChange={(v) => { setSundayClearOut(v); reschedule(); }} color="#2E7D32" />} />

        <Divider style={{ marginVertical: spacing.xs }} />

        {/* STORAGE */}
        <List.Subheader style={{ textTransform: 'uppercase', color: MUT }}>Storage</List.Subheader>
        <List.Item title="Default storage" description={storageLabel} descriptionStyle={{ color: '#2E7D32' }} right={() => <Text style={{ color: MUT }}>▼</Text>} onPress={() => setStoragePickerOpen(true)} accessibilityRole="button" />
        <View style={{ paddingHorizontal: spacing.md, paddingBottom: spacing.sm, gap: spacing.xs }}>
          <Text variant="bodyLarge" style={{ color: '#1A1A1A' }}>Default shelf-life reduction</Text>
          <SegmentedButtons
            value={String(defaultReduceDays)}
            onValueChange={(v) => setDefaultReduceDays(Number(v) as 0 | 1 | 2)}
            buttons={[
              { value: '0', label: 'Off' },
              { value: '1', label: '−1 day' },
              { value: '2', label: '−2 days' },
            ]}
          />
          <Text variant="labelSmall" style={{ color: '#6B6B60' }}>
            Your caution, not our science. Type-to-Add starts from this; you can override per item.
          </Text>
        </View>

        <Divider style={{ marginVertical: spacing.xs }} />

        {/* DATA SOURCES & METHOD — mandatory, always visible */}
        <List.Subheader style={{ textTransform: 'uppercase', color: MUT }}>Data sources & method</List.Subheader>
        <View style={{ paddingHorizontal: spacing.md, gap: spacing.sm }}>
          <Text variant="labelLarge" style={SECTION_LABEL}>CO₂e emission factors</Text>
          <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>
            Poore, J. & Nemecek, T. (2018). “Reducing food&apos;s environmental impacts through producers and consumers.” Science, 360(6392), 987–992.{'\n\n'}
            Accessed via Our World in Data (CC BY). Global averages, cradle-to-retail. Not India-specific. Where the checked extract has no category, the estimate is shown as absent — never guessed.
          </Text>

          <Text variant="labelLarge" style={SECTION_LABEL}>Shelf-life estimates</Text>
          <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>
            Based on FSSAI general guidance and common storage references. No seasonal adjustment is applied automatically — seasonal factors lack reliable published data for Indian household conditions. You can optionally reduce shelf-life estimates by 1–2 days in Settings if you want to be more cautious in hot or humid weather. Conservative estimates, not food safety guarantees.{'\n\n'}
            Five items carry an optional storage-tip multiplier (×1.1–1.5: coriander, curry leaves, green chili, ginger, milk). It applies only when you tick &quot;Applied tip&quot; on that item — it is a rough kitchen heuristic, not a published measurement, and is disclosed wherever used.
          </Text>

          <Text variant="labelLarge" style={SECTION_LABEL}>Market prices</Text>
          <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>
            Approximate Indian retail estimates (Dec 2026), mid-range. Not real-time. Not your actual purchase price.
          </Text>

          <Text variant="labelLarge" style={SECTION_LABEL}>AI vision model</Text>
          {isMirageEnabled() ? (
            <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>
              Experimental in this build: Mirage (Cactus Compute) on-device vision, activated only after passing its on-device spike gates. AI output can be wrong — treat it as a guess (“We think this is…”), never as truth. The scanner is never required: Type-to-Add always works.
            </Text>
          ) : (
            <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>
              None in this build. A Mirage (Cactus Compute) on-device test was run 4 Dec 2026 and rejected: the OCR failed on a synthetic label and produce was unidentified; the model has no Indic support. There is no on-device scanner here, and the demo does not depend on one.
            </Text>
          )}

          <Text variant="labelLarge" style={SECTION_LABEL}>Recipe scoring</Text>
          <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>
            Recipes are ranked by a hand-tuned urgency-weighted heuristic. Weights: +10 (due today/overdue), +5 (≤ 2 days), +2 (≤ 4 days), +0.5 (safe), +3 per matched ingredient, −8 per missing required ingredient, −15 for the 5 most recently cooked. Plausible behavior, not empirically validated — a prototype heuristic, not a tested ranking algorithm.
          </Text>

          <Text variant="labelLarge" style={SECTION_LABEL}>Recipe generation</Text>
          <Text variant="bodyMedium" style={{ color: '#1A1A1A' }}>
            Optional extra (A.9 + D.6): Gemini Flash by Google{isGeminiEnabled() ? ' — enabled in this build' : ' — not enabled in this build'}. Recipes it generates are AI-generated. Not verified by a chef. Use your judgment. Requires internet; rate-limited client-side; cached 24 h. The app never depends on it — the 30 curated recipes always work offline.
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

      {/* TIME PICKER — preset hours only; no free-text time entry (validation-free, honest) */}
      <Portal>
        <Modal visible={timePickerOpen} onDismiss={() => setTimePickerOpen(false)} contentContainerStyle={{ margin: spacing.md, backgroundColor: '#FAFAF5', borderRadius: 16, padding: spacing.lg }}>
          <Text variant="titleMedium" style={{ color: '#1A1A1A', marginBottom: spacing.sm }}>Remind me at…</Text>
          {['06:00', '08:00', '10:00', '19:00'].map((t) => (
            <Pressable key={t} onPress={() => { setDailyAlertTime(t); setTimePickerOpen(false); reschedule(); }} accessibilityRole="radio" accessibilityState={{ selected: dailyAlertTime === t }} style={{ paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: '#F0F0EA' }}>
              <Text variant="bodyLarge" style={{ color: dailyAlertTime === t ? '#2E7D32' : '#1A1A1A' }}>{dailyAlertTime === t ? '● ' : '○ '}{t}</Text>
            </Pressable>
          ))}
        </Modal>
      </Portal>

      {/* STORAGE PICKER */}
      <Portal>
        <Modal visible={storagePickerOpen} onDismiss={() => setStoragePickerOpen(false)} contentContainerStyle={{ margin: spacing.md, backgroundColor: '#FAFAF5', borderRadius: 16, padding: spacing.lg }}>
          <Text variant="titleMedium" style={{ color: '#1A1A1A', marginBottom: spacing.sm }}>Default storage</Text>
          {storageOption('counter', 'Counter')}
          {storageOption('fridge', 'Fridge')}
          {storageOption('freezer', 'Freezer')}
        </Modal>
      </Portal>

    </View>
  );
}
