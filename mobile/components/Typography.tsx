import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { colors, fonts } from '@/constants/theme';

type FontWeightKey = keyof typeof fonts;

export interface AppTextProps extends TextProps {
  weight?: FontWeightKey;
  color?: string;
}

/**
 * Base typography component enforcing the Inter font family
 * and ScamProof color tokens.
 */
export function AppText({
  weight = 'regular',
  color = colors.textPrimary,
  style,
  children,
  ...rest
}: AppTextProps) {
  return (
    <Text
      style={[
        styles.base,
        { fontFamily: fonts[weight], color },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
});
