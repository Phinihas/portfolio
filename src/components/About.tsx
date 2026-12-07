import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, MotionValue, AnimatePresence, useReducedMotion } from 'motion/react';
import { Plus } from 'lucide-react';
import { ABOUT_DATA } from '../data/portfolioData';
import { SectionHeader } from './fx/SectionHeader';
import { Reveal } from './fx/Reveal';
import { Counter } from './fx/Counter';

/** Each word brightens as the paragraph scrolls through the viewport. */
function ScrubWord({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const reduced = useReducedMotion();
  const opacity = useTransform(progress, range, [0.22, 1]);
  return (
    <motion.span style={{ opacity: reduced ? 1 : opacity }} className="inline-block mr-[0.25em]">
      {word}
    </motion.span>
  );
}

function Manifesto() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] });
  const words = ABOUT_DATA.manifesto.split(' ');
  return (
    <p
      ref={ref}
      className="font-display text-[clamp(1.9rem,4.6vw,4.4rem)] font-medium leading-[1.04] tracking-[-0.03em]"
    >
      <span className="sr-only">{ABOUT_DATA.manifesto}</span>
      {words.map((w, i) => {
        const highlight = /documents|faces|sensitive|data/.test(w);
        return (
          <span key={i} aria-hidden className={highlight ? 'font-serif italic font-normal text-signal-ink' : undefined}>
            <ScrubWord word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
          </span>
        );
      })}
    </p>
  );
}

export const About: React.FC = () => {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="about" aria-labelledby="about-title" className="relative border-t border-line py-28 sm:py-40">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <SectionHeader id="about-title" index="01" label="About" title="An engineer who" accent="ships intelligence." />

        <Manifesto />

        {/* Stats */}
        <dl className="mt-24 grid grid-cols-2 border-t border-line lg:grid-cols-4">
          {ABOUT_DATA.stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08} className="border-b border-line py-8 pr-4 lg:border-b-0 lg:border-r lg:last:border-r-0 lg:pl-6 lg:first:pl-0">
              <dt className="eyebrow">{s.label}</dt>
              <dd className="mt-3 font-display text-[clamp(2.8rem,5.5vw,5rem)] font-semibold leading-none tracking-tight">
                <Counter value={s.value} decimals={s.decimals} suffix={s.suffix} />
              </dd>
              <dd className="mt-2 font-mono text-xs text-muted">{s.note}</dd>
            </Reveal>
          ))}
        </dl>

        {/* Bio + pillars */}
        <div className="mt-24 grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6 text-lg leading-relaxed text-muted lg:sticky lg:top-28 lg:self-start">
            {ABOUT_DATA.bio.map((p, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <p className={i === 0 ? 'text-fg' : undefined}>{p}</p>
              </Reveal>
            ))}
          </div>

          <div className="lg:col-span-7">
            <p className="eyebrow mb-6">What I focus on</p>
            <ul className="border-t border-line">
              {ABOUT_DATA.pillars.map((p, i) => {
                const isOpen = open === i;
                return (
                  <Reveal as="li" key={p.title} delay={i * 0.06} className="border-b border-line">
                    <button
                      onClick={() => setOpen(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      aria-controls={`pillar-${i}`}
                      className="group flex w-full items-center gap-6 py-7 text-left"
                    >
                      <span className="font-mono text-xs text-muted">0{i + 1}</span>
                      <span className="flex-1 font-display text-[clamp(1.5rem,2.8vw,2.4rem)] font-medium tracking-tight transition-transform duration-500 group-hover:translate-x-2">
                        {p.title}
                      </span>
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0, backgroundColor: isOpen ? 'var(--signal)' : 'rgba(0,0,0,0)' }}
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line ${isOpen ? 'text-on-signal' : ''}`}
                      >
                        <Plus className="h-4 w-4" />
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`pillar-${i}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="max-w-xl pb-8 pl-12 text-muted leading-relaxed">{p.desc}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
