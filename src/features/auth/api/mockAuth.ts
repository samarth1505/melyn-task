import type { Session } from '@/features/auth/state/sessionStore';
import { sleep } from '@/shared/utils/sleep';

import { last4, toE164, type E164 } from './phone';
import { deriveUserId } from './userId';

/**
 * MOCK authentication (HLD §6.5, PRD F6). There is no backend: this stands in for an
 * SMS OTP provider so the app can be demoed end-to-end. Everything here is labelled MOCK.
 */

/** The only code that verifies. Shown in the UI hint so reviewers can sign in. */
export const MOCK_OTP = '123456';

/** How long `requestOtp` pretends to take (ms). */
const REQUEST_DELAY_MS = 600;

/** Resend cooldown (ms) — the UI counts this down before re-enabling "Resend". */
export const RESEND_COOLDOWN_MS = 30_000;

/** Thrown by {@link verifyOtp} when the submitted code is wrong. */
export class InvalidOtpError extends Error {
  readonly kind = 'invalid-otp';
  constructor(message = 'That code is incorrect.') {
    super(message);
    this.name = 'InvalidOtpError';
  }
}

/** Result of requesting a code: when "Resend" becomes available again (epoch ms). */
export interface RequestOtpResult {
  resendAvailableAt: number;
}

/**
 * Pretend to send an OTP to `e164`. Resolves after ~600 ms with the next allowed resend
 * time. Never logs the number.
 *
 * @param now injectable clock (defaults to `Date.now`) so tests stay deterministic.
 */
export async function requestOtp(
  e164: E164,
  now: () => number = Date.now,
): Promise<RequestOtpResult> {
  await sleep(REQUEST_DELAY_MS);
  return { resendAvailableAt: now() + RESEND_COOLDOWN_MS };
}

/**
 * Verify `code` for `e164`. Resolves to a {@link Session} on the mock OTP, otherwise
 * throws {@link InvalidOtpError}. The session carries only `userId` + `phoneLast4`.
 *
 * `phoneInput` is the raw user input used to derive `phoneLast4` for the hint; it is
 * never stored beyond those 4 digits.
 */
export async function verifyOtp(
  e164: E164,
  code: string,
  phoneInput: string,
  now: () => number = Date.now,
): Promise<Session> {
  if (code !== MOCK_OTP) {
    throw new InvalidOtpError();
  }
  const userId = await deriveUserId(e164);
  return {
    userId,
    phoneLast4: last4(phoneInput),
    signedInAt: new Date(now()).toISOString(),
  };
}

/** Re-export so callers get E.164 normalisation from one auth entry point. */
export { toE164 };
