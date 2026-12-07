export interface ContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export const LIMITS = { name: 100, email: 254, subject: 150, message: 5000, minMessage: 5 } as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

/** Pure validation used by the form and covered by unit tests. */
export function validateContact(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();
  if (!name) errors.name = 'Please enter your name.';
  else if (name.length > LIMITS.name) errors.name = `Name must be under ${LIMITS.name} characters.`;
  if (!email) errors.email = 'Please enter your email.';
  else if (!EMAIL_RE.test(email) || email.length > LIMITS.email) errors.email = 'Please enter a valid email address.';
  if (input.subject.trim().length > LIMITS.subject) errors.subject = `Subject must be under ${LIMITS.subject} characters.`;
  if (message.length < LIMITS.minMessage) errors.message = `Message must be at least ${LIMITS.minMessage} characters.`;
  else if (message.length > LIMITS.message) errors.message = `Message must be under ${LIMITS.message} characters.`;
  return errors;
}

/**
 * Lightweight bot heuristics (no third-party captcha, no tracking):
 * a hidden honeypot field that humans never fill, and a minimum time on form.
 */
export function looksLikeBot(honeypot: string, openedAt: number, now = Date.now()) {
  return honeypot.trim().length > 0 || now - openedAt < 2500;
}

/** Simple client-side throttle: at most 3 submissions per 10 minutes per browser. */
export function isThrottled(history: number[], now = Date.now(), max = 3, windowMs = 10 * 60_000) {
  return history.filter((t) => now - t < windowMs).length >= max;
}
