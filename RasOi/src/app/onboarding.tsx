/**
 * B.1 — Onboarding. Horizontal pager, button-driven (accidental swipes can't skip content).
 * SHELL-adjacent: copy is the user's Phase-B spec, corrected inline where it made
 * claims the product can't back (see decision-log): camera claim removed; savings
 * framing removed. "ரசோய்"-style Tamil branding stays out of this file by design.
 * Shown only while appStore.hasOnboarded === false; never re-shown after completion/skip.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { View, ScrollView, useWindowDimensions, Animated, BackHandler } from 'react-native';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { Text, Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAppStore } from '../stores/appStore';
import { palette, spacing } from '../theme';

const COLOR_TEXT = palette.chalk;
const COLOR_MUTED = '#C6D8CB';
const COLOR_PRIMARY = palette.turmeric;
const COLOR_DOT_OFF = '#3B6B50';

/** E.2 — the active dot eases into its pill; inactive dots shrink back. Reduced motion → instant. */
function Dot({ active }: { active: boolean }) {
  const reducedMotion = useReducedMotion();
  // Stable Animated.Value via useMemo — no ref read during render (React Compiler rule).
  // eslint-disable-next-line react-hooks/exhaustive-deps -- initial width only; adding `active` would recreate the animation object on every dot toggle.
  const w = useMemo(() => new Animated.Value(active ? 18 : 8), []);
  useEffect(() => {
    const target = active ? 18 : 8;
    if (reducedMotion) { w.setValue(target); return; }
    Animated.timing(w, { toValue: target, duration: 200, useNativeDriver: false }).start(); // width is JS-thread-only (documented)
  }, [active, reducedMotion, w]);
  return (
    <Animated.View style={{ height: 8, borderRadius: 4, width: w, backgroundColor: active ? COLOR_PRIMARY : COLOR_DOT_OFF }} />
  );
}

function DotsRow({ total, current }: { total: number; current: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }} accessibilityLabel={`Step ${current + 1} of ${total}`}>
      {Array.from({ length: total }).map((_, i) => <Dot key={i} active={i === current} />)}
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
  // E.5 row 18 — the hardware back button must not skip onboarding mid-flow; the in-app ← Back handles navigation.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, []);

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
    <View style={{ flex: 1, backgroundColor: palette.forest }}>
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
          <Button mode="contained" style={{ backgroundColor: COLOR_PRIMARY, borderRadius: 12 }} contentStyle={{ height: 52 }} labelStyle={{ color: palette.ink, fontWeight: '700' }} onPress={goToAdd}>Add Your First Item →</Button>
          <Text variant="labelSmall" style={{ color: COLOR_MUTED, textAlign: 'center', marginBottom: spacing.md }}>Estimates only · method explained in Settings</Text>
        </View>

      </ScrollView>
      {/* E.2 — single shared dot strip below the pager; the per-slide dots are gone */}
      <View style={{ paddingBottom: spacing.md, paddingTop: spacing.xs }}>
        <DotsRow total={3} current={currentPage} />
      </View>
    </View>
  );
}
