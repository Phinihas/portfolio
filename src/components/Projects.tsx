import React, { useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useMotionValue, useSpring, MotionValue } from 'motion/react';
import { ArrowUpRight, Github, ExternalLink } from 'lucide-react';
import { PROJECTS_DATA, Project } from '../data/portfolioData';
import { SectionHeader } from './fx/SectionHeader';
import { Reveal } from './fx/Reveal';
import { Magnetic } from './fx/Magnetic';
import { PipelineVisual } from './PipelineVisual';
import { useFinePointer, useMediaQuery } from '../hooks/useMediaQuery';

const FEATURED = PROJECTS_DATA.filter((p) => p.featured).sort((a, b) => (a.featuredRank ?? 99) - (b.featuredRank ?? 99));
const FILTERS = ['All', 'AI / Computer Vision', 'AI / Machine Learning', 'Full-Stack & Web', 'Mobile App'] as const;

function FeaturedCard({
  project,
  index,
  total,
  progress,
  stack,
  onOpen,
}: {
  project: Project;
  index: number;
  total: number;
  progress: MotionValue<number>;
  stack: boolean;
  onOpen: () => void;
}) {
  // As later cards slide over, earlier ones shrink back and dim.
  const target = 1 - (total - index) * 0.04;
  const scale = useTransform(progress, [index / total, 1], [1, target]);
  const dim = useTransform(progress, [index / total, (index + 1) / total], [0, index === total - 1 ? 0 : 0.35]);

  return (
    <div className={stack ? 'sticky h-[100svh] flex items-center' : ''} style={stack ? { top: 0 } : undefined}>
      <motion.article
        style={stack ? { scale, top: `calc(${index * 22}px)` } : undefined}
        className="relative w-full origin-top overflow-hidden rounded-[32px] border border-line bg-bg-2"
        aria-labelledby={`proj-${project.id}`}
      >
        <div
          className="pointer-events-none absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full opacity-[0.18] blur-[100px]"
          style={{ background: project.accentColor }}
          aria-hidden
        />
        <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:p-14">
          <div className="flex flex-col lg:col-span-7">
            <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.14em] text-muted">
              <span>
                <span className="text-fg">{String(index + 1).padStart(2, '0')}</span> / {String(total).padStart(2, '0')}
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: project.accentColor }} />
                {project.category}
              </span>
            </div>

            <h3 id={`proj-${project.id}`} className="mt-8 font-display text-[clamp(2.6rem,6vw,5.6rem)] font-semibold leading-[0.9] tracking-[-0.045em]">
              {project.title}
            </h3>
            <p className="mt-4 font-serif italic text-[clamp(1.25rem,2vw,1.75rem)] leading-tight text-muted">{project.tagline}</p>
            <p className="mt-6 max-w-xl leading-relaxed text-muted">{project.summary}</p>

            {project.metrics && (
              <dl className="mt-8 grid grid-cols-2 gap-y-6 border-t border-line pt-6 sm:grid-cols-4">
                {project.metrics.map((m) => (
                  <div key={m.label}>
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">{m.label}</dt>
                    <dd className="mt-1 font-display text-2xl font-semibold tracking-tight">{m.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tech stack">
              {project.technologies.map((t) => (
                <li key={t} className="rounded-full border border-line px-3 py-1 font-mono text-[11px] text-muted">{t}</li>
              ))}
            </ul>

            <div className="mt-auto flex flex-wrap items-center gap-3 pt-10">
              <Magnetic>
                <button onClick={onOpen} data-cursor="Open" className="inline-flex h-12 items-center gap-2 rounded-full bg-fg px-6 font-medium text-bg">
                  Read case study <ArrowUpRight className="h-4 w-4" />
                </button>
              </Magnetic>
              {project.liveUrl && (
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-5 hover:border-fg transition-colors">
                  <ExternalLink className="h-4 w-4" /> {project.liveLabel ?? 'Live demo'}
                </a>
              )}
              {project.githubUrl && (
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-5 hover:border-fg transition-colors">
                  <Github className="h-4 w-4" /> Source
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <PipelineVisual project={project} />
          </div>
        </div>
        <motion.div style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-bg" aria-hidden />
      </motion.article>
    </div>
  );
}

/** Floating preview that trails the cursor over the project index (desktop). */
function HoverPreview({ project, x, y }: { project: Project | null; x: MotionValue<number>; y: MotionValue<number> }) {
  return (
    <motion.div style={{ x, y }} className="pointer-events-none fixed left-0 top-0 z-40 hidden lg:block" aria-hidden>
      <AnimatePresence>
        {project && (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, scale: 0.6, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.6, rotate: 6 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="translate-x-10 -translate-y-1/2 w-[320px] overflow-hidden rounded-3xl p-6 text-[#0b0b0c]"
            style={{ background: project.accentColor }}
          >
            <p className="font-mono text-[10px] uppercase tracking-wider opacity-85">{project.category}</p>
            <p className="mt-6 font-display text-3xl font-semibold leading-none tracking-tight">{project.title}</p>
            <p className="mt-3 font-serif italic text-lg leading-tight">{project.tagline}</p>
            <p className="mt-6 font-mono text-[10px] opacity-85">{project.technologies.slice(0, 4).join(' · ')}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export const Projects: React.FC<{ onSelectProject: (p: Project) => void }> = ({ onSelectProject }) => {
  const stackRef = useRef<HTMLDivElement>(null);
  const isDesktop = useMediaQuery('(min-width: 1024px) and (min-height: 720px)');
  const fine = useFinePointer();
  const { scrollYProgress } = useScroll({ target: stackRef, offset: ['start start', 'end end'] });

  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [hovered, setHovered] = useState<Project | null>(null);
  const mx = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 });
  const my = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 });

  const list = filter === 'All' ? PROJECTS_DATA : PROJECTS_DATA.filter((p) => p.category === filter);

  return (
    <section id="projects" aria-labelledby="projects-title" className="relative border-t border-line py-28 sm:py-40">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <SectionHeader
          id="projects-title"
          index="04"
          label="Selected work"
          title="Things I've"
          accent="built."
          intro="Five flagship builds — AI systems, web platforms and a Play Store app — each shown with the real pipeline behind it, followed by the full index."
        />

        <div ref={stackRef} className={isDesktop ? '' : 'space-y-8'}>
          {FEATURED.map((p, i) => (
            <FeaturedCard
              key={p.id}
              project={p}
              index={i}
              total={FEATURED.length}
              progress={scrollYProgress}
              stack={isDesktop}
              onOpen={() => onSelectProject(p)}
            />
          ))}
        </div>

        {/* Index */}
        <div className="mt-32">
          <Reveal className="flex flex-col gap-6 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
            <h3 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              Index <span className="font-serif italic font-normal text-muted">({PROJECTS_DATA.length})</span>
            </h3>
            <div role="tablist" aria-label="Filter projects" className="flex flex-wrap gap-2">
              {FILTERS.map((f) => {
                const count = f === 'All' ? PROJECTS_DATA.length : PROJECTS_DATA.filter((p) => p.category === f).length;
                const active = filter === f;
                return (
                  <button
                    key={f}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(f)}
                    className={`relative isolate rounded-full px-4 py-2 text-sm transition-colors ${active ? 'text-on-signal' : 'text-muted hover:text-fg border border-line'}`}
                  >
                    {active && <motion.span layoutId="proj-filter" className="absolute inset-0 -z-10 rounded-full bg-signal" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                    {f} <span className="font-mono text-[10px]">{count}</span>
                  </button>
                );
              })}
            </div>
          </Reveal>

          <motion.ul
            layout
            onPointerMove={(e) => {
              mx.set(e.clientX);
              my.set(e.clientY);
            }}
            onPointerLeave={() => setHovered(null)}
          >
            <AnimatePresence initial={false}>
              {list.map((p, i) => (
                <motion.li
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.03 }}
                  className="group relative border-b border-line"
                  onPointerEnter={() => fine && setHovered(p)}
                >
                  <span className="absolute inset-0 origin-bottom scale-y-0 bg-fg transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100" aria-hidden />
                  <div className="relative grid grid-cols-12 items-center gap-4 py-6 transition-colors duration-300 group-hover:text-bg sm:py-8">
                    <span className="col-span-2 font-mono text-xs text-muted group-hover:text-bg/60 sm:col-span-1 sm:pl-2">{String(i + 1).padStart(2, '0')}</span>
                    <button
                      onClick={() => onSelectProject(p)}
                      data-cursor="Open"
                      className="col-span-8 text-left sm:col-span-6 after:absolute after:inset-0"
                    >
                      <span className="flex items-center gap-3 font-display text-[clamp(1.5rem,3.4vw,3rem)] font-semibold leading-none tracking-tight transition-transform duration-500 group-hover:translate-x-3">
                        {p.title}
                        {p.featured && <span className="h-2 w-2 rounded-full" style={{ background: p.accentColor }} aria-hidden />}
                        {p.featured && <span className="sr-only">(featured)</span>}
                      </span>
                      <span className="mt-1.5 block text-sm text-muted group-hover:text-bg/70 lg:hidden">{p.tagline}</span>
                      <span className="sr-only"> — open case study</span>
                    </button>
                    <span className="hidden font-mono text-xs text-muted group-hover:text-bg/60 sm:col-span-3 sm:block">{p.category}</span>
                    <span className="col-span-2 flex justify-end gap-2 sm:col-span-2 sm:pr-2">
                      {p.githubUrl && (
                        <a
                          href={p.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative z-10 grid h-10 w-10 place-items-center rounded-full border border-current/20 hover:bg-signal hover:text-on-signal transition-colors"
                          aria-label={`${p.title} source on GitHub`}
                        >
                          <Github className="h-4 w-4" />
                        </a>
                      )}
                      <span className="hidden h-10 w-10 place-items-center rounded-full bg-signal text-on-signal transition-transform duration-500 group-hover:rotate-45 sm:grid" aria-hidden>
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </span>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        </div>
      </div>
      {fine && <HoverPreview project={hovered} x={mx} y={my} />}
    </section>
  );
};
