import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { AppText } from '@/components/Typography';
import {
  ActionIcon,
  ActionIconName,
  ChevronRightIcon,
} from '@/components/Icons';
import { colors, radii, spacing, typography } from '@/constants/theme';

interface ActionRowProps {
  icon: ActionIconName;
  label: string;
  description: string;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Touch-friendly action row with monochrome icon, title, short description,
 * subtle right chevron, and restrained Reanimated press feedback.
 */
export function ActionRow({
  icon,
  label,
  description,
  onPress,
}: ActionRowProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.985, { duration: 110 });
    opacity.value = withTiming(0.88, { duration: 110 });
  };

  const handlePressOut = () => {
    scale.value = withTiming(1, { duration: 160 });
    opacity.value = withTiming(1, { duration: 160 });
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={`${label}. ${description}`}
      style={[styles.row, animatedStyle]}
    >
      <View style={styles.iconWrap}>
        <ActionIcon name={icon} color={colors.textPrimary} />
      </View>

      <View style={styles.textWrap}>
        <AppText
          weight="medium"
          style={typography.actionTitle}
          color={colors.textPrimary}
        >
          {label}
        </AppText>
        <AppText
          weight="regular"
          style={[typography.caption, styles.description]}
          color={colors.textSecondary}
        >
          {description}
        </AppText>
      </View>

      <View style={styles.chevronWrap}>
        <ChevronRightIcon color={colors.textSecondary} />
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingVertical: 16,
    paddingHorizontal: spacing.md,
    minHeight: 74,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 2,
  },
  textWrap: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  description: {
    marginTop: 3,
  },
  chevronWrap: {
    paddingLeft: spacing.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
