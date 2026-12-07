import React from 'react';
import { motion } from 'motion/react';
import { Project } from '../data/portfolioData';

/**
 * Each featured project's "visual identity": its real processing pipeline
 * rendered as a live system diagram in the project's accent colour.
 */
export const PipelineVisual: React.FC<{ project: Project }> = ({ project }) => {
  const steps = project.pipelineSteps ?? project.keyFeatures.slice(0, 4);
  const c = project.accentColor;
  return (
    <div
      className="relative flex h-full min-h-[360px] flex-col overflow-hidden rounded-[22px] border border-white/10 bg-[#0e0e10] text-[#f3efe7]"
      style={{ boxShadow: `0 40px 120px -40px ${c}55` }}
      aria-hidden
    >
      {/* window chrome */}
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />
        <span className="ml-3 font-mono text-[11px] text-white/50">{project.id}/pipeline.run()</span>
      </div>

      <div className="relative flex-1 p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full blur-3xl opacity-30" style={{ background: c }} />
        <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:18px_18px]" />

        <ol className="relative space-y-2.5">
          {/* connector + travelling pulse */}
          <span className="absolute left-[11px] top-3 bottom-3 w-px bg-white/10" />
          <motion.span
            className="absolute left-[8px] h-2 w-2 rounded-full"
            style={{ background: c, boxShadow: `0 0 16px 4px ${c}` }}
            animate={{ top: ['4%', '92%'] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0.4 }}
          />
          {steps.map((s, i) => (
            <motion.li
              key={s}
              initial={{ opacity: 0, x: -14 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 + i * 0.12, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex items-center gap-4"
            >
              <span className="relative z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[10px] font-mono" style={{ borderColor: `${c}88`, background: '#0e0e10', color: c }}>
                {i + 1}
              </span>
              <span className="flex-1 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-sm">{s}</span>
              <motion.span
                initial={{ opacity: 0, scale: 0 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5 + i * 0.12 }}
                className="font-mono text-[10px]"
                style={{ color: c }}
              >
                ok
              </motion.span>
            </motion.li>
          ))}
        </ol>
      </div>

      {project.metrics && (
        <div className="grid grid-cols-2 border-t border-white/10 font-mono text-[11px]">
          {project.metrics.slice(0, 2).map((m) => (
            <div key={m.label} className="border-r border-white/10 px-5 py-3 last:border-r-0">
              <span className="text-white/45">{m.label}</span>
              <span className="ml-2" style={{ color: c }}>{m.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
