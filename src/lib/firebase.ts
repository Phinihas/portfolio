// Contact message delivery. Firebase is loaded lazily on first submit so the
// ~100 KB SDK never blocks the initial page load.
//
// Note: Firebase web config values (including apiKey) are public identifiers,
// not secrets. Access is enforced by firestore.rules (create-only, validated).
// Recommended hardening: restrict this key to your domain in Google Cloud
// Console and enable Firebase App Check.
const firebaseConfig = {
  projectId: 'gen-lang-client-0035195330',
  appId: '1:181569576290:web:d3575e6952673af8cea03b',
  apiKey: 'AIzaSyDnc8GTpt867BODbLq8gPTMfRDCWAVa-EU',
  authDomain: 'gen-lang-client-0035195330.firebaseapp.com',
  storageBucket: 'gen-lang-client-0035195330.firebasestorage.app',
  messagingSenderId: '181569576290',
};
const FIRESTORE_DB_ID = 'ai-studio-455fac80-0996-40da-8380-e8450bbe3560';
const NOTIFY_ENDPOINT = 'https://formsubmit.co/ajax/phinihasgandi@gmail.com';

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

async function saveToFirestore(payload: ContactPayload) {
  const [{ initializeApp, getApps, getApp }, { getFirestore, collection, addDoc, serverTimestamp }] = await Promise.all([
    import('firebase/app'),
    import('firebase/firestore'),
  ]);
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const db = getFirestore(app, FIRESTORE_DB_ID);
  await addDoc(collection(db, 'contact_messages'), {
    ...payload,
    sentAt: new Date().toISOString(),
    createdAt: serverTimestamp(),
  });
}

// Email delivery. Web3Forms is used when an access key is configured
// (free: https://web3forms.com — the key is public by design and only allows
// sending TO the inbox it was created for). FormSubmit is the keyless backup.
const WEB3FORMS_KEY = (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined)?.trim();
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

async function postJson(url: string, body: Record<string, unknown>) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { success?: boolean | string; message?: string };
  // Both relays can answer HTTP 200 without sending (e.g. form not activated),
  // so only an explicit success flag counts as delivered.
  if (!res.ok || !(data.success === true || data.success === 'true')) {
    throw new Error(data.message || `Email relay responded ${res.status}`);
  }
}

function viaWeb3Forms(payload: ContactPayload) {
  return postJson(WEB3FORMS_ENDPOINT, {
    access_key: WEB3FORMS_KEY,
    subject: `Portfolio: ${payload.subject || 'New message'} — from ${payload.name}`,
    from_name: 'Portfolio contact form',
    name: payload.name,
    email: payload.email,
    replyto: payload.email,
    message: payload.message,
  });
}

function viaFormSubmit(payload: ContactPayload) {
  return postJson(NOTIFY_ENDPOINT, {
    name: payload.name,
    email: payload.email,
    _subject: `Portfolio: ${payload.subject || 'New message'} — from ${payload.name}`,
    message: payload.message,
    _replyto: payload.email,
    _template: 'table',
    _captcha: 'false',
  });
}

async function sendEmail(payload: ContactPayload) {
  if (WEB3FORMS_KEY) {
    try {
      return await withTimeout(viaWeb3Forms(payload), 12_000);
    } catch {
      /* fall through to the backup relay */
    }
  }
  return withTimeout(viaFormSubmit(payload), 15_000);
}

/**
 * Success means the message reached your inbox: an email relay confirmed it.
 * A copy is also stored in Firestore as a record, but that alone never counts
 * as "sent" — otherwise visitors would be told it arrived when no email did.
 * On failure the UI shows an honest error with a mailto fallback.
 */
export async function sendContactInquiry(payload: ContactPayload) {
  const record = withTimeout(saveToFirestore(payload), 12_000).catch(() => undefined);
  try {
    await sendEmail(payload);
  } catch {
    await record; // keep the copy even when email fails
    throw new Error('Message could not be delivered');
  }
  void record; // the backup copy finishes in the background
  return { success: true };
}

function withTimeout<T>(p: Promise<T>, ms: number) {
  return Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
}
