/**
 * Minimal synchronous typed event emitter. No Node/RN dependency so it works the same
 * in the app and under Jest. Listeners are called synchronously in subscription order;
 * a throwing listener never prevents the others from running.
 */
export class Emitter<T> {
  private listeners = new Set<(payload: T) => void>();

  /** Subscribe. Returns an unsubscribe function. */
  subscribe(listener: (payload: T) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Emit a payload to every current subscriber. */
  emit(payload: T): void {
    for (const listener of [...this.listeners]) {
      try {
        listener(payload);
      } catch {
        // A faulty subscriber must not break emission or the caller.
      }
    }
  }

  /** Remove all subscribers (used in tests). */
  clear(): void {
    this.listeners.clear();
  }
}
