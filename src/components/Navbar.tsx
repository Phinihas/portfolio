import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'motion/react';
import { Sun, Moon, ArrowUpRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { scrollToId, setScrollLocked } from '../lib/smoothScroll';
import { CONTACT_INFO, SOCIAL_LINKS } from '../data/portfolioData';

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Toolkit' },
  { id: 'projects', label: 'Work' },
  { id: 'creator', label: 'Creator' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

export const Navbar: React.FC<{ activeSection: string }> = ({ activeSection }) => {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  // While a nav-initiated scroll is running, keep the header on screen.
  const pinnedUntil = useRef(0);

  // Hide on scroll down, reveal on scroll up.
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    if (performance.now() < pinnedUntil.current) return setHidden(false);
    setHidden(y > 400 && y > prev && !menuOpen);
  });

  useEffect(() => {
    setScrollLocked(menuOpen);
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setMenuOpen(false);
    pinnedUntil.current = performance.now() + 2200;
    // let the overlay close before scrolling
    setTimeout(() => scrollToId(id), menuOpen ? 350 : 0);
  };

  return (
    <>
      <motion.header
        onFocus={() => setHidden(false)}
        animate={{ y: hidden ? '-110%' : '0%' }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed inset-x-0 top-0 z-[60] transition-[background-color,border-color,backdrop-filter] duration-500 ${
          scrolled && !menuOpen ? 'bg-bg/75 backdrop-blur-xl border-b border-line' : 'border-b border-transparent'
        }`}
      >
        <nav aria-label="Primary" className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
          <a href="#home" onClick={(e) => go(e, 'home')} className="group flex items-center gap-3">
            <span className="relative grid h-9 w-9 place-items-center rounded-full bg-signal text-on-signal font-serif italic text-lg leading-none transition-transform duration-500 group-hover:rotate-[360deg]" aria-hidden>
              pg
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.16em] max-sm:sr-only">
              Phinihas Gandi
            </span>
            <span className="sr-only"> — back to top</span>
          </a>

          <ul className="hidden lg:flex items-center gap-1 rounded-full border border-line bg-bg/60 px-1.5 py-1.5 backdrop-blur-xl">
            {LINKS.map((l, i) => {
              const active = activeSection === l.id;
              return (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={(e) => go(e, l.id)}
                    aria-current={active ? 'true' : undefined}
                    className={`relative isolate flex items-baseline gap-1 rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                      active ? 'text-on-signal' : 'text-muted hover:text-fg'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-10 rounded-full bg-signal"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="font-mono text-[9px] opacity-60">0{i + 1}</span>
                    {l.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <div className={`flex items-center gap-2 transition-opacity ${menuOpen ? 'invisible opacity-0' : ''}`}>
            <button
              onClick={toggleTheme}
              className="grid h-10 w-10 place-items-center rounded-full border border-line hover:border-fg transition-colors"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </motion.span>
              </AnimatePresence>
            </button>
            </div>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="lg:hidden relative h-10 w-10 rounded-full bg-fg text-bg"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            >
              <span className={`absolute left-1/2 top-1/2 h-[1.5px] w-4 -translate-x-1/2 bg-current transition-transform duration-300 ${menuOpen ? 'rotate-45' : '-translate-y-[3px]'}`} />
              <span className={`absolute left-1/2 top-1/2 h-[1.5px] w-4 -translate-x-1/2 bg-current transition-transform duration-300 ${menuOpen ? '-rotate-45' : 'translate-y-[3px]'}`} />
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Full-screen menu (mobile / tablet) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ clipPath: 'circle(0% at calc(100% - 44px) 36px)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 44px) 36px)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 44px) 36px)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[55] flex flex-col justify-between bg-signal px-6 pb-8 pt-28 text-on-signal"
          >
            <ul className="space-y-1">
              {LINKS.map((l, i) => (
                <li key={l.id} className="overflow-hidden">
                  <motion.a
                    href={`#${l.id}`}
                    onClick={(e) => go(e, l.id)}
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.2 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-baseline gap-3 font-display text-[clamp(2.4rem,11vw,4.5rem)] font-semibold leading-[1.02] tracking-tight"
                  >
                    <span className="font-mono text-xs">0{i + 1}</span>
                    {l.label}
                  </motion.a>
                </li>
              ))}
            </ul>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="space-y-4">
              <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs uppercase tracking-wider">
                {SOCIAL_LINKS.filter((s) => s.url).map((s) => (
                  <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
                    {s.name} <ArrowUpRight className="h-3 w-3" />
                  </a>
                ))}
              </div>
              <a href={`mailto:${CONTACT_INFO.email}`} className="block font-mono text-sm break-all">{CONTACT_INFO.email}</a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
