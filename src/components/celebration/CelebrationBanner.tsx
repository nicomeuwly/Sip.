import React, { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Colors } from '@/constants/colors';
import { Typography } from '@/components/ui/Typography';

interface CelebrationBannerProps {
  streak: number;
  onDismiss: () => void;
}

export function CelebrationBanner({ streak, onDismiss }: CelebrationBannerProps) {
  const translateY = useSharedValue(-60);
  const opacity = useSharedValue(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) {
      translateY.value = 0;
      opacity.value = 1;
    } else {
      translateY.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.cubic) });
      opacity.value = withTiming(1, { duration: 250 });
    }

    const t = setTimeout(() => {
      opacity.value = withTiming(0, { duration: 250 }, (finished) => {
        if (finished) {
          // eslint-disable-next-line @typescript-eslint/no-unused-expressions
          onDismiss();
        }
      });
    }, 4000);

    return () => clearTimeout(t);
  }, [opacity, translateY, reduceMotion, onDismiss]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  const text = `🔥 ${streak} jour${streak > 1 ? 's' : ''} d'affilée`;

  return (
    <Animated.View style={[styles.wrapper, style]}>
      <Pressable onPress={onDismiss} style={styles.inner}>
        <Typography variant="subheading" color="#FFFFFF">
          {text}
        </Typography>
        <Typography variant="bodySmall" color="#E1F5EE" italic>
          Objectif atteint.
        </Typography>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    zIndex: 5,
  },
  inner: {
    backgroundColor: Colors.tealVivid,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    gap: 2,
    shadowColor: Colors.tealDeep,
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
});
