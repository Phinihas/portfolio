import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Check, Copy, Loader2, Send } from 'lucide-react';
import { CONTACT_INFO, SOCIAL_LINKS } from '../data/portfolioData';
import { ContactErrors, ContactInput, LIMITS, isThrottled, looksLikeBot, validateContact } from '../lib/contactValidation';
import { SplitText } from './fx/SplitText';
import { Reveal } from './fx/Reveal';
import { Magnetic } from './fx/Magnetic';

type Status = 'idle' | 'sending' | 'sent' | 'error';
const EMPTY: ContactInput = { name: '', email: '', subject: '', message: '' };
const TOPICS = ['Job opportunity', 'Brand collaboration', 'Freelance project', 'Just saying hi'];

function Field({
  id,
  label,
  error,
  required,
  textarea,
  ...rest
}: {
  id: keyof ContactInput;
  label: string;
  error?: string;
  required?: boolean;
  textarea?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const cls =
    'peer w-full resize-none border-b bg-transparent pb-3 pt-7 text-lg outline-none transition-colors placeholder-transparent ' +
    (error ? 'border-red-500' : 'border-line focus:border-signal-ink');
  return (
    <div className="relative">
      {textarea ? (
        <textarea id={id} name={id} rows={4} placeholder={label} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className={cls} {...rest} />
      ) : (
        <input id={id} name={id} placeholder={label} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className={cls} {...rest} />
      )}
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-0 top-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted transition-all peer-placeholder-shown:top-7 peer-placeholder-shown:font-sans peer-placeholder-shown:text-lg peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:top-1 peer-focus:font-mono peer-focus:text-[11px] peer-focus:uppercase peer-focus:tracking-[0.14em] peer-focus:text-signal-ink"
      >
        {label}
        {required ? ' *' : ''}
      </label>
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-2 text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

export const Contact: React.FC = () => {
  const [form, setForm] = useState<ContactInput>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const openedAt = useRef(Date.now());

  // Other sections (e.g. "Collaborate with me") can pre-select a topic.
  useEffect(() => {
    const pick = (e: Event) => {
      const topic = (e as CustomEvent<string>).detail;
      setStatus('idle');
      setForm((f) => ({ ...f, subject: topic }));
    };
    window.addEventListener('contact-topic', pick);
    return () => window.removeEventListener('contact-topic', pick);
  }, []);

  const set = (k: keyof ContactInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${CONTACT_INFO.email}`;
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateContact(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(Object.keys(errs)[0])?.focus();
      return;
    }
    // Quietly accept bot submissions without sending anything.
    if (looksLikeBot(honeypot, openedAt.current)) {
      setStatus('sent');
      return;
    }
    let history: number[] = [];
    try {
      history = JSON.parse(sessionStorage.getItem('contact-sent') || '[]');
    } catch {
      /* ignore */
    }
    if (isThrottled(history)) {
      setStatus('error');
      setNotice('You have sent a few messages already — please email me directly instead.');
      return;
    }

    setStatus('sending');
    setNotice('');
    try {
      const { sendContactInquiry } = await import('../lib/firebase');
      await sendContactInquiry({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim() || 'Portfolio inquiry',
        message: form.message.trim(),
      });
      try {
        sessionStorage.setItem('contact-sent', JSON.stringify([...history, Date.now()]));
      } catch {
        /* ignore */
      }
      setStatus('sent');
      setForm(EMPTY);
    } catch {
      setStatus('error');
      setNotice('Your message could not be sent right now. Please try again, or email me directly — nothing was lost on your side.');
    }
  };

  const mailtoFallback = `mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(form.subject || 'Portfolio inquiry')}&body=${encodeURIComponent(form.message)}`;

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden border-t border-line py-28 sm:py-40">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <p className="eyebrow mb-8 flex items-center gap-3">
          <span className="text-signal-ink">(07)</span>
          <span className="h-px w-10 bg-line" />
          Contact
        </p>
        <div className="relative">
        <motion.div
          aria-hidden
          initial={{ scale: 0, rotate: -120 }}
          whileInView={{ scale: 1, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 90, damping: 14, delay: 0.5 }}
          className="absolute right-0 top-1/2 hidden h-56 w-56 -translate-y-1/2 lg:block xl:h-64 xl:w-64"
        >
          <svg viewBox="0 0 200 200" className="h-full w-full animate-spin-slow">
            <defs><path id="avail-circle" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" /></defs>
            <text className="fill-fg font-mono text-[13px] uppercase tracking-[0.3em]"><textPath href="#avail-circle">Open for work &amp; collabs • Say hello • </textPath></text>
          </svg>
          <span className="absolute inset-0 m-auto grid h-24 w-24 place-items-center rounded-full bg-signal font-serif text-4xl italic text-on-signal">hi.</span>
        </motion.div>
        <h2 id="contact-title" className="font-display text-[clamp(3.2rem,11vw,11rem)] font-semibold leading-[0.85] tracking-[-0.055em]">
          <SplitText text="Let's build" by="chars" stagger={0.025} className="block" />
          <span className="block">
            <SplitText text="something" by="chars" stagger={0.025} delay={0.2} className="font-serif italic font-normal text-signal-ink" />
          </span>
          <SplitText text="intelligent." by="chars" stagger={0.025} delay={0.4} className="block" />
        </h2>
        </div>

        <div className="mt-20 grid gap-16 lg:grid-cols-12">
          {/* Direct lines */}
          <div className="space-y-10 lg:col-span-5">
            <Reveal>
              <p className="text-lg text-muted leading-relaxed max-w-md">
                Hiring for a role, planning a brand collaboration, or have a project in mind — or just want to say hi? Send me a message and it
                lands straight in my inbox. I read every one and reply personally.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="eyebrow mb-3">Email</p>
              <Magnetic strength={0.2}>
                <button
                  onClick={copyEmail}
                  data-cursor={copied ? 'Copied' : 'Copy'}
                  className="group flex items-center gap-3 text-left font-display text-[clamp(1.3rem,2.6vw,2.2rem)] font-medium tracking-tight break-all"
                  aria-label={`Copy email address ${CONTACT_INFO.email}`}
                >
                  <span className="bg-[linear-gradient(var(--signal),var(--signal))] bg-[length:0%_35%] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_35%]">
                    {CONTACT_INFO.email}
                  </span>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span key={copied ? 'y' : 'n'} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                        {copied ? <Check className="h-4 w-4 text-signal-ink" /> : <Copy className="h-4 w-4" />}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </button>
              </Magnetic>
              <span className="sr-only" aria-live="polite">{copied ? 'Email address copied' : ''}</span>
            </Reveal>
            <Reveal delay={0.15} className="grid grid-cols-2 gap-6">
              <div>
                <p className="eyebrow mb-2">Phone</p>
                <a href={`tel:${CONTACT_INFO.phone.replace(/\s/g, '')}`} className="text-lg hover:text-signal-ink transition-colors">{CONTACT_INFO.phone}</a>
              </div>
              <div>
                <p className="eyebrow mb-2">Location</p>
                <p className="text-lg">Hyderabad, India</p>
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="eyebrow mb-3">Elsewhere</p>
              <ul className="flex flex-wrap gap-2">
                {SOCIAL_LINKS.filter((s) => s.url).map((s) => (
                  <li key={s.id}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm hover:bg-fg hover:text-bg transition-colors"
                    >
                      {s.name} <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          {/* Form */}
          <div id="contact-form" className="lg:col-span-7 scroll-mt-24">
          <Reveal delay={0.1}>
            <AnimatePresence mode="wait">
              {status === 'sent' ? (
                <motion.div
                  key="sent"
                  role="status"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex min-h-[460px] flex-col justify-between rounded-[32px] bg-signal p-10 text-on-signal"
                >
                  <motion.span initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.2 }} className="grid h-16 w-16 place-items-center rounded-full bg-on-signal text-signal">
                    <Check className="h-7 w-7" />
                  </motion.span>
                  <div>
                    <p className="font-display text-5xl font-semibold tracking-tight">Message sent.</p>
                    <p className="mt-3 max-w-md opacity-90">It's in my inbox. Thanks for reaching out — I'll reply to your email soon.</p>
                    <button onClick={() => { setStatus('idle'); openedAt.current = Date.now(); }} className="mt-8 rounded-full border border-on-signal px-6 py-3 font-medium hover:bg-on-signal hover:text-signal transition-colors">
                      Send another
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0 }} className="relative space-y-8 rounded-[32px] border border-line bg-bg-2 p-6 sm:p-10" aria-labelledby="form-title" aria-describedby="form-note">
                  <div>
                    <h3 id="form-title" className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                      Send me a <span className="font-serif italic font-normal text-signal-ink">message</span>
                    </h3>
                    <p className="mt-2 text-muted">Goes directly to my email. What&rsquo;s it about?</p>
                    <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Message topic">
                      {TOPICS.map((t) => {
                        const on = form.subject === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            aria-pressed={on}
                            onClick={() => setForm((f) => ({ ...f, subject: on ? '' : t }))}
                            className={`rounded-full border px-4 py-2 text-sm transition-colors ${on ? 'border-signal bg-signal text-on-signal' : 'border-line hover:border-fg'}`}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="grid gap-8 sm:grid-cols-2">
                    <Field id="name" label="Your name" required autoComplete="name" maxLength={LIMITS.name} value={form.name} onChange={set('name')} error={errors.name} />
                    <Field id="email" label="Your email" type="email" required autoComplete="email" maxLength={LIMITS.email} value={form.email} onChange={set('email')} error={errors.email} />
                  </div>
                  <Field id="subject" label="Subject (or pick a topic above)" maxLength={LIMITS.subject} value={form.subject} onChange={set('subject')} error={errors.subject} />
                  <Field id="message" label="Your message" textarea required maxLength={LIMITS.message} value={form.message} onChange={set('message')} error={errors.message} />

                  {/* Honeypot: hidden from people and assistive tech; bots fill it in. */}
                  <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label htmlFor="company-website">Website</label>
                    <input id="company-website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                  </div>

                  {status === 'error' && (
                    <div role="alert" className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm">
                      <p>{notice}</p>
                      <a href={mailtoFallback} className="mt-2 inline-flex items-center gap-1 font-medium underline underline-offset-4">
                        Open in my email app <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}

                  <div className="flex flex-col-reverse items-start justify-between gap-6 sm:flex-row sm:items-center">
                    <p id="form-note" className="max-w-xs font-mono text-[11px] leading-relaxed text-muted">
                      Sent straight to my inbox. Your details are used only to reply to you — no tracking, no newsletters.
                    </p>
                    <Magnetic>
                      <button
                        type="submit"
                        disabled={status === 'sending'}
                        className="group inline-flex h-14 items-center gap-3 rounded-full bg-signal pl-7 pr-2 font-medium text-on-signal disabled:opacity-60"
                      >
                        {status === 'sending' ? 'Sending…' : 'Send message'}
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-on-signal text-signal transition-transform duration-500 group-hover:rotate-[-45deg]">
                          {status === 'sending' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                        </span>
                      </button>
                    </Magnetic>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
