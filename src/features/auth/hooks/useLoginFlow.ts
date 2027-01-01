import { useCallback, useEffect, useState } from 'react';

import { InvalidOtpError, requestOtp, verifyOtp } from '@/features/auth/api/mockAuth';
import { formatPhoneMask, isValidPhone, toE164 } from '@/features/auth/api/phone';
import { useSessionStore } from '@/features/auth/state/sessionStore';
import { logger } from '@/shared/logger/logger';

/** Two-step MOCK login flow (phone → OTP), driven by the Login screen (HLD §6.5). */
type Step = 'phone' | 'otp';

const OTP_LENGTH = 6;
const GENERIC_ERROR = 'Something went wrong. Please try again.';

/** Ceil-divide remaining ms to whole seconds for the resend countdown display. */
function secondsLeft(resendAvailableAt: number | null, nowMs: number): number {
  if (resendAvailableAt === null) return 0;
  return Math.max(0, Math.ceil((resendAvailableAt - nowMs) / 1000));
}

/** Error class name only: messages could echo input, so they are never logged. */
function errorName(error: unknown): string {
  return error instanceof Error ? error.name : typeof error;
}

/**
 * Owns the entire login flow state machine: the two steps, inline validation, the
 * submit/resend async calls, and the 30 s resend countdown.
 *
 * Privacy (HLD §12): the full phone number lives only in this hook's state (component
 * memory). It is never logged, persisted, or placed in a query key. Only `userId` and
 * the last 4 digits reach the session on success.
 *
 * Lives in `hooks/` (not `api/` or `screens/`) so the screen can consume it while the
 * ESLint layer rule keeps `api/` out of the UI.
 */
export function useLoginFlow() {
  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhoneRaw] = useState('');
  const [otp, setOtpRaw] = useState('');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendAvailableAt, setResendAvailableAt] = useState<number | null>(null);

  // Drives a per-second re-render while the resend cooldown is counting down.
  const [nowMs, setNowMs] = useState(() => Date.now());
  const seconds = secondsLeft(resendAvailableAt, nowMs);
  const canResend = step === 'otp' && seconds === 0;

  useEffect(() => {
    if (resendAvailableAt === null) return;
    if (nowMs >= resendAvailableAt) return;
    const t = setInterval(() => setNowMs(Date.now()), 500);
    return () => clearInterval(t);
  }, [resendAvailableAt, nowMs]);

  const setPhone = useCallback((input: string) => {
    // Store what the field shows (masked, at most 10 digits). Keeping the raw text meant a digit
    // typed past the tenth was hidden by the mask but still counted, so "Send code" rejected a
    // number that looked valid.
    setPhoneRaw(formatPhoneMask(input));
    setPhoneError(null);
  }, []);

  const setOtp = useCallback((input: string) => {
    // Digits only, capped at 6 — matches the one-time-code input.
    setOtpRaw(input.replace(/\D+/g, '').slice(0, OTP_LENGTH));
    setOtpError(null);
  }, []);

  const startCooldown = useCallback((resendAt: number) => {
    setResendAvailableAt(resendAt);
    setNowMs(Date.now());
  }, []);

  const sendCode = useCallback(async () => {
    if (!isValidPhone(phone)) {
      setPhoneError('Enter a valid 10-digit US or Canadian phone number.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { resendAvailableAt: resendAt } = await requestOtp(toE164(phone));
      setStep('otp');
      setOtpRaw('');
      setOtpError(null);
      startCooldown(resendAt);
    } catch (error) {
      // Phone step: the error belongs under the phone field. Never log the number.
      logger.error('login: sendCode failed', { errorName: errorName(error) });
      setPhoneError(GENERIC_ERROR);
    } finally {
      setIsSubmitting(false);
    }
  }, [phone, startCooldown]);

  const resend = useCallback(async () => {
    if (!canResend || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const { resendAvailableAt: resendAt } = await requestOtp(toE164(phone));
      // A fresh code is on its way: clear any stale input and wrong-code error.
      setOtpRaw('');
      setOtpError(null);
      startCooldown(resendAt);
    } catch (error) {
      logger.error('login: resend failed', { errorName: errorName(error) });
      setOtpError(GENERIC_ERROR);
    } finally {
      setIsSubmitting(false);
    }
  }, [phone, canResend, isSubmitting, startCooldown]);

  const verifyCode = useCallback(async () => {
    if (otp.length !== OTP_LENGTH) {
      setOtpError('Enter the 6-digit code.');
      return;
    }
    setIsSubmitting(true);
    try {
      const session = await verifyOtp(toE164(phone), otp, phone);
      // Store access outside render goes through getState() (SHARED_CONTEXT §5.4).
      useSessionStore.getState().signIn(session);
    } catch (error) {
      if (error instanceof InvalidOtpError) {
        setOtpError(error.message);
        setOtpRaw('');
      } else {
        logger.error('login: verifyCode failed', { errorName: errorName(error) });
        setOtpError(GENERIC_ERROR);
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [phone, otp]);

  const changeNumber = useCallback(() => {
    setStep('phone');
    setOtpRaw('');
    setOtpError(null);
    setResendAvailableAt(null);
  }, []);

  return {
    step,
    phone,
    phoneMask: formatPhoneMask(phone),
    otp,
    phoneError,
    otpError,
    isSubmitting,
    secondsUntilResend: seconds,
    canResend,
    otpLength: OTP_LENGTH,
    setPhone,
    setOtp,
    sendCode,
    resend,
    verifyCode,
    changeNumber,
  };
}
