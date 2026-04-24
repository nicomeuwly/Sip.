import React from 'react';
import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

export type TypographyVariant =
  | 'display'
  | 'heading'
  | 'subheading'
  | 'body'
  | 'bodySmall'
  | 'label';

interface TypographyProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
  italic?: boolean;
  align?: 'left' | 'center' | 'right';
}

const BASE: Record<TypographyVariant, TextStyle> = {
  display: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 40,
    letterSpacing: -2,
    lineHeight: 44,
  },
  heading: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 28,
    letterSpacing: -1,
    lineHeight: 32,
  },
  subheading: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 22,
    letterSpacing: -1,
    lineHeight: 26,
  },
  body: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    lineHeight: 20,
  },
  bodySmall: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  label: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    lineHeight: 14,
  },
};

export function Typography({
  variant = 'body',
  color,
  italic,
  align,
  style,
  ...rest
}: TypographyProps) {
  return (
    <Text
      {...rest}
      style={[
        BASE[variant],
        italic && styles.italic,
        align && { textAlign: align },
        color ? { color } : styles.default,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  default: { color: '#0A3D2E' },
  italic: { fontStyle: 'italic' },
});
