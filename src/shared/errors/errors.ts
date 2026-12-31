/**
 * Typed API errors. UI branches on the `kind` discriminator, never on `message` text,
 * so copy changes don't break error handling.
 */

/** Discriminator for every error the API can throw. */
export type ApiErrorKind = 'network' | 'not-found' | 'invalid-cursor';

/** Base class for all errors surfaced by the notices API. */
export abstract class ApiError extends Error {
  abstract readonly kind: ApiErrorKind;

  constructor(message: string) {
    super(message);
    // Restore the prototype chain under transpilation to ES5-ish targets.
    this.name = new.target.name;
  }
}

/** Injected/simulated network failure (the ~1-in-5 failures, offline, timeouts). */
export class NetworkError extends ApiError {
  readonly kind = 'network';

  constructor(message = 'Network request failed') {
    super(message);
  }
}

/** The requested notice does not exist, or is future-dated (not yet visible). */
export class NotFoundError extends ApiError {
  readonly kind = 'not-found';

  constructor(message = 'Notice not found') {
    super(message);
  }
}

/** A pagination cursor could not be decoded (corrupt or from an incompatible version). */
export class InvalidCursorError extends ApiError {
  readonly kind = 'invalid-cursor';

  constructor(message = 'Invalid cursor') {
    super(message);
  }
}

/** Type guard: is this an {@link ApiError} with a known `kind`? */
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
