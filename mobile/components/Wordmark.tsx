import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText } from '@/components/Typography';
import { colors, typography } from '@/constants/theme';

/**
 * Official ScamProof wordmark:
 * "Scam" in Charcoal (#242321) and "Proof" in Signature Cobalt (#4659C8).
 */
export function Wordmark() {
  return (
    <View style={styles.container} accessibilityRole="header">
      <AppText weight="semiBold" style={typography.wordmark} color={colors.textPrimary}>
        Scam
        <AppText weight="semiBold" style={typography.wordmark} color={colors.accent}>
          Proof
        </AppText>
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
