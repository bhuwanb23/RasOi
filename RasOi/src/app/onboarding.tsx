import { useState } from 'react';
import { View } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { OnboardingSlide } from '../components/onboarding/OnboardingSlide';
import { spacing, palette } from '../theme';
import { useAppStore } from '../stores/appStore';

const SLIDES = [
  { icon: 'fridge-outline' as const, title: 'The fridge forgets', body: 'Vegetables die young in Indian kitchens — not from neglect, but timing and memory.' },
  { icon: 'chef-hat' as const, title: 'Cook what is expiring', body: 'RasOi (working title) shows what to use first and turns it into dinner tonight.' },
  { icon: 'shield-check-outline' as const, title: 'Honest numbers only', body: 'No fake savings. Estimated values, denominators shown, your data stays on your phone.' },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const router = useRouter();
  const setOnboarded = useAppStore((s) => s.setOnboarded);
  const last = step === SLIDES.length - 1;

  return (
    <View style={{ flex: 1, justifyContent: 'center', backgroundColor: palette.surface }}>
      <OnboardingSlide {...SLIDES[step]} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.sm, marginTop: spacing.xl }}>
        {SLIDES.map((_, i) => (
          <View key={i} style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: i === step ? palette.primary : palette.surfaceVariant }} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: spacing.lg }}>
        <Button onPress={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>Back</Button>
        {last ? (
          <Button mode="contained" onPress={() => { setOnboarded(); router.replace('/(tabs)'); }}>Add your first ingredient</Button>
        ) : (
          <Button mode="contained" onPress={() => setStep((s) => Math.min(SLIDES.length - 1, s + 1))}>Next</Button>
        )}
      </View>
    </View>
  );
}
