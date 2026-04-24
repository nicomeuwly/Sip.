import { useDerivedValue, useSharedValue, withTiming, interpolateColor } from 'react-native-reanimated';
import { useEffect } from 'react';

import { Colors } from '@/constants/colors';

const STOPS = [0, 0.25, 0.5, 0.75, 1];
const PALETTE = [Colors.bg0, Colors.bg25, Colors.bg50, Colors.bg75, Colors.bg100];

export function useBackgroundColor(progress: number) {
  const value = useSharedValue(progress);

  useEffect(() => {
    value.value = withTiming(Math.min(progress, 1.2), { duration: 1200 });
  }, [progress, value]);

  const color = useDerivedValue(() => {
    return interpolateColor(value.value, STOPS, PALETTE);
  });

  return color;
}
