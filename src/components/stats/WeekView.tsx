import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';

import { Typography } from '@/components/ui/Typography';
import { Colors } from '@/constants/colors';
import { useAppStore } from '@/store/useAppStore';

const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

function startOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function WeekView() {
  const entries = useAppStore((s) => s.entries);
  const goalMl = useAppStore((s) => s.profile?.goalMl ?? 2000);

  const weekTotals = useMemo(() => {
    const start = startOfWeek(new Date());
    const totals = new Array(7).fill(0) as number[];
    for (const e of entries) {
      const d = new Date(e.loggedAt);
      const diffDays = Math.floor((d.getTime() - start.getTime()) / 86400000);
      if (diffDays >= 0 && diffDays < 7) totals[diffDays] += e.volumeMl;
    }
    return totals;
  }, [entries]);

  const maxValue = Math.max(goalMl * 1.1, ...weekTotals, 1);
  const chartWidth = 320;
  const chartHeight = 180;
  const padding = { left: 32, right: 8, top: 16, bottom: 28 };
  const innerW = chartWidth - padding.left - padding.right;
  const innerH = chartHeight - padding.top - padding.bottom;
  const barW = innerW / 7 - 6;
  const goalY = padding.top + innerH - (goalMl / maxValue) * innerH;

  const daysHit = weekTotals.filter((t) => t >= goalMl).length;
  const avg = weekTotals.reduce((a, b) => a + b, 0) / 7;
  const best = Math.max(...weekTotals);

  return (
    <View style={styles.wrapper}>
      <View style={styles.card}>
        <Svg width={chartWidth} height={chartHeight}>
          <Line
            x1={padding.left}
            x2={chartWidth - padding.right}
            y1={goalY}
            y2={goalY}
            stroke={Colors.tealDeep}
            strokeDasharray="4 4"
            strokeWidth={1}
          />
          {weekTotals.map((value, i) => {
            const h = (value / maxValue) * innerH;
            const x = padding.left + i * (innerW / 7) + 3;
            const y = padding.top + innerH - h;
            const color = value >= goalMl ? Colors.tealVivid : Colors.tealMid;
            return (
              <React.Fragment key={i}>
                <Rect x={x} y={y} width={barW} height={h} rx={4} fill={color} />
                <SvgText
                  x={x + barW / 2}
                  y={chartHeight - 8}
                  fontSize={10}
                  fontFamily="DMSans_500Medium"
                  fill="#51625C"
                  textAnchor="middle"
                >
                  {DAYS[i]}
                </SvgText>
              </React.Fragment>
            );
          })}
        </Svg>

        <View style={styles.statsSection}>
          <Stat label="Moyenne" value={`${Math.round(avg)} ml`} />
          <View style={styles.divider} />
          <Stat label="Meilleur jour" value={`${best} ml`} />
          <View style={styles.divider} />
          <Stat label="Objectifs atteints" value={`${daysHit}/7`} />
        </View>
      </View>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Typography variant="body" color="#51625C">
        {label}
      </Typography>
      <Typography variant="subheading" color={Colors.tealDeep}>
        {value}
      </Typography>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingHorizontal: 24, paddingVertical: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statsSection: {
    width: '100%',
    marginTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E6ECE8',
  },
  stat: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E6ECE8',
  },
});
