import React, { useRef, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  BarcodeScanningResult,
  CameraView,
  useCameraPermissions,
} from 'expo-camera';
import { ScreenContainer } from '@/components/ScreenContainer';
import { AppText } from '@/components/Typography';
import { colors, radii, spacing, typography } from '@/constants/theme';
import { parseQrPayload, QrScanAnalysis } from '@/utils/qrParser';

export default function ScanQrScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanResult, setScanResult] = useState<QrScanAnalysis | null>(null);
  const scanLockRef = useRef(false);

  const handleBarcodeScanned = (event: BarcodeScanningResult) => {
    if (scanLockRef.current) {
      return;
    }
    scanLockRef.current = true;
    const analysis = parseQrPayload(event.data ?? '');
    setScanResult(analysis);
  };

  const handleScanAgain = () => {
    scanLockRef.current = false;
    setScanResult(null);
  };

  // Result view after a QR code has been scanned
  if (scanResult) {
    const isUpi = scanResult.kind === 'upi';
    const isWarning =
      !isUpi ||
      scanResult.upiResult.status === 'flagged' ||
      scanResult.upiResult.status === 'invalid';

    return (
      <ScreenContainer style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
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
              QR Scan Result
            </AppText>
          </View>

          <View style={styles.resultSection}>
            {isUpi ? (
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
                  {scanResult.upiResult.statusLabel}
                </AppText>

                <AppText
                  weight="semiBold"
                  style={styles.resultHeadline}
                  color={colors.textPrimary}
                >
                  {scanResult.upiResult.headline}
                </AppText>

                <View style={styles.metaBox}>
                  <AppText
                    weight="medium"
                    style={typography.caption}
                    color={colors.textSecondary}
                  >
                    Payee UPI ID
                  </AppText>
                  <AppText
                    weight="semiBold"
                    style={typography.actionTitle}
                    color={colors.textPrimary}
                  >
                    {scanResult.payeeUpiId}
                  </AppText>

                  {scanResult.payeeName ? (
                    <AppText
                      weight="regular"
                      style={[typography.caption, styles.metaSub]}
                      color={colors.textSecondary}
                    >
                      Encoded name: {scanResult.payeeName}
                    </AppText>
                  ) : null}

                  {scanResult.amount ? (
                    <AppText
                      weight="regular"
                      style={[typography.caption, styles.metaSub]}
                      color={colors.textSecondary}
                    >
                      Encoded amount: {scanResult.amount}
                    </AppText>
                  ) : null}
                </View>

                <AppText
                  weight="regular"
                  style={[typography.subtitle, styles.resultSummary]}
                  color={colors.textSecondary}
                >
                  {scanResult.upiResult.summary}
                </AppText>

                <View style={styles.reasonsBox}>
                  <AppText
                    weight="medium"
                    style={typography.caption}
                    color={colors.textSecondary}
                  >
                    Reasons
                  </AppText>
                  {scanResult.upiResult.reasons.map((reason, idx) => (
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
            ) : (
              <View style={[styles.resultCard, styles.resultCardWarn]}>
                <AppText
                  weight="medium"
                  style={typography.caption}
                  color="#A63A2B"
                >
                  UNSUPPORTED QR
                </AppText>
                <AppText
                  weight="semiBold"
                  style={styles.resultHeadline}
                  color={colors.textPrimary}
                >
                  Cannot check this QR code
                </AppText>
                <AppText
                  weight="regular"
                  style={[typography.subtitle, styles.resultSummary]}
                  color={colors.textSecondary}
                >
                  {scanResult.reason}
                </AppText>
              </View>
            )}

            <View style={styles.rawCard}>
              <AppText
                weight="medium"
                style={typography.caption}
                color={colors.textSecondary}
              >
                Decoded QR content
              </AppText>
              <AppText
                weight="regular"
                style={[typography.caption, styles.rawText]}
                color={colors.textPrimary}
                selectable
              >
                {scanResult.rawData || '(Empty)'}
              </AppText>
            </View>

            <AppText
              weight="regular"
              style={[typography.caption, styles.disclaimer]}
              color={colors.textSecondary}
            >
              {isUpi
                ? scanResult.upiResult.disclaimer
                : 'ScamProof does not open scanned links, initiate payments, or verify QR code ownership.'}
            </AppText>

            <Pressable
              onPress={handleScanAgain}
              accessibilityRole="button"
              accessibilityLabel="Scan again"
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
                Scan again
              </AppText>
            </Pressable>
          </View>
        </ScrollView>
      </ScreenContainer>
    );
  }

  // Permission prompt or denied state (requests permission only when user taps)
  if (!permission || !permission.granted) {
    const isDenied = Boolean(permission && !permission.granted);
    const canAskAgain = permission?.canAskAgain ?? true;

    return (
      <ScreenContainer>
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
            Scan QR
          </AppText>
          <AppText
            weight="regular"
            style={[typography.subtitle, styles.subtitle]}
            color={colors.textSecondary}
          >
            {isDenied
              ? 'Camera permission is needed to scan payment QR codes. ScamProof never initiates payments or opens links automatically.'
              : 'Allow camera access to scan a payment QR code and check the payee UPI ID.'}
          </AppText>
        </View>

        <View style={styles.permissionCard}>
          <AppText
            weight="medium"
            style={typography.actionTitle}
            color={colors.textPrimary}
          >
            {isDenied ? 'Camera access denied' : 'Camera access required'}
          </AppText>
          <AppText
            weight="regular"
            style={[typography.caption, styles.permissionNote]}
            color={colors.textSecondary}
          >
            {isDenied && !canAskAgain
              ? 'Permission was permanently denied. Open Android app settings to enable camera access, or go back.'
              : 'Tap below to grant camera permission when you are ready to scan.'}
          </AppText>

          {isDenied && !canAskAgain ? (
            <Pressable
              onPress={() => Linking.openSettings()}
              accessibilityRole="button"
              accessibilityLabel="Open settings"
              style={({ pressed }) => [
                styles.primaryButton,
                styles.permissionButton,
                pressed && styles.primaryButtonPressed,
              ]}
            >
              <AppText
                weight="semiBold"
                style={typography.actionTitle}
                color={colors.surface}
              >
                Open settings
              </AppText>
            </Pressable>
          ) : (
            <Pressable
              onPress={requestPermission}
              accessibilityRole="button"
              accessibilityLabel="Allow camera access"
              style={({ pressed }) => [
                styles.primaryButton,
                styles.permissionButton,
                pressed && styles.primaryButtonPressed,
              ]}
            >
              <AppText
                weight="semiBold"
                style={typography.actionTitle}
                color={colors.surface}
              >
                Allow camera access
              </AppText>
            </Pressable>
          )}
        </View>
      </ScreenContainer>
    );
  }

  // Active camera scanner
  return (
    <ScreenContainer style={styles.container}>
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

      <View style={styles.scannerHeader}>
        <AppText
          weight="semiBold"
          style={typography.greeting}
          color={colors.textPrimary}
        >
          Scan QR
        </AppText>
        <AppText
          weight="regular"
          style={[typography.caption, styles.subtitle]}
          color={colors.textSecondary}
        >
          Point your camera at a UPI payment QR code.
        </AppText>
      </View>

      <View style={styles.cameraFrame}>
        <CameraView
          style={styles.camera}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={handleBarcodeScanned}
        />
        <View style={styles.viewfinderOverlay} pointerEvents="none">
          <View style={styles.viewfinderBox} />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: spacing.lg,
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
  scannerHeader: {
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  subtitle: {
    marginTop: spacing.xs + 2,
  },
  cameraFrame: {
    flex: 1,
    minHeight: 340,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  camera: {
    flex: 1,
  },
  viewfinderOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewfinderBox: {
    width: 220,
    height: 220,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.85)',
  },
  permissionCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
  },
  permissionNote: {
    marginTop: spacing.xs + 2,
    lineHeight: 19,
  },
  permissionButton: {
    marginTop: spacing.md,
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
  metaBox: {
    marginTop: spacing.md,
    paddingTop: spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 2,
  },
  metaSub: {
    marginTop: 2,
  },
  resultSummary: {
    marginTop: spacing.md,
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
  rawCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: 4,
  },
  rawText: {
    lineHeight: 19,
  },
  disclaimer: {
    lineHeight: 19,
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
});
