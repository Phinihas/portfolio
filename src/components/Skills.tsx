import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X } from 'lucide-react';
import { SKILLS_DATA } from '../data/portfolioData';
import { SectionHeader } from './fx/SectionHeader';
import { Marquee } from './fx/Marquee';
import { useFinePointer } from '../hooks/useMediaQuery';

const ALL = 'All';

export const Skills: React.FC = () => {
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState('');
  const fieldRef = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();

  const allSkills = useMemo(
    () => SKILLS_DATA.flatMap((c) => c.skills.map((s) => ({ ...s, category: c.title }))),
    []
  );
  const q = query.trim().toLowerCase();
  const visible = allSkills.filter(
    (s) =>
      (category === ALL || s.category === category) &&
      (!q || s.name.toLowerCase().includes(q) || s.tag?.toLowerCase().includes(q) || s.category.toLowerCase().includes(q))
  );
  const activeCat = SKILLS_DATA.find((c) => c.title === category);

  return (
    <section id="skills" aria-labelledby="skills-title" className="relative overflow-hidden border-t border-line py-28 sm:py-40">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <SectionHeader
          id="skills-title"
          index="03"
          label="Toolkit"
          title="Tools I reach"
          accent="for daily."
          intro="Grouped by where I use them. No made-up percentages — just the stack, labelled by role."
        />
      </div>

      <div className="mb-20 space-y-3 border-y border-line py-6 font-display text-[clamp(2rem,5vw,4rem)] font-semibold tracking-tight">
        <Marquee items={SKILLS_DATA.slice(0, 3).flatMap((c) => c.skills.map((s) => s.name))} duration={70} />
        <Marquee
          items={SKILLS_DATA.slice(3).flatMap((c) => c.skills.map((s) => s.name))}
          duration={80}
          reverse
          className="text-outline"
        />
      </div>

      <div className="mx-auto grid max-w-[1600px] gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
        {/* Controls */}
        <div className="lg:col-span-4">
          <label className="relative block">
            <span className="sr-only">Search skills</span>
            <Search className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search — e.g. FastAPI, vector, OCR"
              className="w-full border-b border-line bg-transparent py-3 pl-7 pr-8 text-lg outline-none placeholder:text-muted focus:border-signal-ink"
            />
            {query && (
              <button onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-fg">
                <X className="h-4 w-4" />
              </button>
            )}
          </label>

          <div role="tablist" aria-label="Skill categories" className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 lg:flex-col lg:gap-0 lg:overflow-visible">
            {[ALL, ...SKILLS_DATA.map((c) => c.title)].map((c) => {
              const count = c === ALL ? allSkills.length : SKILLS_DATA.find((x) => x.title === c)!.skills.length;
              const active = category === c;
              return (
                <button
                  key={c}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(c)}
                  className={`group relative flex shrink-0 items-center justify-between gap-4 whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors lg:rounded-none lg:border-0 lg:border-b lg:border-line lg:px-0 lg:py-4 lg:text-xl lg:font-display ${
                    active ? 'border-signal bg-signal text-on-signal lg:bg-transparent lg:text-fg' : 'border-line text-muted hover:text-fg'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {active && <motion.span layoutId="skill-dot" className="hidden h-2.5 w-2.5 rounded-full bg-signal lg:block" />}
                    {c}
                  </span>
                  <span className={`font-mono text-xs ${active ? '' : 'text-muted'}`}>{String(count).padStart(2, '0')}</span>
                </button>
              );
            })}
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={category}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-6 text-sm text-muted"
            >
              {activeCat ? activeCat.description : 'Every tool across AI/ML, backend, data and delivery.'}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Interactive field */}
        <div className="lg:col-span-8">
          <div
            ref={fieldRef}
            className="relative min-h-[460px] overflow-hidden rounded-[28px] border border-line bg-bg-2 p-5 sm:p-8"
            aria-live="polite"
          >
            <div className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(var(--line)_1px,transparent_1px)] [background-size:22px_22px]" aria-hidden />
            {fine && (
              <p className="pointer-events-none absolute bottom-4 right-5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                ↔ drag them around
              </p>
            )}
            <ul className="relative flex flex-wrap content-start gap-3">
              <AnimatePresence mode="popLayout">
                {visible.map((s, i) => {
                  const primary = s.tag?.includes('Primary');
                  return (
                    <motion.li
                      key={`${s.category}-${s.name}`}
                      layout
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1, transition: { delay: Math.min(i * 0.015, 0.4), type: 'spring', stiffness: 260, damping: 20 } }}
                      exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.2 } }}
                      drag={fine}
                      dragConstraints={fieldRef}
                      dragElastic={0.3}
                      dragSnapToOrigin
                      whileDrag={{ scale: 1.1, zIndex: 10, rotate: -3 }}
                      whileHover={{ y: -3 }}
                      data-cursor={fine ? 'Drag' : undefined}
                      className={`group touch-pan-y select-none rounded-2xl border px-4 py-3 ${
                        primary ? 'border-signal bg-signal text-on-signal' : 'border-line bg-bg hover:border-fg/40'
                      }`}
                    >
                      <span className="block font-display text-base font-medium leading-tight sm:text-lg">{s.name}</span>
                      {s.tag && (
                        <span className={`mt-0.5 block font-mono text-[10px] uppercase tracking-wider ${primary ? '' : 'text-muted'}`}>
                          {s.tag}
                        </span>
                      )}
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
            {visible.length === 0 && (
              <div className="relative grid min-h-[360px] place-items-center text-center">
                <div>
                  <p className="font-serif italic text-3xl">Nothing matches “{query}”.</p>
                  <button onClick={() => { setQuery(''); setCategory(ALL); }} className="mt-4 underline decoration-signal decoration-2 underline-offset-4">
                    Reset filters
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
