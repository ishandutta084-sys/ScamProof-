export type MessageCheckStatus = 'flagged' | 'clear';

export interface MessageCheckResult {
  status: MessageCheckStatus;
  statusLabel: string;
  headline: string;
  summary: string;
  reasons: string[];
  disclaimer: string;
}

const DISCLAIMER =
  'Local pattern check only. This does not prove whether a message is fraudulent or safe. ScamProof does not open links or send your message to any server.';

interface PatternRule {
  reason: string;
  test: (normalized: string) => boolean;
}

const RULES: readonly PatternRule[] = [
  {
    reason:
      'Asks for or references sensitive credentials such as an OTP, UPI PIN, MPIN, CVV, or password.',
    test: (text) =>
      /\b(otp|pin|mpin|cvv|passcode|password|upi\s*pin|atm\s*pin)\b/i.test(text),
  },
  {
    reason:
      'Uses urgency or account-suspension threats (e.g. urgent action, KYC expiry, or blocked account) to pressure a quick response.',
    test: (text) =>
      /\b(urgent|immediately|right now|within \d+\s*(min|mins|minute|minutes|hr|hrs|hour|hours)|kyc\s*(pending|expired|update)|account\s*(blocked|suspended|deactivated|frozen)|sim\s*(blocked|deactivated)|electricity\s*(cut|disconnect|disconnected)|last\s*warning)\b/i.test(
        text
      ),
  },
  {
    reason:
      'Contains a web link, shortened URL, or APK download reference. Never tap unverified links in payment or KYC messages.',
    test: (text) =>
      /(https?:\/\/|www\.|bit\.ly|tinyurl\.com|t\.co\/|cutt\.ly|rb\.gy|\.apk\b|wa\.me\/|click\s+here|tap\s+(the\s+)?link)/i.test(
        text
      ),
  },
  {
    reason:
      'Mentions prizes, lotteries, unexpected refunds, cashback, or approving a collect request to receive money.',
    test: (text) =>
      /\b(lottery|prize|winner|won\s*(rs|inr|₹|\d)|claim\s*(now|your)|cashback|refund|reward\s*points|approve\s*(the\s*)?(collect|request|mandate)|enter\s*pin\s*to\s*receive)\b/i.test(
        text
      ),
  },
  {
    reason:
      'Mentions remote-access or screen-sharing apps (such as AnyDesk or TeamViewer), which scammers use to take control of devices.',
    test: (text) =>
      /\b(anydesk|teamviewer|quicksupport|rustdesk|screen\s*share)\b/i.test(
        text
      ),
  },
];

/**
 * Evaluates a message locally using transparent keyword and pattern rules.
 * Does not open links, make network requests, or send data to any server.
 */
export function checkMessageText(rawInput: string): MessageCheckResult {
  const input = rawInput.trim();
  const matchedReasons: string[] = [];

  for (const rule of RULES) {
    if (rule.test(input)) {
      matchedReasons.push(rule.reason);
    }
  }

  if (matchedReasons.length > 0) {
    return {
      status: 'flagged',
      statusLabel: 'WARNING SIGNS FOUND',
      headline: 'Suspicious scam patterns detected',
      summary:
        'Local rules flagged one or more warning signs commonly seen in payment scams. Do not tap links, share OTPs/PINs, or send money without verifying through an official app or number.',
      reasons: matchedReasons,
      disclaimer: DISCLAIMER,
    };
  }

  return {
    status: 'clear',
    statusLabel: 'NO COMMON PATTERNS FLAGGED',
    headline: 'No common scam patterns matched',
    summary:
      'This message did not trigger local rules for urgent threats, OTP/PIN requests, or suspicious links. Stay cautious if an unknown sender asks you to pay or approve a request.',
    reasons: [
      'No OTP, PIN, CVV, or password requests detected.',
      'No urgent account-block or KYC-suspension threats detected.',
      'No links, shortened URLs, or remote-access app mentions detected.',
    ],
    disclaimer: DISCLAIMER,
  };
}
