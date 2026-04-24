import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

const COLORS = ['#F7C943', '#1D9E75', '#EDEDE7', '#F0997B'];
const COUNT = 28;
const DURATION = 2000;

interface ConfettiProps {
  onComplete?: () => void;
}

export function Confetti({ onComplete }: ConfettiProps) {
  const { width, height } = Dimensions.get('window');

  useEffect(() => {
    const t = setTimeout(() => onComplete?.(), DURATION);
    return () => clearTimeout(t);
  }, [onComplete]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: COUNT }).map((_, i) => (
        <ConfettiParticle key={i} index={i} screenWidth={width} screenHeight={height} />
      ))}
    </View>
  );
}

interface ParticleProps {
  index: number;
  screenWidth: number;
  screenHeight: number;
}

function ConfettiParticle({ index, screenWidth, screenHeight }: ParticleProps) {
  const reduceMotion = useReducedMotion();
  const translateY = useSharedValue(-40);
  const translateX = useSharedValue(0);
  const rotate = useSharedValue(0);
  const opacity = useSharedValue(1);

  const startX = (index / COUNT) * screenWidth + (Math.random() * 40 - 20);
  const drift = (Math.random() - 0.5) * 120;
  const color = COLORS[index % COLORS.length];
  const size = 8 + Math.random() * 4;
  const delay = Math.random() * 300;

  useEffect(() => {
    if (reduceMotion) {
      opacity.value = 0;
      return;
    }
    translateY.value = withDelay(
      delay,
      withTiming(screenHeight + 60, { duration: DURATION, easing: Easing.out(Easing.quad) })
    );
    translateX.value = withDelay(delay, withTiming(drift, { duration: DURATION }));
    rotate.value = withDelay(delay, withTiming(8 + Math.random() * 8, { duration: DURATION }));
    opacity.value = withDelay(
      delay + DURATION - 400,
      withTiming(0, { duration: 400 })
    );
  }, [delay, drift, screenHeight, translateX, translateY, rotate, opacity, reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotate.value * 360}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: startX,
          top: 0,
          width: size,
          height: size * 1.4,
          backgroundColor: color,
          borderRadius: 2,
        },
        animatedStyle,
      ]}
    />
  );
}
