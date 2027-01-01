import { digitsOnly, formatPhoneMask, isValidPhone, last4, toE164, toNanp10 } from '../phone';

describe('phone — normalisation', () => {
  it('strips non-digits', () => {
    expect(digitsOnly('+1 (604) 555-0123')).toBe('16045550123');
  });

  it('reduces formatted input to 10 NANP digits', () => {
    expect(toNanp10('(604) 555-0123')).toBe('6045550123');
  });

  it('tolerates a leading country-code 1', () => {
    expect(toNanp10('1 604 555 0123')).toBe('6045550123');
    expect(toNanp10('+16045550123')).toBe('6045550123');
  });

  it('rejects wrong-length input', () => {
    expect(toNanp10('555-0123')).toBeNull(); // 7 digits
    expect(toNanp10('26045550123')).toBeNull(); // 11 digits not starting with 1
  });

  it('normalises valid input to E.164', () => {
    expect(toE164('(604) 555-0123')).toBe('+16045550123');
    expect(toE164('1-604-555-0123')).toBe('+16045550123');
  });

  it('throws on invalid input in toE164', () => {
    expect(() => toE164('123')).toThrow();
  });

  it('takes the last 4 digits for the session hint', () => {
    expect(last4('(604) 555-0123')).toBe('0123');
    expect(last4('nonsense')).toBe('');
  });
});

describe('phone — validation (NANP)', () => {
  it('accepts a well-formed number', () => {
    expect(isValidPhone('6045550123')).toBe(true);
    expect(isValidPhone('(604) 555-0123')).toBe(true);
    expect(isValidPhone('1 604 555 0123')).toBe(true);
  });

  it('rejects an area code starting with 0 or 1', () => {
    expect(isValidPhone('1045550123')).toBe(false);
    expect(isValidPhone('0045550123')).toBe(false);
  });

  it('rejects an exchange code starting with 0 or 1', () => {
    expect(isValidPhone('6041550123')).toBe(false);
    expect(isValidPhone('6040550123')).toBe(false);
  });

  it('rejects too few / too many digits', () => {
    expect(isValidPhone('60455501')).toBe(false);
    expect(isValidPhone('604555012345')).toBe(false);
  });
});

describe('phone — display mask', () => {
  it('formats progressively as digits arrive', () => {
    expect(formatPhoneMask('6')).toBe('6');
    expect(formatPhoneMask('604')).toBe('604');
    expect(formatPhoneMask('604555')).toBe('(604) 555');
    expect(formatPhoneMask('6045550123')).toBe('(604) 555-0123');
  });

  it('drops a leading country-code 1 from pasted/autofilled input', () => {
    expect(formatPhoneMask('+1 (604) 555-0123')).toBe('(604) 555-0123');
    expect(formatPhoneMask('16045550123')).toBe('(604) 555-0123');
    expect(formatPhoneMask('1 604 555 0123')).toBe('(604) 555-0123');
  });

  it('keeps a typed leading 1 until the 11th digit arrives', () => {
    expect(formatPhoneMask('1')).toBe('1');
    expect(formatPhoneMask('1604555012')).toBe('(160) 455-5012');
  });

  it('ignores digits past 10 and strips formatting from input', () => {
    expect(formatPhoneMask('(604) 555-012345')).toBe('(604) 555-0123');
  });
});
