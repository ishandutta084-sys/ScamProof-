import { checkUpiId, UpiCheckResult } from '@/utils/upiCheck';

export type QrScanAnalysis =
  | {
      kind: 'upi';
      rawData: string;
      payeeUpiId: string;
      payeeName?: string;
      amount?: string;
      upiResult: UpiCheckResult;
    }
  | {
      kind: 'unsupported';
      rawData: string;
      reason: string;
    };

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, ' '));
  } catch {
    return value;
  }
}

function parseQueryParams(queryString: string): Record<string, string> {
  const params: Record<string, string> = {};
  if (!queryString) {
    return params;
  }
  for (const pair of queryString.split('&')) {
    if (!pair) continue;
    const eqIdx = pair.indexOf('=');
    if (eqIdx === -1) {
      params[safeDecode(pair).toLowerCase()] = '';
    } else {
      const key = safeDecode(pair.slice(0, eqIdx)).toLowerCase();
      const val = safeDecode(pair.slice(eqIdx + 1)).trim();
      if (key) {
        params[key] = val;
      }
    }
  }
  return params;
}

/**
 * Parses a scanned QR payload locally.
 * - Extracts the payee UPI ID (pa) from upi://pay?... payloads and runs checkUpiId.
 * - Marks non-UPI or malformed payloads as unsupported without opening links.
 */
export function parseQrPayload(rawInput: string): QrScanAnalysis {
  const rawData = rawInput.trim();

  if (!rawData) {
    return {
      kind: 'unsupported',
      rawData: '',
      reason: 'The scanned QR code was empty and cannot be checked.',
    };
  }

  const lower = rawData.toLowerCase();
  if (!lower.startsWith('upi://')) {
    return {
      kind: 'unsupported',
      rawData,
      reason:
        'This is not a UPI payment QR code. ScamProof currently checks only upi://pay QR codes and will not open external links.',
    };
  }

  const qIdx = rawData.indexOf('?');
  const schemePath = (qIdx === -1 ? rawData : rawData.slice(0, qIdx)).toLowerCase();
  if (schemePath !== 'upi://pay') {
    return {
      kind: 'unsupported',
      rawData,
      reason:
        'This UPI QR type is not supported for checking. ScamProof currently checks upi://pay QR codes only.',
    };
  }

  if (qIdx === -1 || qIdx === rawData.length - 1) {
    return {
      kind: 'unsupported',
      rawData,
      reason:
        'Malformed UPI QR code: missing payment parameters, so no payee UPI ID could be extracted.',
    };
  }

  const params = parseQueryParams(rawData.slice(qIdx + 1));
  const payeeUpiId = params.pa?.trim() ?? '';

  if (!payeeUpiId) {
    return {
      kind: 'unsupported',
      rawData,
      reason:
        'Malformed UPI QR code: missing the payee UPI ID ("pa") parameter.',
    };
  }

  const payeeName = params.pn || undefined;
  const amount = params.am || undefined;
  const upiResult = checkUpiId(payeeUpiId);

  return {
    kind: 'upi',
    rawData,
    payeeUpiId,
    payeeName,
    amount,
    upiResult,
  };
}
