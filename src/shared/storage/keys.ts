/**
 * Persisted storage keys. Each is versioned (`.vN`) so a shape change can bump the
 * version and avoid rehydrating an incompatible payload. See HLD §6.6.
 */
export const STORAGE_KEYS = {
  /** SecureStore: `{ userId, phoneLast4, signedInAt }` — never the full phone. */
  session: 'melyn.session.v1',
  /** AsyncStorage: `{ byUser: { [userId]: { [noticeId]: readAtMs } } }`. */
  read: 'melyn.read.v1',
  /** AsyncStorage: dehydrated TanStack Query cache (notices feeds + refs + by-id). */
  query: 'melyn.query.v1',
  /** AsyncStorage: `{ failuresEnabled }`. */
  dev: 'melyn.dev.v1',
} as const;

/**
 * Cache buster for the persisted query cache. Bump when the persisted shape changes
 * (app version + schema version), invalidating the old dehydrated cache on rehydrate.
 */
export const QUERY_CACHE_BUSTER = 'v1-schema1';
