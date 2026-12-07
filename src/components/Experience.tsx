import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { EXPERIENCE_DATA } from '../data/portfolioData';
import { SectionHeader } from './fx/SectionHeader';
import { Reveal } from './fx/Reveal';

/** "PII Extraction Platform: Built ..." → { title, body } */
function splitHighlight(h: string) {
  const idx = h.indexOf(': ');
  return idx > 0 && idx < 60 ? { title: h.slice(0, idx), body: h.slice(idx + 2) } : { title: '', body: h };
}

export const Experience: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 70%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  return (
    <section id="experience" aria-labelledby="experience-title" className="relative border-t border-line bg-bg-2 py-28 sm:py-40">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <SectionHeader
          id="experience-title"
          index="02"
          label="Experience"
          title="Where the work"
          accent="happens."
          intro="Enterprise AI in production — privacy, vision and backend systems used by real teams."
        />

        <div className="grid gap-12 lg:grid-cols-12">
          {/* Sticky company card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              <p className="eyebrow">Company</p>
              <p className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Posidex Technologies</p>
              <p className="mt-3 text-muted">Hyderabad, Telangana, India</p>
              <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-line px-4 py-2 font-mono text-xs">
                <span className="h-2 w-2 rounded-full bg-signal" />
                Jun 2025 — Present
              </div>
            </Reveal>
          </aside>

          {/* Timeline */}
          <div ref={ref} className="relative lg:col-span-8 pl-8 sm:pl-12">
            <div className="absolute left-0 top-2 bottom-2 w-px bg-line" aria-hidden />
            <motion.div style={{ scaleY: fill }} className="absolute left-0 top-2 bottom-2 w-px origin-top bg-signal" aria-hidden />

            <ol className="space-y-24">
              {EXPERIENCE_DATA.map((job, ji) => (
                <li key={job.id} className="relative">
                  <span className="absolute -left-8 sm:-left-12 top-2 -translate-x-1/2 grid h-4 w-4 place-items-center rounded-full border border-signal bg-bg-2" aria-hidden>
                    <span className="h-1.5 w-1.5 rounded-full bg-signal" />
                  </span>
                  <Reveal>
                    <p className="font-mono text-xs uppercase tracking-[0.14em] text-signal-ink">
                      {job.period} · {job.type}
                    </p>
                    <h3 className="mt-3 font-display text-[clamp(1.8rem,3.4vw,3rem)] font-semibold leading-[1.02] tracking-tight">
                      {job.role}
                    </h3>
                    <p className="mt-2 font-serif italic text-xl text-muted">{job.domain}</p>
                  </Reveal>

                  <ul className="mt-10 divide-y divide-line border-y border-line">
                    {job.highlights.map((h, hi) => {
                      const { title, body } = splitHighlight(h);
                      return (
                        <Reveal as="li" key={hi} delay={hi * 0.05} className="group grid gap-3 py-6 sm:grid-cols-12 sm:gap-6">
                          <span className="font-mono text-xs text-muted sm:col-span-1">
                            {String(ji + 1).padStart(2, '0')}.{hi + 1}
                          </span>
                          <div className="sm:col-span-11">
                            {title && (
                              <p className="font-display text-xl font-medium tracking-tight transition-colors group-hover:text-signal-ink">{title}</p>
                            )}
                            <p className="mt-1.5 text-muted leading-relaxed">{body}</p>
                          </div>
                        </Reveal>
                      );
                    })}
                  </ul>

                  <Reveal delay={0.1}>
                    <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 font-mono text-xs text-muted" aria-label="Technologies used">
                      {job.technologies.map((t) => (
                        <li key={t} className="before:mr-4 before:text-line before:content-['/'] first:before:hidden">{t}</li>
                      ))}
                    </ul>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
};
