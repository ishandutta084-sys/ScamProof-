import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { AppText } from '@/components/Typography';
import { colors, spacing, typography } from '@/constants/theme';

/**
 * Minimal navigation placeholder for upcoming verification flows.
 * No backend calls or AI logic are wired here yet.
 */
export default function CheckPlaceholderScreen() {
  const router = useRouter();
  const { title } = useLocalSearchParams<{ mode: string; title?: string }>();

  return (
    <ScreenContainer>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <AppText weight="medium" style={typography.subtitle} color={colors.accent}>
            ← Back
          </AppText>
        </Pressable>
      </View>

      <View style={styles.body}>
        <AppText
          weight="semiBold"
          style={typography.greeting}
          color={colors.textPrimary}
        >
          {title ?? 'Verification'}
        </AppText>
        <AppText
          weight="regular"
          style={[typography.subtitle, styles.note]}
          color={colors.textSecondary}
        >
          This check is scheduled for the next development phase.
        </AppText>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    paddingTop: spacing.xs,
  },
  body: {
    marginTop: spacing.xxl,
  },
  note: {
    marginTop: spacing.sm,
  },
});
