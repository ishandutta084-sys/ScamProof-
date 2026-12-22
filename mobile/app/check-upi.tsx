import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { AppText } from '@/components/Typography';
import { colors, fonts, radii, spacing, typography } from '@/constants/theme';
import { checkUpiId, UpiCheckResult } from '@/utils/upiCheck';

export default function CheckUpiScreen() {
  const router = useRouter();
  const [upiInput, setUpiInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [result, setResult] = useState<UpiCheckResult | null>(null);

  const handleChange = (text: string) => {
    setUpiInput(text);
    if (inputError) {
      setInputError(null);
    }
  };

  const handleCheck = () => {
    const trimmed = upiInput.trim();
    if (!trimmed) {
      setInputError('Enter a UPI ID to check.');
      setResult(null);
      return;
    }
    setInputError(null);
    setResult(checkUpiId(trimmed));
  };

  const handleReset = () => {
    setUpiInput('');
    setInputError(null);
    setResult(null);
  };

  const isWarning =
    result?.status === 'flagged' || result?.status === 'invalid';

  return (
    <ScreenContainer style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.topBar}>
            <Pressable
              onPress={() => router.back()}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={styles.backButton}
            >
              <AppText
                weight="medium"
                style={typography.subtitle}
                color={colors.accent}
              >
                ← Back
              </AppText>
            </Pressable>
          </View>

          <View style={styles.header}>
            <AppText
              weight="semiBold"
              style={typography.greeting}
              color={colors.textPrimary}
            >
              Check UPI ID
            </AppText>
            <AppText
              weight="regular"
              style={[typography.subtitle, styles.subtitle]}
              color={colors.textSecondary}
            >
              Check a UPI ID's format and look for common scam patterns.
            </AppText>
          </View>

          <View style={styles.form}>
            <View style={styles.fieldGroup}>
              <AppText
                weight="medium"
                style={styles.fieldLabel}
                color={colors.textPrimary}
              >
                UPI ID
              </AppText>
              <TextInput
                value={upiInput}
                onChangeText={handleChange}
                placeholder="e.g. name@okaxis"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                returnKeyType="done"
                onSubmitEditing={handleCheck}
                style={[styles.input, inputError ? styles.inputError : null]}
                accessibilityLabel="UPI ID"
              />
              {inputError ? (
                <AppText
                  weight="regular"
                  style={[typography.caption, styles.errorText]}
                  color="#A63A2B"
                >
                  {inputError}
                </AppText>
              ) : null}
            </View>

            <Pressable
              onPress={handleCheck}
              accessibilityRole="button"
              accessibilityLabel="Check"
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.primaryButtonPressed,
              ]}
            >
              <AppText
                weight="semiBold"
                style={typography.actionTitle}
                color={colors.surface}
              >
                Check
              </AppText>
            </Pressable>
          </View>

          {result ? (
            <View style={styles.resultSection}>
              <View
                style={[
                  styles.resultCard,
                  isWarning ? styles.resultCardWarn : styles.resultCardClear,
                ]}
              >
                <AppText
                  weight="medium"
                  style={typography.caption}
                  color={isWarning ? '#A63A2B' : colors.accent}
                >
                  {result.statusLabel}
                </AppText>

                <AppText
                  weight="semiBold"
                  style={styles.resultHeadline}
                  color={colors.textPrimary}
                >
                  {result.headline}
                </AppText>

                <AppText
                  weight="regular"
                  style={[typography.subtitle, styles.resultSummary]}
                  color={colors.textSecondary}
                >
                  {result.summary}
                </AppText>

                <View style={styles.reasonsBox}>
                  <AppText
                    weight="medium"
                    style={typography.caption}
                    color={colors.textSecondary}
                  >
                    Reasons
                  </AppText>
                  {result.reasons.map((reason, idx) => (
                    <View key={idx} style={styles.reasonRow}>
                      <AppText
                        weight="regular"
                        style={typography.caption}
                        color={colors.textPrimary}
                      >
                        •
                      </AppText>
                      <AppText
                        weight="regular"
                        style={[typography.caption, styles.reasonText]}
                        color={colors.textPrimary}
                      >
                        {reason}
                      </AppText>
                    </View>
                  ))}
                </View>
              </View>

              <AppText
                weight="regular"
                style={[typography.caption, styles.disclaimer]}
                color={colors.textSecondary}
              >
                {result.disclaimer}
              </AppText>

              <Pressable
                onPress={handleReset}
                accessibilityRole="button"
                accessibilityLabel="Check another UPI ID"
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.secondaryButtonPressed,
                ]}
              >
                <AppText
                  weight="medium"
                  style={typography.actionTitle}
                  color={colors.textPrimary}
                >
                  Check another UPI ID
                </AppText>
              </Pressable>
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    paddingBottom: 0,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xl,
  },
  topBar: {
    paddingTop: spacing.xs,
    alignItems: 'flex-start',
  },
  backButton: {
    paddingVertical: 4,
    paddingRight: spacing.sm,
  },
  header: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  subtitle: {
    marginTop: spacing.xs + 2,
  },
  form: {
    gap: spacing.md,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 14,
    lineHeight: 20,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    minHeight: 50,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.textPrimary,
  },
  inputError: {
    borderColor: '#A63A2B',
  },
  errorText: {
    marginTop: 2,
  },
  primaryButton: {
    backgroundColor: colors.accent,
    borderRadius: radii.md,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  primaryButtonPressed: {
    opacity: 0.9,
  },
  resultSection: {
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  resultCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
  },
  resultCardWarn: {
    borderColor: 'rgba(166, 58, 43, 0.3)',
  },
  resultCardClear: {
    borderColor: 'rgba(70, 89, 200, 0.25)',
  },
  resultHeadline: {
    fontSize: 20,
    lineHeight: 26,
    marginTop: 6,
  },
  resultSummary: {
    marginTop: spacing.xs + 2,
  },
  reasonsBox: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 6,
  },
  reasonRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  reasonText: {
    flex: 1,
    lineHeight: 19,
  },
  disclaimer: {
    lineHeight: 19,
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  secondaryButtonPressed: {
    opacity: 0.8,
  },
});
