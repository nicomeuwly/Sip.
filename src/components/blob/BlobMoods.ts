import type { Mood } from '@/types';

export type MoodShapeData = {
  bodyColor: string;
  feetColor: string;
  leftPupilCx: number;
  leftPupilCy: number;
  rightPupilCx: number;
  rightPupilCy: number;
  leftHighlightCx: number;
  leftHighlightCy: number;
  rightHighlightCx: number;
  rightHighlightCy: number;
  // [startX, startY, cp1X, cp1Y, cp2X, cp2Y, endX, endY]
  leftBrow: readonly [number, number, number, number, number, number, number, number];
  rightBrow: readonly [number, number, number, number, number, number, number, number];
  mouth: readonly [number, number, number, number, number, number, number, number];
  mouthEllipse: boolean; // true = open oval (alarmed)
};

export const MOOD_SHAPES: Record<Mood, MoodShapeData> = {
  proud: {
    bodyColor: '#1D9E75', feetColor: '#157A5A',
    leftPupilCx: 51.5, leftPupilCy: 79.5,
    rightPupilCx: 102.5, rightPupilCy: 79.5,
    leftHighlightCx: 47, leftHighlightCy: 75,
    rightHighlightCx: 97, rightHighlightCy: 75,
    leftBrow:  [38, 56,   44.5, 54.5, 54.5, 54.5, 57.5, 56],
    rightBrow: [90, 53,   96.5, 49.5, 104,  49.5, 109.5, 53],
    mouth:     [64, 113,  68,   107,  83,   107,  88,   111],
    mouthEllipse: false,
  },
  meh: {
    bodyColor: '#BA7517', feetColor: '#8F5A10',
    leftPupilCx: 50.5, leftPupilCy: 82.5,
    rightPupilCx: 103.5, rightPupilCy: 82.5,
    leftHighlightCx: 46, leftHighlightCy: 78,
    rightHighlightCx: 98, rightHighlightCy: 78,
    leftBrow:  [38, 61,   44.5, 59,   54.5, 59,   57.5, 61],
    rightBrow: [90, 58,   96.5, 56,   104,  56,   109.5, 58],
    mouth:     [67, 110,  72,   111,  80,   111,  86,   110],
    mouthEllipse: false,
  },
  alarmed: {
    bodyColor: '#A32D2D', feetColor: '#7A2020',
    leftPupilCx: 51.5, leftPupilCy: 80,
    rightPupilCx: 102.5, rightPupilCy: 80,
    leftHighlightCx: 47, leftHighlightCy: 76,
    rightHighlightCx: 97, rightHighlightCy: 76,
    leftBrow:  [38, 60,   44.5, 57,   54.5, 53,   57.5, 50],
    rightBrow: [90, 50,   96.5, 53,   104,  56,   109.5, 59],
    // stand-in for ellipse (hidden behind opacity=0 path)
    mouth:     [68.5, 114, 70, 110, 83, 110, 84.5, 114],
    mouthEllipse: true,
  },
  impressed: {
    bodyColor: '#185FA5', feetColor: '#10437A',
    leftPupilCx: 51.5, leftPupilCy: 78.5,
    rightPupilCx: 102.5, rightPupilCy: 78.5,
    leftHighlightCx: 47, leftHighlightCy: 74,
    rightHighlightCx: 97, rightHighlightCy: 74,
    leftBrow:  [38, 51,   44.5, 49,   54.5, 49,   57.5, 51],
    rightBrow: [90, 48,   96.5, 44,   104,  44,   109.5, 48],
    mouth:     [62, 112,  67,   105,  85,   105,  90,   110],
    mouthEllipse: false,
  },
  indifferent: {
    bodyColor: '#888780', feetColor: '#5A5955',
    leftPupilCx: 51.5, leftPupilCy: 84.5,
    rightPupilCx: 102.5, rightPupilCy: 84.5,
    leftHighlightCx: 47, leftHighlightCy: 80,
    rightHighlightCx: 97, rightHighlightCy: 80,
    leftBrow:  [38, 63,   44.5, 61,   54.5, 61,   57.5, 63],
    rightBrow: [90, 60,   96.5, 58,   104,  58,   109.5, 60],
    mouth:     [67, 112,  71,   114.5, 79,  114.5, 86,  112],
    mouthEllipse: false,
  },
};

export const MoodSpeechBg: Record<Mood, string> = {
  proud: '#0A3D2E',
  meh: '#3E2A0E',
  alarmed: '#3F1414',
  impressed: '#0F2844',
  indifferent: '#2D2D2B',
};

export const MoodSpeechText: Record<Mood, string> = {
  proud: '#E1F5EE',
  meh: '#F5E4B8',
  alarmed: '#F5D5D5',
  impressed: '#D5E4F5',
  indifferent: '#E8E8E6',
};
