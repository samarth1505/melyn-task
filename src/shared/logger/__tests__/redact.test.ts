import { redact } from '../redact';

describe('redact', () => {
  it('masks sensitive keys at any depth', () => {
    const input = {
      userId: 'u1',
      phone: '+15555550123',
      nested: { otp: '123456', code: '000000', e164: '+1555', keep: 'ok' },
      list: [{ phone: '555' }],
    };
    expect(redact(input)).toEqual({
      userId: 'u1',
      phone: '[redacted]',
      nested: { otp: '[redacted]', code: '[redacted]', e164: '[redacted]', keep: 'ok' },
      list: [{ phone: '[redacted]' }],
    });
  });

  it('leaves non-sensitive primitives untouched', () => {
    expect(redact({ op: 'listNotices', durationMs: 42, outcome: 'success' })).toEqual({
      op: 'listNotices',
      durationMs: 42,
      outcome: 'success',
    });
  });

  it('does not mutate the original object', () => {
    const input = { phone: '555' };
    redact(input);
    expect(input.phone).toBe('555');
  });

  it('handles circular references without throwing', () => {
    const input: Record<string, unknown> = { a: 1 };
    input.self = input;
    expect(() => redact(input)).not.toThrow();
  });
});
