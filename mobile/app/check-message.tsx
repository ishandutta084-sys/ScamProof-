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
import { checkMessageText, MessageCheckResult } from '@/utils/messageCheck';

export default function CheckMessageScreen() {
  const router = useRouter();
  const [messageInput, setMessageInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [result, setResult] = useState<MessageCheckResult | null>(null);

  const handleChange = (text: string) => {
    setMessageInput(text);
    if (inputError) {
      setInputError(null);
    }
  };

  const handleCheck = () => {
    const trimmed = messageInput.trim();
    if (!trimmed) {
      setInputError('Paste or enter a message to check.');
      setResult(null);
      return;
    }
    setInputError(null);
    setResult(checkMessageText(trimmed));
  };

  const handleReset = () => {
    setMessageInput('');
    setInputError(null);
    setResult(null);
  };

  const isFlagged = result?.status === 'flagged';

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
              Check Message
            </AppText>
            <AppText
              weight="regular"
              style={[typography.subtitle, styles.subtitle]}
              color={colors.textSecondary}
            >
              Paste a suspicious SMS or payment message to scan for common scam
              patterns.
            </AppText>
          </View>

          <View style={styles.form}>
            <View style={styles.fieldGroup}>
              <AppText
                weight="medium"
                style={styles.fieldLabel}
                color={colors.textPrimary}
              >
                Message text
              </AppText>
              <TextInput
                value={messageInput}
                onChangeText={handleChange}
                placeholder="Paste the SMS, WhatsApp, or payment message here..."
                placeholderTextColor={colors.textSecondary}
                multiline
                textAlignVertical="top"
                autoCapitalize="sentences"
                style={[styles.input, inputError ? styles.inputError : null]}
                accessibilityLabel="Message text"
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
                  isFlagged ? styles.resultCardWarn : styles.resultCardClear,
                ]}
              >
                <AppText
                  weight="medium"
                  style={typography.caption}
                  color={isFlagged ? '#A63A2B' : colors.accent}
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
                    {isFlagged ? 'Warning signs' : 'Checks run'}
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
                accessibilityLabel="Check another message"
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
                  Check another message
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
    minHeight: 132,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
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
