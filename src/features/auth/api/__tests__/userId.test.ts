// Back expo-crypto with Node's real SHA-256 so the hash is deterministic and verifiable
// under Jest (the native module isn't available). `require` inside the factory is allowed
// by jest's out-of-scope rule; a top-level import is not.
jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  CryptoEncoding: { HEX: 'hex' },
  digestStringAsync: jest.fn(async (_alg: string, data: string) =>
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factory.
    require('node:crypto').createHash('sha256').update(data).digest('hex'),
  ),
}));

// eslint-disable-next-line import/first -- must follow jest.mock() above.
import { createHash } from 'node:crypto';

// eslint-disable-next-line import/first -- must follow jest.mock() above.
import { deriveUserId } from '../userId';

const PHONE_A = '+16045550123';
const PHONE_B = '+16045550199';

describe('deriveUserId', () => {
  it('is deterministic for the same phone', async () => {
    expect(await deriveUserId(PHONE_A)).toBe(await deriveUserId(PHONE_A));
  });

  it('differs between phones', async () => {
    expect(await deriveUserId(PHONE_A)).not.toBe(await deriveUserId(PHONE_B));
  });

  it('matches the salted SHA-256 contract', async () => {
    const expected = createHash('sha256')
      .update('melyn-mock-v1:' + PHONE_A)
      .digest('hex');
    expect(await deriveUserId(PHONE_A)).toBe(expected);
  });

  it('is phone-free (no raw digits leak into the id)', async () => {
    const id = await deriveUserId(PHONE_A);
    expect(id).toMatch(/^[0-9a-f]{64}$/); // 32-byte hex
    expect(id).not.toContain('6045550123');
  });
});
