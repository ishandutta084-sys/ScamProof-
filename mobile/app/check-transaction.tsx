import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import {
  ApiError,
  PredictionResponse,
  predictTransaction,
  TransactionType,
} from '@/services/api';

const TRANSACTION_TYPES: readonly TransactionType[] = [
  'PAYMENT',
  'TRANSFER',
  'CASH_OUT',
  'CASH_IN',
  'DEBIT',
];

type NumericFieldKey =
  | 'amount'
  | 'oldbalanceOrg'
  | 'newbalanceOrig'
  | 'oldbalanceDest'
  | 'newbalanceDest';

interface NumericFieldConfig {
  key: NumericFieldKey;
  label: string;
  placeholder: string;
}

const NUMERIC_FIELDS: readonly NumericFieldConfig[] = [
  {
    key: 'amount',
    label: 'Transaction amount',
    placeholder: 'e.g. 1500',
  },
  {
    key: 'oldbalanceOrg',
    label: 'Sender balance before transaction',
    placeholder: 'e.g. 5000',
  },
  {
    key: 'newbalanceOrig',
    label: 'Sender balance after transaction',
    placeholder: 'e.g. 3500',
  },
  {
    key: 'oldbalanceDest',
    label: 'Recipient balance before transaction',
    placeholder: 'e.g. 0',
  },
  {
    key: 'newbalanceDest',
    label: 'Recipient balance after transaction',
    placeholder: 'e.g. 1500',
  },
];

const INITIAL_VALUES: Record<NumericFieldKey, string> = {
  amount: '',
  oldbalanceOrg: '',
  newbalanceOrig: '',
  oldbalanceDest: '',
  newbalanceDest: '',
};

type FieldErrors = Partial<Record<NumericFieldKey, string>>;

function parseNonNegativeFinite(raw: string): {
  value?: number;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { error: 'This field is required.' };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return { error: 'Enter a valid finite number.' };
  }
  if (num < 0) {
    return { error: 'Value cannot be negative.' };
  }
  return { value: num };
}

