import { InvalidCursorError } from '@/shared/errors/errors';

/**
 * Keyset pagination cursor. Opaque to callers: a base64-encoded JSON object carrying
 * everything needed to resume a feed deterministically.
 *
 * - `v`     schema version (currently 1)
 * - `asOf`  the feed's pinned clock (ISO string), so every page sees the same data
 * - `g`     sort group of the last item: 0 = active, 1 = expired
 * - `p`     `publishedAt` of the last item (ISO string)
 * - `id`    id of the last item (tie-breaker)
 *
 * The next page takes items whose `(g, p desc, id asc)` key is strictly after this.
 */
export interface CursorPayload {
  v: 1;
  asOf: string;
  g: 0 | 1;
  p: string;
  id: string;
}

// base64 of ASCII content. btoa/atob exist in Hermes (RN 0.74+) and Node/jsdom (tests).
function encodeBase64(input: string): string {
  return btoa(input);
}
function decodeBase64(input: string): string {
  return atob(input);
}

/** Encode a cursor payload to an opaque string. */
export function encodeCursor(payload: CursorPayload): string {
  return encodeBase64(JSON.stringify(payload));
}

/** Decode an opaque cursor. Throws {@link InvalidCursorError} if it is malformed. */
export function decodeCursor(cursor: string): CursorPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(decodeBase64(cursor));
  } catch {
    throw new InvalidCursorError();
  }
  if (!isCursorPayload(parsed)) {
    throw new InvalidCursorError();
  }
  return parsed;
}

function isCursorPayload(value: unknown): value is CursorPayload {
  if (typeof value !== 'object' || value === null) return false;
  const c = value as Record<string, unknown>;
  return (
    c.v === 1 &&
    typeof c.asOf === 'string' &&
    (c.g === 0 || c.g === 1) &&
    typeof c.p === 'string' &&
    typeof c.id === 'string'
  );
}
