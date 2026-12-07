import React from 'react';
import { motion } from 'motion/react';
import { X, ExternalLink, Github, ArrowRight } from 'lucide-react';
import { Project } from '../data/portfolioData';
import { useDialog } from '../hooks/useDialog';
import { PipelineVisual } from './PipelineVisual';

interface Props {
  project: Project;
  onClose: () => void;
}

/** Full case study: problem → solution → features → pipeline → stack. */
export default function ProjectDetailModal({ project, onClose }: Props) {
  const ref = useDialog<HTMLDivElement>(true, onClose);
  const c = project.accentColor;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" data-lenis-prevent>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-title"
        tabIndex={-1}
        initial={{ y: '100%', opacity: 0.6 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex max-h-[94svh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[28px] border border-line bg-bg sm:rounded-[28px]"
      >
        <header className="relative flex items-start justify-between gap-4 border-b border-line p-6 sm:p-10">
          <div className="pointer-events-none absolute -left-20 -top-32 h-72 w-72 rounded-full opacity-25 blur-[90px]" style={{ background: c }} aria-hidden />
          <div className="relative">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
              <span className="h-2 w-2 rounded-full" style={{ background: c }} />
              {project.category}
              {project.featured && <span className="ml-2 rounded-full border border-line px-2 py-0.5">Featured</span>}
            </p>
            <h2 id="case-title" className="mt-3 font-display text-[clamp(2.2rem,5vw,4.2rem)] font-semibold leading-[0.92] tracking-[-0.04em]">
              {project.title}
            </h2>
            <p className="mt-2 font-serif italic text-xl text-muted">{project.tagline}</p>
          </div>
          <button onClick={onClose} aria-label="Close case study" className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line hover:bg-fg hover:text-bg transition-colors">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="overflow-y-auto overscroll-contain p-6 sm:p-10">
          <p className="max-w-3xl text-lg leading-relaxed">{project.summary}</p>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <div className="rounded-2xl border border-line p-6">
              <p className="eyebrow">The problem</p>
              <p className="mt-3 leading-relaxed text-muted">{project.problem}</p>
            </div>
            <div className="rounded-2xl border border-line p-6" style={{ borderColor: `${c}66` }}>
              <p className="eyebrow">The solution</p>
              <p className="mt-3 leading-relaxed text-muted">{project.solution}</p>
            </div>
          </div>

          {project.metrics && (
            <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-line py-8 sm:grid-cols-4">
              {project.metrics.map((m) => (
                <div key={m.label}>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">{m.label}</dt>
                  <dd className="mt-1 font-display text-3xl font-semibold tracking-tight">{m.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <div>
              <p className="eyebrow mb-4">Key features</p>
              <ul className="space-y-3">
                {project.keyFeatures.map((f) => (
                  <li key={f} className="flex gap-3 leading-relaxed">
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0" style={{ color: c }} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            {project.pipelineSteps && (
              <div>
                <p className="eyebrow mb-4">Pipeline</p>
                <PipelineVisual project={project} />
              </div>
            )}
          </div>

          <div className="mt-10">
            <p className="eyebrow mb-4">Tech stack</p>
            <ul className="flex flex-wrap gap-2">
              {project.technologies.map((t) => (
                <li key={t} className="rounded-full border border-line px-3 py-1.5 font-mono text-xs">{t}</li>
              ))}
            </ul>
          </div>
        </div>

        {(project.githubUrl || project.liveUrl) && (
          <footer className="flex flex-wrap gap-3 border-t border-line p-5 sm:px-10">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-signal px-6 font-medium text-on-signal">
                <ExternalLink className="h-4 w-4" /> {project.liveLabel ?? 'Live demo'}
              </a>
            )}
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-6 hover:border-fg transition-colors">
                <Github className="h-4 w-4" /> View source
              </a>
            )}
          </footer>
        )}
      </motion.div>
    </div>
  );
}
