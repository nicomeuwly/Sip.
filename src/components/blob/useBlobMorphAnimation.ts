import { useEffect } from 'react';
import {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { MOOD_SHAPES } from './BlobMoods';
import type { Mood } from '@/types';

function hexToRgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

const TIMING = { duration: 500, easing: Easing.out(Easing.cubic) };

export function useBlobMorphAnimation(mood: Mood) {
  const s0 = MOOD_SHAPES[mood];
  const [ibR, ibG, ibB] = hexToRgb(s0.bodyColor);
  const [ifR, ifG, ifB] = hexToRgb(s0.feetColor);

  // Colors
  const bodyR = useSharedValue(ibR);
  const bodyG = useSharedValue(ibG);
  const bodyB = useSharedValue(ibB);
  const feetR = useSharedValue(ifR);
  const feetG = useSharedValue(ifG);
  const feetB = useSharedValue(ifB);

  // Pupils
  const lPupilCx = useSharedValue(s0.leftPupilCx);
  const lPupilCy = useSharedValue(s0.leftPupilCy);
  const rPupilCx = useSharedValue(s0.rightPupilCx);
  const rPupilCy = useSharedValue(s0.rightPupilCy);

  // Highlights
  const lHlCx = useSharedValue(s0.leftHighlightCx);
  const lHlCy = useSharedValue(s0.leftHighlightCy);
  const rHlCx = useSharedValue(s0.rightHighlightCx);
  const rHlCy = useSharedValue(s0.rightHighlightCy);

  // Left brow Y [y0, cp1y, cp2y, y3]
  const lbY0 = useSharedValue(s0.leftBrow[1]);
  const lbY1 = useSharedValue(s0.leftBrow[3]);
  const lbY2 = useSharedValue(s0.leftBrow[5]);
  const lbY3 = useSharedValue(s0.leftBrow[7]);

  // Right brow Y
  const rbY0 = useSharedValue(s0.rightBrow[1]);
  const rbY1 = useSharedValue(s0.rightBrow[3]);
  const rbY2 = useSharedValue(s0.rightBrow[5]);
  const rbY3 = useSharedValue(s0.rightBrow[7]);

  // Mouth path coords [x0,y0, x1,y1, x2,y2, x3,y3]
  const mX0 = useSharedValue(s0.mouth[0]);
  const mY0 = useSharedValue(s0.mouth[1]);
  const mX1 = useSharedValue(s0.mouth[2]);
  const mY1 = useSharedValue(s0.mouth[3]);
  const mX2 = useSharedValue(s0.mouth[4]);
  const mY2 = useSharedValue(s0.mouth[5]);
  const mX3 = useSharedValue(s0.mouth[6]);
  const mY3 = useSharedValue(s0.mouth[7]);

  // Mouth type (path vs ellipse for alarmed)
  const mouthPathOp = useSharedValue(s0.mouthEllipse ? 0 : 1);
  const mouthEllipseOp = useSharedValue(s0.mouthEllipse ? 1 : 0);

  useEffect(() => {
    const s = MOOD_SHAPES[mood];
    const [bR, bG, bB] = hexToRgb(s.bodyColor);
    const [fR, fG, fB] = hexToRgb(s.feetColor);

    bodyR.value = withTiming(bR, TIMING);
    bodyG.value = withTiming(bG, TIMING);
    bodyB.value = withTiming(bB, TIMING);
    feetR.value = withTiming(fR, TIMING);
    feetG.value = withTiming(fG, TIMING);
    feetB.value = withTiming(fB, TIMING);

    lPupilCx.value = withTiming(s.leftPupilCx, TIMING);
    lPupilCy.value = withTiming(s.leftPupilCy, TIMING);
    rPupilCx.value = withTiming(s.rightPupilCx, TIMING);
    rPupilCy.value = withTiming(s.rightPupilCy, TIMING);

    lHlCx.value = withTiming(s.leftHighlightCx, TIMING);
    lHlCy.value = withTiming(s.leftHighlightCy, TIMING);
    rHlCx.value = withTiming(s.rightHighlightCx, TIMING);
    rHlCy.value = withTiming(s.rightHighlightCy, TIMING);

    lbY0.value = withTiming(s.leftBrow[1], TIMING);
    lbY1.value = withTiming(s.leftBrow[3], TIMING);
    lbY2.value = withTiming(s.leftBrow[5], TIMING);
    lbY3.value = withTiming(s.leftBrow[7], TIMING);

    rbY0.value = withTiming(s.rightBrow[1], TIMING);
    rbY1.value = withTiming(s.rightBrow[3], TIMING);
    rbY2.value = withTiming(s.rightBrow[5], TIMING);
    rbY3.value = withTiming(s.rightBrow[7], TIMING);

    mX0.value = withTiming(s.mouth[0], TIMING);
    mY0.value = withTiming(s.mouth[1], TIMING);
    mX1.value = withTiming(s.mouth[2], TIMING);
    mY1.value = withTiming(s.mouth[3], TIMING);
    mX2.value = withTiming(s.mouth[4], TIMING);
    mY2.value = withTiming(s.mouth[5], TIMING);
    mX3.value = withTiming(s.mouth[6], TIMING);
    mY3.value = withTiming(s.mouth[7], TIMING);

    mouthPathOp.value = withTiming(s.mouthEllipse ? 0 : 1, TIMING);
    mouthEllipseOp.value = withTiming(s.mouthEllipse ? 1 : 0, TIMING);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mood]);

  const bodyAnimProps = useAnimatedProps(() => ({
    fill: `rgb(${Math.round(bodyR.value)},${Math.round(bodyG.value)},${Math.round(bodyB.value)})`,
  }));

  const feetAnimProps = useAnimatedProps(() => ({
    fill: `rgb(${Math.round(feetR.value)},${Math.round(feetG.value)},${Math.round(feetB.value)})`,
  }));

  const leftBrowAnimProps = useAnimatedProps(() => ({
    d: `M38 ${lbY0.value}C44.5 ${lbY1.value} 54.5 ${lbY2.value} 57.5 ${lbY3.value}`,
  }));

  const rightBrowAnimProps = useAnimatedProps(() => ({
    d: `M90 ${rbY0.value}C96.5 ${rbY1.value} 104 ${rbY2.value} 109.5 ${rbY3.value}`,
  }));

  const mouthPathAnimProps = useAnimatedProps(() => ({
    d: `M${mX0.value} ${mY0.value}C${mX1.value} ${mY1.value} ${mX2.value} ${mY2.value} ${mX3.value} ${mY3.value}`,
    opacity: mouthPathOp.value,
  }));

  const mouthEllipseAnimProps = useAnimatedProps(() => ({
    opacity: mouthEllipseOp.value,
  }));

  const leftPupilAnimProps = useAnimatedProps(() => ({
    cx: lPupilCx.value,
    cy: lPupilCy.value,
  }));

  const rightPupilAnimProps = useAnimatedProps(() => ({
    cx: rPupilCx.value,
    cy: rPupilCy.value,
  }));

  const leftHighlightAnimProps = useAnimatedProps(() => ({
    cx: lHlCx.value,
    cy: lHlCy.value,
  }));

  const rightHighlightAnimProps = useAnimatedProps(() => ({
    cx: rHlCx.value,
    cy: rHlCy.value,
  }));

  return {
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
  };
}
