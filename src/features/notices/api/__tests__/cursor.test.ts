import { InvalidCursorError } from '@/shared/errors/errors';

import { type CursorPayload, decodeCursor, encodeCursor } from '../cursor';

describe('cursor', () => {
  it('round-trips a payload', () => {
    const payload: CursorPayload = {
      v: 1,
      asOf: '2026-12-31T00:00:00.000Z',
      g: 0,
      p: '2026-12-27T06:00:00Z',
      id: 'ntc_0004',
    };
    expect(decodeCursor(encodeCursor(payload))).toEqual(payload);
  });

  it('produces an opaque (non-plaintext) string', () => {
    const encoded = encodeCursor({ v: 1, asOf: NOW, g: 1, p: NOW, id: 'ntc_0001' });
    expect(encoded).not.toContain('ntc_0001');
    expect(encoded).not.toContain('asOf');
  });

  it('throws InvalidCursorError on non-base64 garbage', () => {
    expect(() => decodeCursor('@@@not-base64@@@')).toThrow(InvalidCursorError);
  });

  it('throws InvalidCursorError on base64 of non-cursor JSON', () => {
    expect(() => decodeCursor(btoa(JSON.stringify({ hello: 'world' })))).toThrow(
      InvalidCursorError,
    );
  });

  it('throws InvalidCursorError on a wrong schema version', () => {
    expect(() => decodeCursor(btoa(JSON.stringify({ v: 2, asOf: NOW, g: 0, p: NOW, id: 'x' })))).toThrow(
      InvalidCursorError,
    );
  });
});

const NOW = '2026-12-31T00:00:00.000Z';
