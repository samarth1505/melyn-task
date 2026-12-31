import * as Crypto from 'expo-crypto';

import type { E164 } from './phone';

/**
 * MOCK user id derivation.
 *
 * `userId = SHA-256('melyn-mock-v1:' + E.164)` as lowercase hex (SHARED_CONTEXT §3).
 * Deterministic, so the same phone always maps to the same per-device key — which is
 * what makes per-user read-state isolation survive logout/login (PRD F6).
 *
 * The salt namespaces this scheme so a future `v2` can't collide. The output is
 * phone-free: only the hash is ever stored or put in a query key (HLD §12).
 *
 * Limitation (documented in README): a salted SHA-256 of a 10-digit number is
 * brute-forceable, so this only works as an on-device key, never as a server identity.
 */
const SALT = 'melyn-mock-v1:';

export async function deriveUserId(e164: E164): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, SALT + e164, {
    encoding: Crypto.CryptoEncoding.HEX,
  });
}
