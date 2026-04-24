import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DayView } from '@/components/stats/DayView';
import { MonthView } from '@/components/stats/MonthView';
import { WeekView } from '@/components/stats/WeekView';
import { Typography } from '@/components/ui/Typography';
import { Colors } from '@/constants/colors';

type Tab = 'day' | 'week' | 'month';

const TABS: { key: Tab; label: string }[] = [
  { key: 'day', label: "Aujourd'hui" },
  { key: 'week', label: 'Semaine' },
  { key: 'month', label: 'Mois' },
];

function formatToday(): string {
  return new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export default function Stats() {
  const [tab, setTab] = useState<Tab>('day');

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Typography variant="display" color={Colors.tealDeep}>
          Stats
        </Typography>
        <Typography variant="bodySmall" color="#51625C">
          {formatToday()}
        </Typography>
      </View>

      <View style={styles.tabs}>
        {TABS.map((t) => {
          const active = t.key === tab;
          return (
            <Pressable
              key={t.key}
              onPress={() => setTab(t.key)}
              style={[styles.tab, active && styles.tabActive]}
            >
              <Typography
                variant="body"
                color={active ? '#FFFFFF' : Colors.tealDeep}
              >
                {t.label}
              </Typography>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.content}>
        {tab === 'day' && <DayView />}
        {tab === 'week' && <WeekView />}
        {tab === 'month' && <MonthView />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.offWhite },
  header: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 8 },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 24,
    marginTop: 8,
    gap: 6,
    padding: 4,
    backgroundColor: '#E6ECE8',
    borderRadius: 999,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: 'center',
  },
  tabActive: { backgroundColor: Colors.tealVivid },
  content: { flex: 1 },
});
