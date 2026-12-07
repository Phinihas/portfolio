import { describe, expect, it } from 'vitest';
import { isThrottled, looksLikeBot, validateContact } from '../../src/lib/contactValidation';

const ok = { name: 'Ada', email: 'ada@example.com', subject: '', message: 'Hello there, let us talk.' };

describe('validateContact', () => {
  it('accepts a valid message', () => expect(validateContact(ok)).toEqual({}));
  it('requires a name', () => expect(validateContact({ ...ok, name: '  ' }).name).toBeTruthy());
  it('rejects malformed emails', () => {
    for (const email of ['ada', 'ada@', 'ada@x', 'a b@x.io', '@x.io']) expect(validateContact({ ...ok, email }).email).toBeTruthy();
  });
  it('enforces message length bounds', () => {
    expect(validateContact({ ...ok, message: 'hey' }).message).toBeTruthy();
    expect(validateContact({ ...ok, message: 'x'.repeat(5001) }).message).toBeTruthy();
  });
  it('limits subject length', () => expect(validateContact({ ...ok, subject: 'x'.repeat(151) }).subject).toBeTruthy());
  it('treats markup as plain text (no special casing needed, React escapes output)', () =>
    expect(validateContact({ ...ok, message: '<script>alert(1)</script>' })).toEqual({}));
});

describe('bot heuristics', () => {
  it('flags a filled honeypot', () => expect(looksLikeBot('http://spam', 0, 10_000)).toBe(true));
  it('flags submissions faster than 2.5s', () => expect(looksLikeBot('', 1000, 2000)).toBe(true));
  it('allows normal humans', () => expect(looksLikeBot('', 0, 10_000)).toBe(false));
});

describe('isThrottled', () => {
  const now = 1_000_000_000;
  it('allows up to 3 sends per window', () => expect(isThrottled([now - 1000, now - 2000], now)).toBe(false));
  it('blocks the 4th send', () => expect(isThrottled([now - 1000, now - 2000, now - 3000], now)).toBe(true));
  it('forgets old sends', () => expect(isThrottled([now - 11 * 60_000, now - 12 * 60_000, now - 13 * 60_000], now)).toBe(false));
});
