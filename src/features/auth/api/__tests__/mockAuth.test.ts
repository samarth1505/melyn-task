// Instant delays so the ~600 ms mock latency doesn't slow the suite.
jest.mock('@/shared/utils/sleep', () => ({ sleep: jest.fn(async () => {}) }));

// Real, deterministic SHA-256 for the derived userId (require inside factory per jest's rule).
jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  CryptoEncoding: { HEX: 'hex' },
  digestStringAsync: jest.fn(async (_alg: string, data: string) =>
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factory.
    require('node:crypto').createHash('sha256').update(data).digest('hex'),
  ),
}));

// eslint-disable-next-line import/first -- must follow jest.mock() above.
import { InvalidOtpError, MOCK_OTP, RESEND_COOLDOWN_MS, requestOtp, verifyOtp } from '../mockAuth';

const E164 = '+16045550123';
const RAW = '(604) 555-0123';
const NOW = 1_700_000_000_000;
const now = () => NOW;

describe('requestOtp', () => {
  it('returns a resend time 30 s out', async () => {
    const { resendAvailableAt } = await requestOtp(E164, now);
    expect(resendAvailableAt).toBe(NOW + RESEND_COOLDOWN_MS);
  });
});

describe('verifyOtp', () => {
  it('returns a session for the correct code', async () => {
    const session = await verifyOtp(E164, MOCK_OTP, RAW, now);
    expect(session.phoneLast4).toBe('0123');
    expect(session.userId).toMatch(/^[0-9a-f]{64}$/);
    expect(session.signedInAt).toBe(new Date(NOW).toISOString());
  });

  it('never puts the phone number in the session', async () => {
    const session = await verifyOtp(E164, MOCK_OTP, RAW, now);
    expect(JSON.stringify(session)).not.toContain('6045550123');
  });

  it('throws InvalidOtpError for a wrong code', async () => {
    await expect(verifyOtp(E164, '000000', RAW, now)).rejects.toBeInstanceOf(InvalidOtpError);
  });
});
