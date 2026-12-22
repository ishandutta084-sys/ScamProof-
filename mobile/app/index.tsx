import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Wordmark } from '@/components/Wordmark';
import { AppText } from '@/components/Typography';
import { ActionRow } from '@/components/ActionRow';
import { ActionIconName, SettingsIcon } from '@/components/Icons';
import { colors, spacing, typography } from '@/constants/theme';

interface ActionItem {
  id: string;
  icon: ActionIconName;
  label: string;
  description: string;
}

const ACTIONS: readonly ActionItem[] = [
  {
    id: 'scan-qr',
    icon: 'qr',
    label: 'Scan QR',
    description: 'Check a payment QR code before proceeding.',
  },
  {
    id: 'check-upi',
    icon: 'upi',
    label: 'Check UPI ID',
    description: "Review a recipient's UPI ID for warning signs.",
  },
  {
    id: 'check-message',
    icon: 'message',
    label: 'Check Message',
    description: 'Analyse a suspicious SMS or payment message.',
  },
  {
    id: 'check-transaction',
    icon: 'transaction',
    label: 'Check Transaction',
    description: 'Analyse transaction details for potential fraud patterns.',
  },
];

export default function HomeScreen() {
  const router = useRouter();

  return (
    <ScreenContainer style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View entering={FadeIn.duration(320)}>
          <View style={styles.header}>
            <Wordmark />
            <Pressable
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Settings"
              style={({ pressed }) => [
                styles.settingsButton,
                pressed && styles.settingsPressed,
              ]}
            >
              <SettingsIcon color={colors.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.hero}>
            <AppText
              weight="semiBold"
              style={typography.greeting}
              color={colors.textPrimary}
            >
              Good evening
            </AppText>
            <AppText
              weight="regular"
              style={[typography.subtitle, styles.subtitle]}
              color={colors.textSecondary}
            >
              Check before you pay. It takes a few seconds.
            </AppText>
          </View>

          <View style={styles.actions}>
            {ACTIONS.map((action) => (
              <ActionRow
                key={action.id}
                icon={action.icon}
                label={action.label}
                description={action.description}
                onPress={() => {
                  if (action.id === 'scan-qr') {
                    router.push('/scan-qr');
                    return;
                  }
                  if (action.id === 'check-transaction') {
                    router.push('/check-transaction');
                    return;
                  }
                  if (action.id === 'check-upi') {
                    router.push('/check-upi');
                    return;
                  }
                  if (action.id === 'check-message') {
                    router.push('/check-message');
                    return;
                  }
                  router.push({
                    pathname: '/check/[mode]',
                    params: { mode: action.id, title: action.label },
                  });
                }}
              />
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 0,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xs,
  },
  settingsButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.78,
  },
  settingsPressed: {
    opacity: 0.45,
  },
  hero: {
    marginTop: spacing.lg,
    marginBottom: spacing.lg + 4,
  },
  subtitle: {
    marginTop: spacing.xs + 2,
  },
  actions: {
    gap: spacing.sm,
  },
});
