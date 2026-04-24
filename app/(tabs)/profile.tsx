import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Typography } from '@/components/ui/Typography';
import { Colors } from '@/constants/colors';
import { computeGoal } from '@/lib/goal';
import { supabase } from '@/lib/supabase';
import { useAppStore } from '@/store/useAppStore';
import type { ActivityLevel } from '@/types';

const ACTIVITIES: { key: ActivityLevel; label: string }[] = [
  { key: 'low', label: 'Sédentaire' },
  { key: 'moderate', label: 'Modéré' },
  { key: 'high', label: 'Actif' },
];

export default function Profile() {
  const router = useRouter();
  const profile = useAppStore((s) => s.profile);
  const setProfile = useAppStore((s) => s.setProfile);

  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(profile?.goalMl ?? 0));
  const [weightDraft, setWeightDraft] = useState(String(profile?.weightKg ?? ''));
  const [activityDraft, setActivityDraft] = useState<ActivityLevel>(
    profile?.activityLevel ?? 'moderate'
  );
  const [reminders, setReminders] = useState(false);

  if (!profile) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={{ padding: 24 }}>
          <Typography variant="body">Chargement…</Typography>
        </View>
      </SafeAreaView>
    );
  }

  const persistProfile = async (next: typeof profile) => {
    setProfile(next);
    if (supabase) {
      try {
        await supabase.from('profiles').upsert({
          id: next.id,
          weight_kg: next.weightKg,
          activity: next.activityLevel,
          goal_ml: next.goalMl,
          streak: next.streak,
          celebrated_today: next.celebratedToday,
          updated_at: new Date().toISOString(),
        });
      } catch {
        // keep local
      }
    }
  };

  const handleWeightChange = (v: string) => {
    setWeightDraft(v);
    const weight = parseInt(v || '0', 10);
    if (weight > 20 && weight < 300) {
      const goal = computeGoal(weight, activityDraft);
      persistProfile({ ...profile, weightKg: weight, goalMl: goal });
      setGoalDraft(String(goal));
    }
  };

  const handleActivityChange = (a: ActivityLevel) => {
    setActivityDraft(a);
    const goal = computeGoal(profile.weightKg, a);
    persistProfile({ ...profile, activityLevel: a, goalMl: goal });
    setGoalDraft(String(goal));
  };

  const handleGoalSave = () => {
    const g = parseInt(goalDraft || '0', 10);
    if (g > 0) {
      persistProfile({ ...profile, goalMl: g });
    }
    setEditingGoal(false);
  };

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    await AsyncStorage.multiRemove(['sip.onboardingDone', 'sip.app-store']);
    setProfile(null);
    router.replace('/onboarding');
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.header}>
          <Typography variant="display" color={Colors.tealDeep}>
            Profil
          </Typography>
        </View>

        <Section title="Objectif">
          {editingGoal ? (
            <View style={styles.inlineRow}>
              <TextInput
                keyboardType="number-pad"
                value={goalDraft}
                onChangeText={setGoalDraft}
                style={styles.input}
                maxLength={5}
                autoFocus
              />
              <Typography variant="body">ml</Typography>
              <Pressable style={styles.smallButton} onPress={handleGoalSave}>
                <Typography variant="label" color="#FFFFFF">
                  OK
                </Typography>
              </Pressable>
            </View>
          ) : (
            <View style={styles.inlineRow}>
              <Typography variant="heading" color={Colors.tealDeep}>
                {profile.goalMl} ml
              </Typography>
              <Pressable style={styles.linkButton} onPress={() => setEditingGoal(true)}>
                <Typography variant="body" color={Colors.tealVivid}>
                  Modifier
                </Typography>
              </Pressable>
            </View>
          )}
        </Section>

        <Section title="Profil physique">
          <View style={{ gap: 12 }}>
            <View style={styles.fieldRow}>
              <Typography variant="body">Poids</Typography>
              <View style={styles.inlineRow}>
                <TextInput
                  keyboardType="number-pad"
                  value={weightDraft}
                  onChangeText={handleWeightChange}
                  style={styles.inputSmall}
                  maxLength={3}
                />
                <Typography variant="body">kg</Typography>
              </View>
            </View>
            <View style={styles.pillRow}>
              {ACTIVITIES.map((a) => {
                const selected = activityDraft === a.key;
                return (
                  <Pressable
                    key={a.key}
                    onPress={() => handleActivityChange(a.key)}
                    style={[styles.pill, selected && styles.pillActive]}
                  >
                    <Typography
                      variant="bodySmall"
                      color={selected ? '#FFFFFF' : Colors.tealDeep}
                    >
                      {a.label}
                    </Typography>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Section>

        <Section title="Rappels">
          <View style={styles.fieldRow}>
            <Typography variant="body">Activer les rappels</Typography>
            <Switch
              value={reminders}
              onValueChange={setReminders}
              trackColor={{ false: '#D4E0DA', true: Colors.tealMid }}
              thumbColor={reminders ? Colors.tealVivid : '#FFFFFF'}
            />
          </View>
          <Typography variant="bodySmall" color="#51625C" style={{ marginTop: 8 }}>
            {/* TODO: V2 — scheduling via expo-notifications */}
            Bientôt : horaires personnalisés.
          </Typography>
        </Section>

        <Section title="Compte">
          <View style={{ gap: 12 }}>
            <Typography variant="bodySmall" color="#51625C">
              ID : {profile.id.slice(0, 12)}…
            </Typography>
            <Pressable style={styles.destructive} onPress={handleSignOut}>
              <Typography variant="body" color={Colors.red}>
                Se déconnecter
              </Typography>
            </Pressable>
          </View>
        </Section>

        <Section title="Premium">
          <Typography variant="bodySmall" color="#51625C">
            Bientôt disponible.
          </Typography>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Typography variant="label" color={Colors.tealDeep} style={{ marginBottom: 8 }}>
        {title}
      </Typography>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.offWhite },
  header: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 16 },
  section: { paddingHorizontal: 24, marginBottom: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  input: {
    flex: 1,
    fontFamily: 'DMSans_700Bold',
    fontSize: 22,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.tealVivid,
    color: Colors.tealDeep,
  },
  inputSmall: {
    minWidth: 60,
    fontFamily: 'DMSans_500Medium',
    fontSize: 16,
    textAlign: 'right',
    paddingVertical: 4,
    color: Colors.tealDeep,
  },
  smallButton: {
    backgroundColor: Colors.tealVivid,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  linkButton: { marginLeft: 'auto' },
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pillRow: { flexDirection: 'row', gap: 6 },
  pill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    alignItems: 'center',
    backgroundColor: '#F5F5F2',
  },
  pillActive: { backgroundColor: Colors.tealVivid },
  destructive: {
    paddingVertical: 10,
    alignItems: 'flex-start',
  },
});
