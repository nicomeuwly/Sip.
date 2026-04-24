import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Blob } from '@/components/blob/Blob';
import { BlobSpeech } from '@/components/ui/BlobSpeech';
import { Typography } from '@/components/ui/Typography';
import { Colors } from '@/constants/colors';
import { computeGoal } from '@/lib/goal';
import { supabase } from '@/lib/supabase';
import { useAppStore } from '@/store/useAppStore';
import type { ActivityLevel, Mood, UserProfile } from '@/types';

const ONBOARDING_KEY = 'sip.onboardingDone';

const ACTIVITIES: { key: ActivityLevel; label: string; mood: Mood }[] = [
  { key: 'low', label: 'Sédentaire', mood: 'meh' },
  { key: 'moderate', label: 'Modéré', mood: 'indifferent' },
  { key: 'high', label: 'Actif', mood: 'proud' },
];

export default function Onboarding() {
  const router = useRouter();
  const setProfile = useAppStore((s) => s.setProfile);

  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [weight, setWeight] = useState('');
  const [activity, setActivity] = useState<ActivityLevel | null>(null);

  const weightNum = parseInt(weight || '0', 10);
  const goal = useMemo(() => {
    if (weightNum > 0 && activity) return computeGoal(weightNum, activity);
    return 0;
  }, [weightNum, activity]);

  const canContinue =
    (step === 0 && weightNum > 20 && weightNum < 300) ||
    (step === 1 && activity !== null) ||
    step === 2;

  const currentMood: Mood =
    step === 0
      ? 'indifferent'
      : step === 1
        ? (ACTIVITIES.find((a) => a.key === activity)?.mood ?? 'indifferent')
        : 'proud';

  const comment =
    step === 0
      ? 'Pour commencer, ton poids en kg.'
      : step === 1
        ? 'Tu bouges comment dans une journée ?'
        : `Ton objectif : ${goal} ml / jour.`;

  const handleNext = async () => {
    if (step < 2) {
      setStep(((step + 1) as 0 | 1 | 2));
      return;
    }
    if (!activity || weightNum <= 0) return;

    let userId = 'local';
    if (supabase) {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (!sessionData.session) {
          const { data: signInData } = await supabase.auth.signInAnonymously();
          userId = signInData.user?.id ?? 'local';
        } else {
          userId = sessionData.session.user.id;
        }
        await supabase.from('profiles').upsert({
          id: userId,
          weight_kg: weightNum,
          activity,
          goal_ml: goal,
          streak: 0,
          celebrated_today: false,
          updated_at: new Date().toISOString(),
        });
      } catch {
        // continue with local profile
      }
    }

    const profile: UserProfile = {
      id: userId,
      weightKg: weightNum,
      activityLevel: activity,
      goalMl: goal,
      streak: 0,
      celebratedToday: false,
    };
    setProfile(profile);
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.wrapper}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <View style={styles.dots}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[styles.dot, step === i && styles.dotActive]} />
          ))}
        </View>

        <View style={styles.blobZone}>
          <Blob mood={currentMood} size={140} />
          <BlobSpeech comment={comment} mood={currentMood} />
        </View>

        <View style={styles.content}>
          {step === 0 && (
            <View style={styles.stepContent}>
              <Typography variant="subheading" align="center">
                Ton poids
              </Typography>
              <View style={styles.weightRow}>
                <TextInput
                  keyboardType="number-pad"
                  value={weight}
                  onChangeText={setWeight}
                  placeholder="65"
                  placeholderTextColor="#8AA099"
                  style={styles.weightInput}
                  maxLength={3}
                  autoFocus
                />
                <Typography variant="heading">kg</Typography>
              </View>
            </View>
          )}

          {step === 1 && (
            <View style={styles.stepContent}>
              <Typography variant="subheading" align="center">
                Niveau d'activité
              </Typography>
              <View style={styles.pillRow}>
                {ACTIVITIES.map((a) => {
                  const selected = activity === a.key;
                  return (
                    <Pressable
                      key={a.key}
                      onPress={() => setActivity(a.key)}
                      style={[styles.pill, selected && styles.pillActive]}
                    >
                      <Typography
                        variant="body"
                        color={selected ? '#FFFFFF' : Colors.tealDeep}
                      >
                        {a.label}
                      </Typography>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.stepContent}>
              <Typography variant="subheading" align="center">
                Récapitulatif
              </Typography>
              <Typography variant="body" align="center" color="#51625C">
                {weightNum} kg · {ACTIVITIES.find((a) => a.key === activity)?.label ?? ''}
              </Typography>
              <Typography variant="heading" align="center" color={Colors.tealVivid} style={{ marginTop: 16 }}>
                {goal} ml / jour
              </Typography>
              <Typography variant="bodySmall" align="center" color="#51625C" style={{ marginTop: 8 }}>
                Calculé automatiquement. Tu pourras l'ajuster depuis Profil.
              </Typography>
            </View>
          )}
        </View>

        <Pressable
          onPress={handleNext}
          disabled={!canContinue}
          style={[styles.cta, !canContinue && styles.ctaDisabled]}
        >
          <Typography variant="subheading" color="#FFFFFF">
            {step < 2 ? 'Suivant' : 'Commencer'}
          </Typography>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: Colors.offWhite },
  container: { flex: 1, paddingHorizontal: 24, paddingBottom: 24 },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    marginBottom: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D4E0DA',
  },
  dotActive: { backgroundColor: Colors.tealVivid, width: 24 },
  blobZone: { alignItems: 'center', marginVertical: 16 },
  content: { flex: 1, justifyContent: 'center' },
  stepContent: { gap: 16, alignItems: 'center' },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginTop: 8,
  },
  weightInput: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 48,
    minWidth: 120,
    textAlign: 'center',
    borderBottomWidth: 2,
    borderBottomColor: Colors.tealVivid,
    color: Colors.tealDeep,
    paddingVertical: 4,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  pill: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D4E0DA',
  },
  pillActive: {
    backgroundColor: Colors.tealVivid,
    borderColor: Colors.tealVivid,
  },
  cta: {
    backgroundColor: Colors.tealVivid,
    paddingVertical: 16,
    borderRadius: 999,
    alignItems: 'center',
  },
  ctaDisabled: { opacity: 0.4 },
});
