import { act, renderHook } from '@testing-library/react-native';

import { requestOtp, verifyOtp } from '@/features/auth/api/mockAuth';
import { logger } from '@/shared/logger/logger';

import { useLoginFlow } from '../useLoginFlow';

jest.mock('@/features/auth/api/mockAuth', () => ({
  ...jest.requireActual('@/features/auth/api/mockAuth'),
  requestOtp: jest.fn(),
  verifyOtp: jest.fn(),
}));
jest.mock('@/shared/logger/logger', () => ({
  logger: { debug: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn() },
}));

const requestOtpMock = jest.mocked(requestOtp);
const verifyOtpMock = jest.mocked(verifyOtp);
const GENERIC = 'Something went wrong. Please try again.';
const PHONE = '6045550123';

/** Everything passed to logger.error, flattened, so we can assert no PII leaked. */
function loggedText(): string {
  return JSON.stringify(jest.mocked(logger.error).mock.calls);
}

beforeEach(() => jest.clearAllMocks());

describe('useLoginFlow — unexpected errors (F-3)', () => {
  it('sendCode shows the error under the phone field and does not reject', async () => {
    requestOtpMock.mockRejectedValue(new Error(`boom ${PHONE}`));
    const { result } = await renderHook(() => useLoginFlow());
    await act(() => result.current.setPhone(PHONE));

    await act(async () => {
      await expect(result.current.sendCode()).resolves.toBeUndefined();
    });

    expect(result.current.phoneError).toBe(GENERIC);
    expect(result.current.step).toBe('phone');
    expect(result.current.isSubmitting).toBe(false);
    expect(logger.error).toHaveBeenCalledTimes(1);
    expect(loggedText()).not.toContain(PHONE);
  });

  it('resend shows the error under the code field and does not reject', async () => {
    requestOtpMock.mockResolvedValueOnce({ resendAvailableAt: Date.now() - 1 });
    const { result } = await renderHook(() => useLoginFlow());
    await act(() => result.current.setPhone(PHONE));
    await act(async () => result.current.sendCode());
    expect(result.current.step).toBe('otp');

    requestOtpMock.mockRejectedValueOnce(new Error('network'));
    await act(async () => {
      await expect(result.current.resend()).resolves.toBeUndefined();
    });

    expect(result.current.otpError).toBe(GENERIC);
    expect(result.current.isSubmitting).toBe(false);
    expect(logger.error).toHaveBeenCalledTimes(1);
  });

  it('verifyCode shows the error under the code field, logs no phone/OTP, and does not reject', async () => {
    requestOtpMock.mockResolvedValue({ resendAvailableAt: Date.now() + 30_000 });
    verifyOtpMock.mockRejectedValue(new Error('crypto unavailable 123456'));
    const { result } = await renderHook(() => useLoginFlow());
    await act(() => result.current.setPhone(PHONE));
    await act(async () => result.current.sendCode());
    await act(() => result.current.setOtp('123456'));

    await act(async () => {
      await expect(result.current.verifyCode()).resolves.toBeUndefined();
    });

    expect(result.current.otpError).toBe(GENERIC);
    expect(result.current.isSubmitting).toBe(false);
    expect(logger.error).toHaveBeenCalledTimes(1);
    expect(loggedText()).not.toContain(PHONE);
    expect(loggedText()).not.toContain('123456');
  });
});
