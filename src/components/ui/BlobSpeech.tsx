import React from 'react';
import { StyleSheet, View } from 'react-native';

import { MoodSpeechBg, MoodSpeechText } from '@/components/blob/BlobMoods';
import { Typography } from './Typography';
import type { Mood } from '@/types';

interface BlobSpeechProps {
  comment: string;
  mood: Mood;
}

export function BlobSpeech({ comment, mood }: BlobSpeechProps) {
  const bg = MoodSpeechBg[mood];
  const color = MoodSpeechText[mood];

  return (
    <View style={styles.wrapper}>
      <View style={[styles.tail, { borderBottomColor: bg }]} />
      <View style={[styles.bubble, { backgroundColor: bg }]}>
        <Typography variant="bodySmall" italic color={color} align="center">
          {comment}
        </Typography>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', marginTop: 8 },
  tail: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    maxWidth: 280,
  },
});
