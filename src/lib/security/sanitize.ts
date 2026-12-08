const EMAIL_REGEX =
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

// Matches international (+91 98765-43210), US ((555) 123-4567), and 10-digit numbers
const PHONE_REGEX =
  /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}|\b\d{5}[\s.-]?\d{5}\b)/g;

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/i,
  /disregard\s+(all\s+)?(previous|prior|above)/i,
  /system\s*prompt/i,
  /you\s+are\s+now\s+/i,
  /reveal\s+(your\s+)?(api\s+key|secret|instructions|prompt)/i,
  /<\s*\/?\s*UNTRUSTED_/i,
];

/**
 * Redacts emails and phone numbers from user-supplied text before sending to an LLM.
 */
export function redactPii(text: string): string {
  if (!text) return "";
  return text
    .replace(EMAIL_REGEX, "[EMAIL_REDACTED]")
    .replace(PHONE_REGEX, "[PHONE_REDACTED]");
}

/**
 * Detects common prompt-injection phrases (for auditing/telemetry).
 */
export function containsPromptInjection(text: string): boolean {
  if (!text) return false;
  return INJECTION_PATTERNS.some((rx) => rx.test(text));
}

/**
 * Escapes delimiter tags inside untrusted text and wraps it in clear boundaries
 * so the LLM treats it strictly as data.
 */
export function wrapAsUntrustedData(label: string, text: string): string {
  const safeLabel = label.replace(/[^A-Z0-9_]/gi, "_").toUpperCase();
  const neutralized = text
    .replace(/<\/?UNTRUSTED_[A-Z0-9_]+>/gi, "[TAG_REMOVED]")
    .trim();
  return `<UNTRUSTED_${safeLabel}>\n${neutralized}\n</UNTRUSTED_${safeLabel}>`;
}

/**
 * Normalizes whitespace and caps string length safely.
 */
export function normalizeAndCap(text: string, maxLen: number): string {
  return text.trim().slice(0, maxLen);
}
