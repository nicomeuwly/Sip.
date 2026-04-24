import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Typography } from '@/components/ui/Typography';
import { Colors } from '@/constants/colors';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { useAppStore } from '@/store/useAppStore';

interface LeaderboardRow {
  id: string;
  username: string;
  percent: number;
  isSelf?: boolean;
}

const MOCK_LEADERBOARD: LeaderboardRow[] = [
  { id: '1', username: 'Marine', percent: 128 },
  { id: '2', username: 'Thomas', percent: 117 },
  { id: '3', username: 'Léa', percent: 110 },
  { id: '4', username: 'Romain', percent: 104 },
  { id: '5', username: 'Sara', percent: 100 },
  { id: '6', username: 'Julien', percent: 95 },
  { id: '7', username: 'Camille', percent: 90 },
  { id: '8', username: 'Nico', percent: 85 },
  { id: '9', username: 'Elsa', percent: 80 },
  { id: '10', username: 'Paul', percent: 74 },
];

export default function Community() {
  const profile = useAppStore((s) => s.profile);
  const loggedMl = useAppStore((s) => s.loggedMl);

  const [totalMl, setTotalMl] = useState<number>(0);
  const displayValue = useSharedValue(0);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setTotalMl(1_245_000);
      return;
    }
    let mounted = true;

    const fetchTotal = async () => {
      try {
        const { data } = await client
          .from('community_total')
          .select('total_ml')
          .eq('id', 1)
          .single();
        if (mounted && data) setTotalMl(data.total_ml as number);
      } catch {
        // keep previous
      }
    };

    fetchTotal();

    const channel = client
      .channel('community_total')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'community_total' },
        (payload: any) => {
          if (mounted && payload.new?.total_ml != null) {
            setTotalMl(payload.new.total_ml);
          }
        }
      )
      .subscribe();

    const interval = setInterval(fetchTotal, 30000);

    return () => {
      mounted = false;
      clearInterval(interval);
      client.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    displayValue.value = withTiming(totalMl, { duration: 800 });
  }, [totalMl, displayValue]);

  const liters = Math.floor(totalMl / 1000);
  const formattedLiters = liters.toLocaleString('fr-FR');

  const myPercent =
    profile && profile.goalMl > 0 ? Math.round((loggedMl / profile.goalMl) * 100) : 0;

  const userRow: LeaderboardRow = {
    id: 'me',
    username: 'Toi',
    percent: myPercent,
    isSelf: true,
  };

  const sorted = [...MOCK_LEADERBOARD].sort((a, b) => b.percent - a.percent);
  const top10 = sorted.slice(0, 10);
  const inTop10 = false;
  const rows = inTop10 ? top10 : [...top10, userRow];

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={styles.header}>
          <Typography variant="display" color={Colors.tealDeep}>
            Communauté
          </Typography>
        </View>

        <View style={styles.counterCard}>
          <Typography variant="label" color={Colors.tealDeep}>
            🌊 Ensemble aujourd'hui
          </Typography>
          <Typography variant="display" color={Colors.tealVivid}>
            {formattedLiters} L
          </Typography>
          <Typography variant="bodySmall" color="#51625C" align="center">
            bus aujourd'hui par la communauté
          </Typography>
          {!isSupabaseConfigured && (
            <Typography variant="label" color="#8AA099" style={{ marginTop: 8 }}>
              Données de démonstration
            </Typography>
          )}
        </View>

        <View style={styles.section}>
          <Typography variant="label" color={Colors.tealDeep}>
            Classement hebdomadaire
          </Typography>
          <Typography variant="bodySmall" color="#51625C" style={{ marginTop: 4 }}>
            % d'objectif quotidien atteint. Remise à zéro lundi.
          </Typography>
        </View>

        <View style={{ paddingHorizontal: 24, gap: 8 }}>
          {rows.map((row, i) => (
            <LeaderRow key={row.id} rank={i + 1} row={row} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function LeaderRow({ rank, row }: { rank: number; row: LeaderboardRow }) {
  return (
    <View style={[styles.row, row.isSelf && styles.rowSelf]}>
      <Typography variant="subheading" color={Colors.tealDeep} style={{ width: 32 }}>
        {row.isSelf ? '—' : rank}
      </Typography>
      <View style={styles.avatar}>
        <Typography variant="body" color="#FFFFFF">
          {row.username.slice(0, 1)}
        </Typography>
      </View>
      <Typography variant="body" style={{ flex: 1 }}>
        {row.username}
      </Typography>
      <View style={styles.badge}>
        <Typography variant="label" color="#FFFFFF">
          {row.percent}%
        </Typography>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.offWhite },
  header: { paddingHorizontal: 24, paddingTop: 8 },
  counterCard: {
    marginHorizontal: 24,
    marginTop: 16,
    marginBottom: 24,
    paddingVertical: 24,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    alignItems: 'center',
    gap: 6,
  },
  section: { paddingHorizontal: 24, marginBottom: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  rowSelf: { backgroundColor: Colors.tealLight },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.tealVivid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    backgroundColor: Colors.tealVivid,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
});
