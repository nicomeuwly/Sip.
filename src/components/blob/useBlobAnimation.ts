import { useEffect } from 'react';
import {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

export function useBlobAnimation(animating = true) {
  const sway = useSharedValue(0);
  const scaleX = useSharedValue(1);
  const scaleY = useSharedValue(1);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!animating || reduceMotion) {
      sway.value = 0;
      return;
    }
    sway.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
        withTiming(-1, { duration: 1800, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
  }, [animating, reduceMotion, sway]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { rotate: `${sway.value * 2}deg` },
        { translateY: sway.value * -2 },
        { scaleX: scaleX.value },
        { scaleY: scaleY.value },
      ],
    };
  });

  const triggerGulp = () => {
    if (reduceMotion) return;
    scaleY.value = withSequence(
      withTiming(1.1, { duration: 150, easing: Easing.out(Easing.quad) }),
      withDelay(0, withSpring(1.0, { damping: 4, stiffness: 200 }))
    );
    scaleX.value = withSequence(
      withTiming(0.95, { duration: 150, easing: Easing.out(Easing.quad) }),
      withDelay(0, withSpring(1.0, { damping: 4, stiffness: 200 }))
    );
  };

  const triggerCelebrate = () => {
    if (reduceMotion) return;
    scaleX.value = withSequence(
      withTiming(1.1, { duration: 180, easing: Easing.out(Easing.quad) }),
      withDelay(800, withTiming(1.0, { duration: 200 }))
    );
    scaleY.value = withSequence(
      withTiming(1.1, { duration: 180, easing: Easing.out(Easing.quad) }),
      withDelay(800, withTiming(1.0, { duration: 200 }))
    );
  };

  return { animatedStyle, triggerGulp, triggerCelebrate };
}
