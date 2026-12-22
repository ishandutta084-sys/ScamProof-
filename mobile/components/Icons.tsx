import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/Typography';
import { colors } from '@/constants/theme';

export type ActionIconName = 'qr' | 'upi' | 'message' | 'transaction';

interface IconProps {
  color?: string;
}

/**
 * Minimal monochrome icon set built with pure View geometry so no extra
 * icon/SVG packages are required.
 */
export function ActionIcon({
  name,
  color = colors.textPrimary,
}: {
  name: ActionIconName;
  color?: string;
}) {
  switch (name) {
    case 'qr':
      return <QrIcon color={color} />;
    case 'upi':
      return <UpiIcon color={color} />;
    case 'message':
      return <MessageIcon color={color} />;
    case 'transaction':
      return <TransactionIcon color={color} />;
  }
}

function QrIcon({ color = colors.textPrimary }: IconProps) {
  return (
    <View style={styles.box}>
      <View style={[styles.corner, styles.tl, { borderColor: color }]} />
      <View style={[styles.corner, styles.tr, { borderColor: color }]} />
      <View style={[styles.corner, styles.bl, { borderColor: color }]} />
      <View style={[styles.corner, styles.br, { borderColor: color }]} />
      <View style={[styles.qrCenter, { backgroundColor: color }]} />
    </View>
  );
}

function UpiIcon({ color = colors.textPrimary }: IconProps) {
  return (
    <View style={[styles.box, styles.upiCircle, { borderColor: color }]}>
      <AppText weight="medium" style={styles.upiGlyph} color={color}>
        @
      </AppText>
    </View>
  );
}

function MessageIcon({ color = colors.textPrimary }: IconProps) {
  return (
    <View style={styles.box}>
      <View style={[styles.bubble, { borderColor: color }]}>
        <View style={[styles.msgLineLong, { backgroundColor: color }]} />
        <View style={[styles.msgLineShort, { backgroundColor: color }]} />
      </View>
    </View>
  );
}

function TransactionIcon({ color = colors.textPrimary }: IconProps) {
  return (
    <View style={styles.box}>
      <View style={styles.txRowTop}>
        <View style={[styles.txLine, { backgroundColor: color }]} />
        <View style={[styles.txTipRight, { borderColor: color }]} />
      </View>
      <View style={styles.txRowBottom}>
        <View style={[styles.txTipLeft, { borderColor: color }]} />
        <View style={[styles.txLine, { backgroundColor: color }]} />
      </View>
    </View>
  );
}

export function SettingsIcon({ color = colors.textSecondary }: IconProps) {
  return (
    <View style={styles.settingsBox}>
      <View style={[styles.settingsRing, { borderColor: color }]} />
      <View style={[styles.tickV, styles.tickTop, { backgroundColor: color }]} />
      <View style={[styles.tickV, styles.tickBottom, { backgroundColor: color }]} />
      <View style={[styles.tickH, styles.tickLeft, { backgroundColor: color }]} />
      <View style={[styles.tickH, styles.tickRight, { backgroundColor: color }]} />
    </View>
  );
}

export function ChevronRightIcon({ color = colors.textSecondary }: IconProps) {
  return <View style={[styles.chevron, { borderColor: color }]} />;
}

const styles = StyleSheet.create({
  box: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // QR brackets
  corner: {
    position: 'absolute',
    width: 6,
    height: 6,
  },
  tl: {
    top: 1,
    left: 1,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderTopLeftRadius: 2,
  },
  tr: {
    top: 1,
    right: 1,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    borderTopRightRadius: 2,
  },
  bl: {
    bottom: 1,
    left: 1,
    borderBottomWidth: 1.5,
    borderLeftWidth: 1.5,
    borderBottomLeftRadius: 2,
  },
  br: {
    bottom: 1,
    right: 1,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
    borderBottomRightRadius: 2,
  },
  qrCenter: {
    width: 4,
    height: 4,
    borderRadius: 1,
  },
  // UPI @ badge
  upiCircle: {
    borderWidth: 1.5,
    borderRadius: 10,
  },
  upiGlyph: {
    fontSize: 11,
    lineHeight: 13,
    marginTop: -1,
  },
  // Message bubble
  bubble: {
    width: 18,
    height: 15,
    borderWidth: 1.5,
    borderRadius: 4,
    paddingHorizontal: 3,
    justifyContent: 'center',
    gap: 2.5,
  },
  msgLineLong: {
    height: 1.5,
    width: 9,
    borderRadius: 1,
  },
  msgLineShort: {
    height: 1.5,
    width: 6,
    borderRadius: 1,
  },
  // Transaction arrows
  txRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  txRowBottom: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  txLine: {
    width: 12,
    height: 1.5,
    borderRadius: 1,
  },
  txTipRight: {
    width: 5,
    height: 5,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    transform: [{ rotate: '45deg' }],
    marginLeft: -4,
  },
  txTipLeft: {
    width: 5,
    height: 5,
    borderBottomWidth: 1.5,
    borderLeftWidth: 1.5,
    transform: [{ rotate: '45deg' }],
    marginRight: -4,
  },
  // Subtle settings gear
  settingsBox: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsRing: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    borderWidth: 1.5,
  },
  tickV: {
    position: 'absolute',
    width: 1.5,
    height: 3,
    borderRadius: 1,
  },
  tickH: {
    position: 'absolute',
    width: 3,
    height: 1.5,
    borderRadius: 1,
  },
  tickTop: { top: 2 },
  tickBottom: { bottom: 2 },
  tickLeft: { left: 2 },
  tickRight: { right: 2 },
  // Subtle right chevron
  chevron: {
    width: 7,
    height: 7,
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    transform: [{ rotate: '-45deg' }],
  },
});
