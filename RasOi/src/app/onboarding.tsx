/**
 * B.1 — Onboarding. Horizontal pager, button-driven (accidental swipes can't skip content).
 * SHELL-adjacent: copy is the user's Phase-B spec, corrected inline where it made
 * claims the product can't back (see decision-log): camera claim removed; savings
 * framing removed. "ரசோய்"-style Tamil branding stays out of this file by design.
 * Shown only while appStore.hasOnboarded === false; never re-shown after completion/skip.
 */
import { useRef, useState } from 'react';
import { View, ScrollView, useWindowDimensions } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAppStore } from '../stores/appStore';
import { spacing, palette } from '../theme';

const COLOR_TEXT = '#1A1A1A';
const COLOR_MUTED = '#6B6B60';
const COLOR_PRIMARY = '#2E7D32';
const COLOR_DOT_OFF = '#C8E6C9';

function Dots({ total, current }: { total: number; current: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }}>
      {Array.from({ length: total }).map((_, i) => (
        <View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: i === current ? COLOR_PRIMARY : COLOR_DOT_OFF }} />
      ))}
    </View>
  );
}

export default function Onboarding() {
  const { width } = useWindowDimensions();
  // RN 0.88 generated types don't export the ScrollView instance type cleanly — any is scoped to the ref
  const scrollRef = useRef<any>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const router = useRouter();
  const setOnboarded = useAppStore((s) => s.setOnboarded);

  const goNext = () => {
    if (currentPage < 2) {
      scrollRef.current?.scrollTo({ x: width * (currentPage + 1), animated: true });
      setCurrentPage((p) => p + 1);
    }
  };
  const goBack = () => {
    if (currentPage > 0) {
      scrollRef.current?.scrollTo({ x: width * (currentPage - 1), animated: true });
      setCurrentPage((p) => p - 1);
    }
  };
  const finish = () => { setOnboarded(); router.replace('/(tabs)'); };
  const goToAdd = () => { setOnboarded(); router.replace('/manual-add'); };

  const skipButton = (
    <Button mode="text" textColor={COLOR_MUTED} onPress={finish} style={{ alignSelf: 'flex-end' }}>Skip</Button>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF5' }}>
      <ScrollView ref={scrollRef} horizontal pagingEnabled scrollEnabled={false} showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>

        {/* Slide 1 — The problem, warmly stated */}
        <View style={{ width, height: '100%', paddingHorizontal: spacing.xl, justifyContent: 'center', gap: spacing.md }}>
          {skipButton}
          <Text style={{ fontSize: 72, textAlign: 'center', marginTop: spacing.xl }}>🥬</Text>
          <Text variant="headlineMedium" style={{ color: COLOR_TEXT, textAlign: 'center' }}>Your Kitchen,{'\n'}Less Waste</Text>
          <Text variant="bodyLarge" style={{ color: COLOR_MUTED, textAlign: 'center' }}>
            Type what you have. Know what&apos;s expiring.{'\n'}Cook it before it goes to waste.
          </Text>
          <View style={{ flex: 1 }} />
          <Dots total={3} current={0} />
          <Button mode="text" textColor={COLOR_PRIMARY} onPress={goNext} style={{ alignSelf: 'flex-end' }}>Next →</Button>
        </View>

        {/* Slide 2 — Trust signal */}
        <View style={{ width, height: '100%', paddingHorizontal: spacing.xl, justifyContent: 'center', gap: spacing.md }}>
          {skipButton}
          <Text style={{ fontSize: 72, textAlign: 'center', marginTop: spacing.xl }}>🔒</Text>
          <Text variant="headlineMedium" style={{ color: COLOR_TEXT, textAlign: 'center' }}>No Accounts.{'\n'}No Cloud.{'\n'}Your Data Stays Here.</Text>
          <Text variant="bodyLarge" style={{ color: COLOR_MUTED, textAlign: 'center' }}>
            Everything runs on your phone.{'\n'}No sign-up. No tracking.{'\n'}Just your kitchen.
          </Text>
          <View style={{ flex: 1 }} />
          <Dots total={3} current={1} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Button mode="text" textColor={COLOR_MUTED} onPress={goBack}>← Back</Button>
            <Button mode="text" textColor={COLOR_PRIMARY} onPress={goNext}>Next →</Button>
          </View>
        </View>

        {/* Slide 3 — What you get (honest framing) + CTA */}
        <View style={{ width, height: '100%', paddingHorizontal: spacing.xl, justifyContent: 'center', gap: spacing.md }}>
          {skipButton}
          <Text style={{ fontSize: 72, textAlign: 'center', marginTop: spacing.xl }}>📊</Text>
          <Text variant="headlineMedium" style={{ color: COLOR_TEXT, textAlign: 'center' }}>See What{'\n'}You Used</Text>
          <Text variant="bodyLarge" style={{ color: COLOR_MUTED, textAlign: 'center' }}>
            Track what you actually cooked —{'\n'}shown as honest estimates for your{'\n'}wallet and the planet.
          </Text>
          <View style={{ flex: 1 }} />
          <Dots total={3} current={2} />
          <Button mode="contained" style={{ backgroundColor: COLOR_PRIMARY }} onPress={goToAdd}>Add Your First Item →</Button>
          <Text variant="labelSmall" style={{ color: COLOR_MUTED, textAlign: 'center', marginBottom: spacing.md }}>Estimates only · method explained in Settings</Text>
        </View>

      </ScrollView>
    </View>
  );
}
