import React, { forwardRef, useImperativeHandle } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { useBlobAnimation } from './useBlobAnimation';
import { useBlobMorphAnimation } from './useBlobMorphAnimation';
import type { Mood } from '@/types';

export interface BlobHandle {
  gulp: () => void;
  celebrate: () => void;
}

interface BlobProps {
  mood: Mood;
  size?: number;
  animating?: boolean;
}

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

const VB_WIDTH = 154;
const VB_HEIGHT = 188;

const BODY_PATH =
  'M30.5 0.509492C33.4996 -0.490556 36.5 1.50856 39 4.50852C43.9027 10.3918 47.4752 21.4319 47.5 21.5085C47.4918 21.4425 46.5042 13.496 47.5 10.5085C48.3732 7.88885 49.7386 5.00852 52.5 5.00852C55.9999 5.00852 56.5 10.0088 57 14.0085C57.5823 18.6669 56.5453 24.138 55.9209 26.8337C61.04 25.619 66.6475 24.9997 72.7871 24.9997C108.608 25 127.135 45 135.384 82.4997C146.059 99.4995 148 110.438 148 125.5C148 166.921 109.234 175 72.7871 175C36.34 175 0.000209808 166.921 0 125.5C3.55244e-05 112.145 2.91189 98.4996 10.6758 84.4997C15.442 62.5443 23.3612 46.0966 36.1748 36.1218C34.2158 35.8227 31.7803 35.3204 30 34.5095C27.0427 33.1624 25.4999 33.0092 22.5 30.0095C20.8374 28.3469 20.6887 25.4602 22 23.5085C23.7423 20.9157 28.4998 22.5086 30.5 23.5085C34.0963 25.3065 39 29.0095 39 29.0095C39 29.0095 34.0323 23.6787 31.5 19.0095C29.8744 16.012 27.8089 12.9054 27.5 9.50949C27.1913 6.11354 27.2654 1.58829 30.5 0.509492Z';

export const Blob = forwardRef<BlobHandle, BlobProps>(function Blob(
  { mood, size = 160, animating = true },
  ref
) {
  const { animatedStyle, triggerGulp, triggerCelebrate } = useBlobAnimation(animating);
  useImperativeHandle(ref, () => ({ gulp: triggerGulp, celebrate: triggerCelebrate }), [
    triggerGulp,
    triggerCelebrate,
  ]);

  const {
    bodyAnimProps,
    feetAnimProps,
    leftBrowAnimProps,
    rightBrowAnimProps,
    mouthPathAnimProps,
    mouthEllipseAnimProps,
    leftPupilAnimProps,
    rightPupilAnimProps,
    leftHighlightAnimProps,
    rightHighlightAnimProps,
  } = useBlobMorphAnimation(mood);

  const height = size * (VB_HEIGHT / VB_WIDTH);

  return (
    <View style={{ width: size, height, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={animatedStyle}>
        <Svg width={size} height={height} viewBox={`0 0 ${VB_WIDTH} ${VB_HEIGHT}`}>
          {/* Feet */}
          <AnimatedEllipse cx={49.5} cy={167.5} rx={16.5} ry={20.5} animatedProps={feetAnimProps} />
          <AnimatedEllipse cx={102.5} cy={167.5} rx={16.5} ry={20.5} animatedProps={feetAnimProps} />

          {/* Body */}
          <AnimatedPath d={BODY_PATH} animatedProps={bodyAnimProps} />

          {/* Eyebrows */}
          <AnimatedPath
            animatedProps={leftBrowAnimProps}
            stroke="#133A2D"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <AnimatedPath
            animatedProps={rightBrowAnimProps}
            stroke="#133A2D"
            strokeWidth={4}
            strokeLinecap="round"
          />

          {/* Eye whites */}
          <Circle cx={48.5} cy={82.5} r={16.5} fill="white" />
          <Circle cx={99.5} cy={82.5} r={16.5} fill="white" />

          {/* Pupils */}
          <AnimatedCircle r={12.5} fill="#133A2D" animatedProps={leftPupilAnimProps} />
          <AnimatedCircle r={12.5} fill="#133A2D" animatedProps={rightPupilAnimProps} />

          {/* Highlight glints */}
          <AnimatedCircle r={3} fill="white" animatedProps={leftHighlightAnimProps} />
          <AnimatedCircle r={3} fill="white" animatedProps={rightHighlightAnimProps} />

          {/* Mouth: path (all moods) + ellipse (alarmed), crossfaded */}
          <AnimatedPath
            animatedProps={mouthPathAnimProps}
            stroke="#133A2D"
            strokeWidth={4}
            strokeLinecap="round"
            fill="none"
          />
          <AnimatedEllipse
            cx={76.5}
            cy={114}
            rx={8}
            ry={6}
            fill="#133A2D"
            animatedProps={mouthEllipseAnimProps}
          />

          {/* Antenna */}
          <Circle cx={137.5} cy={16.5} r={16.5} fill="#F7C040" />
          <Circle cx={140.5} cy={11.5} r={5.5} fill="#133A2D" />
        </Svg>
      </Animated.View>
    </View>
  );
});
