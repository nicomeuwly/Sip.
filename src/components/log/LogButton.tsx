import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Typography } from '@/components/ui/Typography';
import { Colors } from '@/constants/colors';

interface LogButtonProps {
  defaultVolume: number;
  onLog: (volumeMl: number) => void;
  onLongPress: () => void;
}

export function LogButton({ defaultVolume, onLog, onLongPress }: LogButtonProps) {
  const scale = useSharedValue(1);
  const holdProgress = useSharedValue(0);
  const reduceMotion = useReducedMotion();

  const ringStyle = useAnimatedStyle(() => ({
    opacity: holdProgress.value * 0.45,
    transform: [{ scale: 1 + holdProgress.value * 0.38 }],
  }));

  const buttonAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value * interpolate(holdProgress.value, [0, 1], [1, 0.88]) },
    ],
  }));

  const handlePressIn = () => {
    if (reduceMotion) return;
    holdProgress.value = withTiming(1, { duration: 480, easing: Easing.out(Easing.quad) });
  };

  const handlePressOut = () => {
    holdProgress.value = withTiming(0, { duration: 200 });
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!reduceMotion) {
      scale.value = withSequence(
        withTiming(0.92, { duration: 80, easing: Easing.out(Easing.quad) }),
        withTiming(1.08, { duration: 100, easing: Easing.out(Easing.quad) }),
        withTiming(1.0, { duration: 70, easing: Easing.out(Easing.quad) })
      );
    }
    onLog(defaultVolume);
  };

  const handleLongPress = () => {
    holdProgress.value = withTiming(0, { duration: 200 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onLongPress();
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.buttonWrap}>
        <Animated.View style={[styles.ring, ringStyle]} />
        <Pressable
          onPress={handlePress}
          onLongPress={handleLongPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          delayLongPress={500}
        >
          <Animated.View style={[styles.button, buttonAnimStyle]}>
            <Ionicons name="water" size={38} color="#FFFFFF" />
          </Animated.View>
        </Pressable>
      </View>
      <View style={styles.label}>
        <Typography variant="label" color={Colors.tealDeep}>{`+${defaultVolume} ML`}</Typography>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', gap: 8 },
  buttonWrap: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.tealVivid,
  },
  button: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.tealVivid,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.tealDeep,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  label: { marginTop: 4 },
});
