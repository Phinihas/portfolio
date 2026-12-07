import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { CONTACT_INFO, SOCIAL_LINKS } from '../data/portfolioData';
import { scrollToId, scrollToTop } from '../lib/smoothScroll';
import { Magnetic } from './fx/Magnetic';

const NAV = [
  ['about', 'About'],
  ['experience', 'Experience'],
  ['skills', 'Toolkit'],
  ['projects', 'Work'],
  ['creator', 'Creator'],
  ['contact', 'Contact'],
] as const;

export const Footer: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const y = useTransform(scrollYProgress, [0, 1], ['40%', '0%']);
  const name = 'Phinihas Gandi';

  return (
    <footer ref={ref} className="relative overflow-hidden bg-[#0b0b0c] text-[#f3efe7]">
      <div className="mx-auto max-w-[1600px] px-5 pt-24 sm:px-8 lg:px-12">
        <div className="grid gap-12 border-b border-white/10 pb-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-serif italic text-4xl leading-tight sm:text-5xl">
              Got a role, a collab or just a hello? <span className="text-[#d4ff3a]">Message me.</span>
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId('contact-form', -96);
                  window.setTimeout(() => document.getElementById('name')?.focus({ preventScroll: true }), 1400);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#d4ff3a] px-5 py-2.5 font-medium text-[#0b0b0c] hover:bg-[#f3efe7] transition-colors"
              >
                Send a message
              </a>
              <a href={`mailto:${CONTACT_INFO.email}`} className="border-b border-[#d4ff3a] pb-1 font-mono text-sm">
                {CONTACT_INFO.email}
              </a>
            </div>
          </div>
          <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-white/45">Sitemap</p>
            <ul className="space-y-2">
              {NAV.map(([id, label]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToId(id);
                    }}
                    className="text-white/75 hover:text-[#d4ff3a] transition-colors"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-3">
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-white/45">Socials</p>
            <ul className="space-y-2">
              {SOCIAL_LINKS.filter((s) => s.url).map((s) => (
                <li key={s.id}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-white/75 hover:text-[#d4ff3a] transition-colors">
                    {s.name} <span className="text-white/35">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-6 font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">
          <p>© {new Date().getFullYear()} Phinihas Gandi</p>
          <p>Hyderabad, India</p>
          <Magnetic>
            <button
              onClick={scrollToTop}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-white hover:bg-[#d4ff3a] hover:text-[#0b0b0c] hover:border-[#d4ff3a] transition-colors"
            >
              Back to top <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </Magnetic>
        </div>
      </div>

      {/* Giant signature: letters rise in with the scroll and hop on hover */}
      <motion.p
        style={{ y }}
        aria-hidden
        className="flex select-none justify-center whitespace-nowrap px-2 font-display font-semibold uppercase leading-[0.78] tracking-[-0.06em] text-[clamp(3rem,13.2vw,15rem)]"
      >
        {Array.from(name).map((ch, i) => (
          <span
            key={i}
            className="inline-block transition-[transform,color] duration-300 ease-out hover:-translate-y-[0.12em] hover:text-[#d4ff3a]"
          >
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </motion.p>
    </footer>
  );
};
