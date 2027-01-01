/**
 * MOCK phone-number handling for the NANP (North American Numbering Plan).
 *
 * The app is fixed to +1 (SHARED_CONTEXT §3). These helpers never touch the network and
 * hold no state — the full number lives only in Login screen memory (HLD §12), so nothing
 * here logs or persists it.
 */

/** Normalised E.164 phone, e.g. `+15555550123`. A branded string to discourage misuse. */
export type E164 = string;

/** 10 raw NANP digits (no country code), e.g. `5555550123`. */
const NANP_10 = /^[2-9]\d{2}[2-9]\d{6}$/;

/** Strip every non-digit from arbitrary user input. */
export function digitsOnly(input: string): string {
  return input.replace(/\D+/g, '');
}

/**
 * Reduce input to its 10 NANP digits, tolerating a leading country-code `1`.
 * Returns `null` when the input can't be a 10-digit NANP number.
 */
export function toNanp10(input: string): string | null {
  const digits = dropCountryCode(digitsOnly(input));
  return digits.length === 10 ? digits : null;
}

/** Accept an optional leading country code "1" (e.g. pasted "1 (555) 555-0123"). */
function dropCountryCode(digits: string): string {
  return digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
}

/** True when `input` is a valid NANP number (area + exchange codes start 2–9). */
export function isValidPhone(input: string): boolean {
  const ten = toNanp10(input);
  return ten !== null && NANP_10.test(ten);
}

/**
 * Normalise valid input to E.164 (`+1XXXXXXXXXX`). Throws on invalid input, so call
 * {@link isValidPhone} first (the Login screen validates before submit).
 */
export function toE164(input: string): E164 {
  const ten = toNanp10(input);
  if (ten === null || !NANP_10.test(ten)) {
    throw new Error('Invalid NANP phone number');
  }
  return `+1${ten}`;
}

/** Last 4 digits, for the non-PII "signed in as …" hint stored in the session. */
export function last4(input: string): string {
  const ten = toNanp10(input);
  return ten ? ten.slice(-4) : '';
}

/**
 * Progressive display mask for the phone field as the user types: `(555) 555-0123`.
 * Formats whatever digits are present so far; ignores anything past 10 digits, and drops a
 * leading country-code `1` from a pasted/autofilled 11-digit number (same rule as `toNanp10`).
 */
export function formatPhoneMask(input: string): string {
  const d = dropCountryCode(digitsOnly(input)).slice(0, 10);
  const area = d.slice(0, 3);
  const prefix = d.slice(3, 6);
  const line = d.slice(6, 10);
  if (d.length <= 3) return area;
  if (d.length <= 6) return `(${area}) ${prefix}`;
  return `(${area}) ${prefix}-${line}`;
}
