import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Colors } from '@/constants/colors';

interface ProgressBarProps {
  value: number;
  max: number;
}

export function ProgressBar({ value, max }: ProgressBarProps) {
  const ratio = max > 0 ? Math.min(value / max, 1.2) : 0;
  const pct = useSharedValue(Math.min(ratio, 1));
  const exceeded = value >= max && max > 0;

  useEffect(() => {
    pct.value = withTiming(Math.min(ratio, 1), { duration: 600 });
  }, [ratio, pct]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${pct.value * 100}%`,
    backgroundColor: exceeded ? Colors.yellow : Colors.tealVivid,
  }));

  return (
    <View style={styles.track}>
      <Animated.View style={[styles.fill, fillStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.tealLight,
    overflow: 'hidden',
    width: '100%',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
});
