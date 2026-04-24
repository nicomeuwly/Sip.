import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { Typography } from '@/components/ui/Typography';
import { Colors } from '@/constants/colors';
import { useAppStore } from '@/store/useAppStore';

export function MonthView() {
  const entries = useAppStore((s) => s.entries);
  const goalMl = useAppStore((s) => s.profile?.goalMl ?? 2000);
  const streak = useAppStore((s) => s.profile?.streak ?? 0);

  const monthTotals = useMemo(() => {
    const totals = new Array(30).fill(0) as number[];
    const now = new Date();
    now.setHours(23, 59, 59, 999);
    for (const e of entries) {
      const d = new Date(e.loggedAt);
      const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
      if (diffDays >= 0 && diffDays < 30) totals[29 - diffDays] += e.volumeMl;
    }
    return totals;
  }, [entries]);

  const daysAt100 = monthTotals.filter((t) => t >= goalMl).length;
  const best = Math.max(...monthTotals, goalMl, 1);

  const chartWidth = 320;
  const chartHeight = 180;
  const padding = { left: 8, right: 8, top: 16, bottom: 20 };
  const innerW = chartWidth - padding.left - padding.right;
  const innerH = chartHeight - padding.top - padding.bottom;
  const goalY = padding.top + innerH - (goalMl / best) * innerH;

  const points = monthTotals.map((v, i) => {
    const x = padding.left + (i / 29) * innerW;
    const y = padding.top + innerH - (v / best) * innerH;
    return { x, y, v };
  });

  const path = points.reduce((acc, p, i) => {
    return acc + (i === 0 ? `M${p.x} ${p.y}` : ` L${p.x} ${p.y}`);
  }, '');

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
          <Path d={path} stroke={Colors.tealVivid} strokeWidth={2} fill="none" />
          {points.map((p, i) => {
            const color = p.v >= goalMl ? Colors.tealVivid : Colors.tealMid;
            return <Circle key={i} cx={p.x} cy={p.y} r={3} fill={color} />;
          })}
        </Svg>

        <View style={styles.statsSection}>
          <Stat label="Jours à 100%" value={`${daysAt100}`} />
          <View style={styles.divider} />
          <Stat label="Série actuelle" value={`${streak}`} />
          <View style={styles.divider} />
          <Stat label="Record" value={`${best} ml`} />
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
