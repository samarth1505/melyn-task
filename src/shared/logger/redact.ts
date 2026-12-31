/**
 * Redact sensitive keys from a structured log payload. Callers must never log PII in
 * the first place; this is a defence-in-depth backstop.
 *
 * Masks these keys anywhere in the object graph: `phone`, `otp`, `code`, `e164`.
 */
const SENSITIVE_KEYS = new Set(['phone', 'otp', 'code', 'e164']);

const REDACTED = '[redacted]';

export function redact<T>(value: T): T {
  return redactInner(value, new WeakSet()) as T;
}

function redactInner(value: unknown, seen: WeakSet<object>): unknown {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (seen.has(value)) {
    return '[circular]';
  }
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => redactInner(item, seen));
  }

  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value)) {
    out[key] = SENSITIVE_KEYS.has(key) ? REDACTED : redactInner(val, seen);
  }
  return out;
}
