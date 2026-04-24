import React from 'react';
import { StyleSheet, View } from 'react-native';

import { getAbsurdEquivalent } from '@/constants/equivalents';
import { Typography } from '@/components/ui/Typography';

interface AbsurdEquivalentProps {
  totalMl: number;
}

export function AbsurdEquivalent({ totalMl }: AbsurdEquivalentProps) {
  return (
    <View style={styles.wrapper}>
      <Typography variant="bodySmall" italic align="center" color="#51625C">
        {getAbsurdEquivalent(totalMl)}
      </Typography>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginTop: 8 },
});
