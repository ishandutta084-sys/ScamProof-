export type UpiCheckStatus = 'invalid' | 'flagged' | 'clear';

export interface UpiCheckResult {
  status: UpiCheckStatus;
  statusLabel: string;
  headline: string;
  summary: string;
  reasons: string[];
  disclaimer: string;
}

const DISCLAIMER =
  'Format and pattern check only. ScamProof does not verify UPI ID ownership, bank registration, or guarantee that an ID is safe.';

const SCAM_KEYWORDS = [
  'refund',
  'cashback',
  'reward',
  'prize',
  'lottery',
  'kyc',
  'verify',
  'verification',
  'support',
  'helpline',
  'customercare',
  'customer',
  'care',
  'official',
  'claim',
  'bonus',
  'winner',
  'urgent',
  'unblock',
  'suspend',
  'blocked',
  'pmcare',
  'rbi',
] as const;

const BRAND_IMPERSONATION_TERMS = [
  'paytm',
  'phonepe',
  'gpay',
  'googlepay',
  'bhim',
  'amazon',
  'flipkart',
  'sbi',
  'hdfc',
  'icici',
  'axis',
] as const;

const VPA_PART_REGEX = /^[a-zA-Z0-9._-]+$/;
const HANDLE_REGEX = /^[a-zA-Z0-9]+$/;

/**
 * Evaluates a UPI ID locally for basic VPA syntax and common scam patterns.
 * Does not perform any network calls or ownership verification.
 */
export function checkUpiId(rawInput: string): UpiCheckResult {
  const input = rawInput.trim();
  const reasons: string[] = [];

  if (!input) {
    return {
      status: 'invalid',
      statusLabel: 'INVALID FORMAT',
      headline: 'No UPI ID entered',
      summary: 'Enter a UPI ID such as name@bankhandle to run a check.',
      reasons: ['The UPI ID field is empty.'],
      disclaimer: DISCLAIMER,
    };
  }

  if (/\s/.test(input)) {
    reasons.push('UPI IDs cannot contain spaces or whitespace.');
  }

  const parts = input.split('@');
  if (parts.length !== 2) {
    reasons.push(
      parts.length < 2
        ? 'Missing "@" separator. A UPI ID must follow the format name@handle.'
        : 'Contains more than one "@" symbol.'
    );
    return {
      status: 'invalid',
      statusLabel: 'INVALID FORMAT',
      headline: 'Invalid UPI ID format',
      summary: 'This input does not match the standard name@handle UPI structure.',
      reasons,
      disclaimer: DISCLAIMER,
    };
  }

  const [username, handle] = parts;
  const formatErrors: string[] = [...reasons];

  if (username.length < 2 || username.length > 256) {
    formatErrors.push('The part before "@" must be between 2 and 256 characters.');
  } else if (!VPA_PART_REGEX.test(username)) {
    formatErrors.push(
      'The part before "@" contains unsupported characters (only letters, numbers, ".", "_", "-" are typical).'
    );
  } else if (
    username.startsWith('.') ||
    username.endsWith('.') ||
    username.includes('..')
  ) {
    formatErrors.push(
      'The part before "@" cannot start or end with a dot or contain consecutive dots.'
    );
  }

  if (handle.length < 2 || handle.length > 64) {
    formatErrors.push('The bank/provider handle after "@" must be at least 2 characters.');
  } else if (handle.includes('.')) {
    formatErrors.push(
      'The handle after "@" contains a dot (e.g. ".com"), which looks like an email address rather than a standard UPI bank handle.'
    );
  } else if (!HANDLE_REGEX.test(handle)) {
    formatErrors.push(
      'The handle after "@" should contain only letters and numbers.'
    );
  }

  if (formatErrors.length > 0) {
    return {
      status: 'invalid',
      statusLabel: 'INVALID FORMAT',
      headline: 'Invalid UPI ID format',
      summary: 'This input does not match the standard UPI ID format.',
      reasons: formatErrors,
      disclaimer: DISCLAIMER,
    };
  }

  // Format is valid; now check for suspicious local patterns.
  const lowerUser = username.toLowerCase();
  const lowerHandle = handle.toLowerCase();
  const normalizedUser = lowerUser.replace(/[._-]/g, '');
  const warnings: string[] = [];

  const matchedKeywords = SCAM_KEYWORDS.filter((kw) =>
    normalizedUser.includes(kw)
  );
  if (matchedKeywords.length > 0) {
    warnings.push(
      `Contains high-risk wording commonly used in payment scams (${matchedKeywords
        .slice(0, 3)
        .join(', ')}).`
    );
  }

  const matchedBrands = BRAND_IMPERSONATION_TERMS.filter(
    (brand) => normalizedUser.includes(brand) && !lowerHandle.includes(brand)
  );
  if (matchedBrands.length > 0 && matchedKeywords.length > 0) {
    warnings.push(
      `Combines a known brand/bank name (${matchedBrands[0]}) with support or reward wording, which is a common impersonation pattern.`
    );
  }

  if (/(.)\1{4,}/.test(lowerUser)) {
    warnings.push(
      'Contains a long sequence of repeated characters, which can indicate a disposable or test handle.'
    );
  }

  if (/^(test|demo|fake|scam)/.test(normalizedUser)) {
    warnings.push('Starts with placeholder or test wording.');
  }

  if (warnings.length > 0) {
    return {
      status: 'flagged',
      statusLabel: 'PATTERN WARNING',
      headline: 'Suspicious patterns detected',
      summary:
        'The UPI ID matches standard syntax, but local rules flagged one or more warning signs. Verify the recipient independently before paying.',
      reasons: warnings,
      disclaimer: DISCLAIMER,
    };
  }

  return {
    status: 'clear',
    statusLabel: 'FORMAT VALID',
    headline: 'Valid format, no common patterns flagged',
    summary:
      'The UPI ID matches the standard name@handle structure and did not trigger local scam-pattern rules. Always confirm the recipient name in your payment app before sending money.',
    reasons: [
      'Matches the standard <name>@<handle> UPI syntax.',
      'No common refund, KYC, reward, or impersonation keywords detected.',
    ],
    disclaimer: DISCLAIMER,
  };
}