export default function CheckTransactionScreen() {
  const router = useRouter();

  const [selectedType, setSelectedType] =
    useState<TransactionType>('TRANSFER');
  const [values, setValues] =
    useState<Record<NumericFieldKey, string>>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResponse | null>(null);

  const handleFieldChange = (key: NumericFieldKey, text: string) => {
    setValues((prev) => ({ ...prev, [key]: text }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (apiError) {
      setApiError(null);
    }
  };

  const handleAnalyse = async () => {
    if (loading) {
      return;
    }

    const nextErrors: FieldErrors = {};
    const parsed: Partial<Record<NumericFieldKey, number>> = {};

    for (const field of NUMERIC_FIELDS) {
      const check = parseNonNegativeFinite(values[field.key]);
      if (check.error || check.value === undefined) {
        nextErrors[field.key] = check.error ?? 'Invalid number.';
      } else {
        parsed[field.key] = check.value;
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setApiError(null);
      return;
    }

    setFieldErrors({});
    setApiError(null);
    setLoading(true);

    try {
      const response = await predictTransaction({
        type: selectedType,
        amount: parsed.amount as number,
        oldbalanceOrg: parsed.oldbalanceOrg as number,
        newbalanceOrig: parsed.newbalanceOrig as number,
        oldbalanceDest: parsed.oldbalanceDest as number,
        newbalanceDest: parsed.newbalanceDest as number,
      });
      setResult(response);
    } catch (error) {
      if (error instanceof ApiError) {
        setApiError(error.message);
      } else {
        setApiError('Unable to analyse this transaction right now.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setApiError(null);
    setFieldErrors({});
    setValues(INITIAL_VALUES);
  };

  const isHighRisk = result?.risk_level === 'HIGH';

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
              Check Transaction
            </AppText>
            <AppText
              weight="regular"
              style={[typography.subtitle, styles.subtitle]}
              color={colors.textSecondary}
            >
              Enter transaction details to run an AI risk check.
            </AppText>
          </View>

          {result ? (
            <View style={styles.resultSection}>
              <View
                style={[
                  styles.resultCard,
                  isHighRisk ? styles.resultCardHigh : styles.resultCardLow,
                ]}
              >
                <AppText
                  weight="medium"
                  style={typography.caption}
                  color={colors.textSecondary}
                >
                  RISK LEVEL
                </AppText>
                <AppText
                  weight="bold"
                  style={styles.riskValue}
                  color={isHighRisk ? '#A63A2B' : colors.accent}
                >
                  {result.risk_level}
                </AppText>

                <View style={styles.metricsRow}>
                  <View style={styles.metricItem}>
                    <AppText
                      weight="regular"
                      style={typography.caption}
                      color={colors.textSecondary}
                    >
                      Model prediction
                    </AppText>
                    <AppText
                      weight="semiBold"
                      style={typography.actionTitle}
                      color={colors.textPrimary}
                    >
                      {result.prediction}
                    </AppText>
                  </View>

                  <View style={styles.metricItem}>
                    <AppText
                      weight="regular"
                      style={typography.caption}
                      color={colors.textSecondary}
                    >
                      Model score
                    </AppText>
                    <AppText
                      weight="semiBold"
                      style={typography.actionTitle}
                      color={colors.textPrimary}
                    >
                      {(result.fraud_probability * 100).toFixed(2)}%
                    </AppText>
                  </View>
                </View>

                <AppText
                  weight="regular"
                  style={[typography.subtitle, styles.explanation]}
                  color={colors.textPrimary}
                >
                  {isHighRisk
                    ? 'The model flagged this transaction as high risk. Verify the recipient and transaction details independently before proceeding.'
                    : 'The model did not flag this transaction at its current threshold. This does not guarantee that the transaction is safe.'}
                </AppText>

                <View style={styles.techDetails}>
                  <AppText
                    weight="medium"
                    style={typography.caption}
                    color={colors.textSecondary}
                  >
                    Technical details
                  </AppText>
                  <AppText
                    weight="regular"
                    style={[typography.caption, styles.techText]}
                    color={colors.textSecondary}
                  >
                    Decision threshold: {result.threshold}
                  </AppText>
                </View>
              </View>

              <AppText
                weight="regular"
                style={[typography.caption, styles.disclaimer]}
                color={colors.textSecondary}
              >
                Disclaimer: This model was trained on synthetic PaySim data and
                has not been validated for real Indian UPI transactions.
              </AppText>

              <Pressable
                onPress={handleReset}
                accessibilityRole="button"
                accessibilityLabel="Check another transaction"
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
                  Check another transaction
                </AppText>
              </Pressable>
            </View>
          ) : (
            <View style={styles.form}>
              <View style={styles.fieldGroup}>
                <AppText
                  weight="medium"
                  style={styles.fieldLabel}
                  color={colors.textPrimary}
                >
                  Transaction type
                </AppText>
                <View style={styles.typeGrid}>
                  {TRANSACTION_TYPES.map((typeOption) => {
                    const selected = selectedType === typeOption;
                    return (
                      <Pressable
                        key={typeOption}
                        onPress={() => setSelectedType(typeOption)}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        style={[
                          styles.typeChip,
                          selected && styles.typeChipSelected,
                        ]}
                      >
                        <AppText
                          weight={selected ? 'semiBold' : 'medium'}
                          style={typography.caption}
                          color={selected ? colors.surface : colors.textPrimary}
                        >
                          {typeOption}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {NUMERIC_FIELDS.map((field) => {
                const errorMsg = fieldErrors[field.key];
                return (
                  <View key={field.key} style={styles.fieldGroup}>
                    <AppText
                      weight="medium"
                      style={styles.fieldLabel}
                      color={colors.textPrimary}
                    >
                      {field.label}
                    </AppText>
                    <TextInput
                      value={values[field.key]}
                      onChangeText={(text) => handleFieldChange(field.key, text)}
                      placeholder={field.placeholder}
                      placeholderTextColor={colors.textSecondary}
                      keyboardType="decimal-pad"
                      returnKeyType="next"
                      editable={!loading}
                      style={[
                        styles.input,
                        errorMsg ? styles.inputError : null,
                      ]}
                      accessibilityLabel={field.label}
                    />
                    {errorMsg ? (
                      <AppText
                        weight="regular"
                        style={[typography.caption, styles.errorText]}
                        color="#A63A2B"
                      >
                        {errorMsg}
                      </AppText>
                    ) : null}
                  </View>
                );
              })}

              {apiError ? (
                <View style={styles.errorBanner} accessibilityLiveRegion="polite">
                  <AppText
                    weight="medium"
                    style={typography.caption}
                    color="#A63A2B"
                  >
                    {apiError}
                  </AppText>
                </View>
              ) : null}

              <Pressable
                onPress={handleAnalyse}
                disabled={loading}
                accessibilityRole="button"
                accessibilityLabel="Analyse transaction"
                accessibilityState={{ disabled: loading, busy: loading }}
                style={({ pressed }) => [
                  styles.primaryButton,
                  loading && styles.primaryButtonDisabled,
                  pressed && !loading && styles.primaryButtonPressed,
                ]}
              >
                {loading ? (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator size="small" color={colors.surface} />
                    <AppText
                      weight="semiBold"
                      style={[typography.actionTitle, styles.loadingText]}
                      color={colors.surface}
                    >
                      Analysing...
                    </AppText>
                  </View>
                ) : (
                  <AppText
                    weight="semiBold"
                    style={typography.actionTitle}
                    color={colors.surface}
                  >
                    Analyse transaction
                  </AppText>
                )}
              </Pressable>
            </View>
          )}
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
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeChip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingVertical: 10,
    paddingHorizontal: 14,
    minHeight: 40,
    justifyContent: 'center',
  },
  typeChipSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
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
  errorBanner: {
    backgroundColor: '#FDF2F0',
    borderWidth: 1,
    borderColor: 'rgba(166, 58, 43, 0.25)',
    borderRadius: radii.md,
    padding: spacing.sm + 2,
  },
  primaryButton: {
    backgroundColor: colors.accent,
    borderRadius: radii.md,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  primaryButtonPressed: {
    opacity: 0.9,
  },
  primaryButtonDisabled: {
    opacity: 0.72,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    marginLeft: 2,
  },
  resultSection: {
    gap: spacing.md,
  },
  resultCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
  },
  resultCardHigh: {
    borderColor: 'rgba(166, 58, 43, 0.3)',
  },
  resultCardLow: {
    borderColor: 'rgba(70, 89, 200, 0.25)',
  },
  riskValue: {
    fontSize: 28,
    lineHeight: 34,
    marginTop: 4,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  metricItem: {
    flex: 1,
    gap: 2,
  },
  explanation: {
    marginTop: spacing.md,
  },
  techDetails: {
    marginTop: spacing.md,
    paddingTop: spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 2,
  },
  techText: {
    marginTop: 2,
  },
  disclaimer: {
    lineHeight: 19,
  },
});
