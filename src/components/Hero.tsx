import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { CONTACT_INFO, SOCIAL_LINKS } from '../data/portfolioData';
import { useTheme } from '../context/ThemeContext';
import { SplitText } from './fx/SplitText';
import { Magnetic } from './fx/Magnetic';
import { scrollToId } from '../lib/smoothScroll';

// WebGL is split into its own chunk and only loaded after first paint.
const ShaderCanvas = lazy(() => import('./fx/ShaderCanvas'));

const ROLES = ['AI/ML Engineer', 'Tech Content Creator', 'Full-Stack Developer', 'Digital Influencer'];
const EASE = [0.16, 1, 0.3, 1] as const;

function useLocalTime() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 15_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

function RoleRotator({ active }: { active: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setI((n) => (n + 1) % ROLES.length), 2400);
    return () => clearInterval(id);
  }, [active]);
  return (
    <span className="relative block h-[1.2em] overflow-hidden">
      <span className="sr-only">{ROLES.join(', ')}</span>
      <AnimatePresence initial={false}>
        <motion.span
          key={ROLES[i]}
          aria-hidden
          initial={{ y: '110%' }}
          animate={{ y: '0%' }}
          exit={{ y: '-110%' }}
          transition={{ duration: 0.7, ease: EASE }}
          className="absolute inset-x-0 top-0 whitespace-nowrap text-signal-ink"
        >
          {ROLES[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

interface HeroProps {
  ready: boolean;
}

export const Hero: React.FC<HeroProps> = ({ ready }) => {
  const { theme } = useTheme();
  const time = useLocalTime();
  const ref = useRef<HTMLElement>(null);
  const [shader, setShader] = useState(false);
  const socials = SOCIAL_LINKS.filter((s) => s.url && s.featured);
  const reduced = useReducedMotion();

  // Parallax: name drifts up, portrait lags behind, everything fades as you leave.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const nameY = useTransform(scrollYProgress, [0, 1], ['0%', '-35%']);
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const photoScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    // Defer WebGL until the browser is idle so it never competes with first paint.
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    const kick = () => setShader(true);
    if (w.requestIdleCallback) w.requestIdleCallback(kick);
    else setTimeout(kick, 300);
  }, []);

  const show = (delay: number) => ({
    initial: reduced ? false : { opacity: 0, y: 24 },
    animate: ready ? { opacity: 1, y: 0 } : {},
    transition: { duration: 1, ease: EASE, delay },
  });

  return (
    <section
      id="home"
      ref={ref}
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden"
    >
      {/* Background: signal field shader + soft fallback gradient */}
      <div className="absolute inset-0 -z-10 bg-bg">
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_70%_40%,color-mix(in_oklab,var(--signal)_10%,transparent),transparent)]" />
        {shader && (
          <Suspense fallback={null}>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2 }} className="absolute inset-0">
              <ShaderCanvas light={theme === 'light'} />
            </motion.div>
          </Suspense>
        )}
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />
      </div>

      <motion.div style={{ opacity: fade }} className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-5 pt-28 pb-8 sm:px-8 lg:px-12">
        {/* Meta row */}
        <motion.div {...show(0.1)} className="relative z-20 grid grid-cols-2 gap-4 font-mono text-[11px] uppercase tracking-[0.14em] text-fg sm:grid-cols-3">
          <p>
            <span className="block text-muted">Based in</span>
            Hyderabad, IN — {time} IST
          </p>
          <p>
            <span className="block text-muted">Currently</span>
            AI Team @ Posidex Technologies
          </p>
          <p className="hidden sm:block text-right">
            <span className="inline-flex items-center gap-2 text-fg">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
              </span>
              Open to opportunities
            </span>
          </p>
        </motion.div>

        {/* Composition: name + portrait */}
        <div className="relative mt-auto grid items-end gap-8 lg:grid-cols-12">
          {/* Portrait — arch mask that wipes open */}
          <motion.div
            style={{ y: photoY }}
            className="relative order-first mx-auto w-[58vw] max-w-[300px] lg:absolute lg:right-[7%] lg:bottom-[14%] lg:w-[21vw] lg:max-w-[340px] lg:order-none"
          >
            <motion.div
              initial={{ clipPath: 'inset(100% 0% 0% 0% round 999px 999px 24px 24px)' }}
              animate={ready ? { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 24px 24px)' } : {}}
              transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1], delay: 0.25 }}
              className="relative aspect-[4/5] overflow-hidden bg-bg-3"
            >
              <motion.picture style={{ scale: photoScale }} className="block h-full w-full">
                <source type="image/avif" srcSet="/assets/profile-480.avif 480w, /assets/profile-900.avif 900w" sizes="(min-width:1024px) 26vw, 58vw" />
                <source type="image/webp" srcSet="/assets/profile-480.webp 480w, /assets/profile-900.webp 900w" sizes="(min-width:1024px) 26vw, 58vw" />
                <img
                  src="/assets/profile.jpg"
                  alt="Portrait of Phinihas Gandi in a white shirt, standing beside a tree at night"
                  width={900}
                  height={900}
                  fetchPriority="high"
                  className="h-full w-full object-cover object-[48%_30%]"
                />
              </motion.picture>
            </motion.div>
            {/* Rotating badge */}
            <motion.a
              href="#creator"
              onClick={(e) => {
                e.preventDefault();
                scrollToId('creator');
              }}
              initial={{ scale: 0, rotate: -90 }}
              animate={ready ? { scale: 1, rotate: 0 } : {}}
              transition={{ type: 'spring', stiffness: 140, damping: 14, delay: 1.2 }}
              className="absolute -left-8 bottom-8 grid h-24 w-24 place-items-center rounded-full bg-signal text-on-signal sm:h-28 sm:w-28"
              aria-label="Tech creator and influencer — see my channels"
              data-cursor="Watch"
            >
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-spin-slow" aria-hidden>
                <defs>
                  <path id="badge-circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
                </defs>
                <text className="font-mono text-[9.5px] uppercase tracking-[0.2em]" fill="currentColor">
                  <textPath href="#badge-circle">Tech Creator • Influencer •</textPath>
                </text>
              </svg>
              <span className="font-serif italic text-2xl" aria-hidden>▶</span>
            </motion.a>
          </motion.div>

          {/* Name block */}
          <motion.div style={{ y: nameY }} className="relative z-10 lg:col-span-12 dark:mix-blend-difference">
            <h1
              id="hero-title"
              className="font-display font-semibold uppercase leading-[0.8] tracking-[-0.055em] text-[clamp(4.2rem,17.5vw,17rem)]"
            >
              {ready && <SplitText text="Phinihas" by="chars" trigger="mount" delay={0.1} className="block" />}
              {ready && (
                <span className="flex items-end gap-[0.12em]">
                  <SplitText text="Gandi" by="chars" trigger="mount" delay={0.35} className="block" />
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 1.2, ease: EASE, delay: 0.9 }}
                    className="mb-[0.12em] hidden h-[0.08em] flex-1 origin-left bg-signal sm:block"
                    aria-hidden
                  />
                </span>
              )}
              {!ready && <span className="invisible">Phinihas Gandi</span>}
            </h1>
          </motion.div>
        </div>

        {/* Intro + CTAs */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
          <motion.div {...show(0.9)} className="lg:col-span-6">
            <p className="font-serif italic text-[clamp(1.6rem,3.2vw,2.75rem)] leading-[1.05]">
              <RoleRotator active={ready} />
              <span className="text-muted">building AI that reads, sees &amp; protects data.</span>
            </p>
          </motion.div>
          <motion.div {...show(1.05)} className="lg:col-span-6 lg:justify-self-end">
            <p className="max-w-md text-muted leading-relaxed">
              Software Engineer on the AI team at <span className="text-fg">Posidex Technologies</span> — shipping PII extraction, computer
              vision and vector-search systems with Python, FastAPI, PyTorch &amp; React. Off the clock, I&rsquo;m a{' '}
              <span className="text-fg">tech creator and influencer</span> sharing practical AI know-how on YouTube, Instagram and X.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Magnetic>
                <a
                  href="#projects"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToId('projects');
                  }}
                  className="group inline-flex h-12 items-center gap-2 rounded-full bg-signal px-6 font-medium text-on-signal"
                >
                  Selected work
                  <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                </a>
              </Magnetic>
              <Magnetic>
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="inline-flex h-12 items-center gap-1.5 rounded-full px-4 font-medium underline decoration-signal decoration-2 underline-offset-[6px] hover:decoration-4"
                >
                  Say hello <ArrowUpRight className="h-4 w-4" />
                </a>
              </Magnetic>
            </div>
          </motion.div>
        </div>

        {/* Footer row: scroll cue + socials */}
        <motion.div {...show(1.25)} className="mt-12 flex items-end justify-between gap-6 border-t border-line pt-5">
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              scrollToId('about');
            }}
            className="group flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-muted hover:text-fg"
          >
            <span className="relative block h-10 w-6 rounded-full border border-current">
              <motion.span
                className="absolute left-1/2 top-2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-signal"
                animate={{ y: [0, 14, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              />
            </span>
            Scroll to explore
          </a>
          <ul className="flex flex-wrap justify-end gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em]">
            {socials.map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="group relative inline-block px-1 py-2.5 text-muted hover:text-fg transition-colors">
                  {s.name}
                  <span className="absolute bottom-1.5 left-1 right-1 h-px origin-right scale-x-0 bg-signal transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
                </a>
              </li>
            ))}
          </ul>
        </motion.div>
      </motion.div>
    </section>
  );
};
