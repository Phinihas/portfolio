import React from 'react';
import { SplitText } from './SplitText';
import { Reveal } from './Reveal';

/** Editorial section opener: (index) — label, oversized title, optional intro. */
export const SectionHeader: React.FC<{
  index: string;
  label: string;
  title: string;
  accent?: string;
  intro?: string;
  id?: string;
}> = ({ index, label, title, accent, intro, id }) => (
  <header className="grid gap-6 lg:grid-cols-12 lg:items-end mb-14 sm:mb-20">
    <div className="lg:col-span-8">
      <Reveal y={16}>
        <p className="eyebrow mb-5 flex items-center gap-3">
          <span className="text-signal-ink">({index})</span>
          <span className="h-px w-10 bg-line" />
          <span>{label}</span>
        </p>
      </Reveal>
      <h2 id={id} className="font-display text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.92] tracking-[-0.04em] font-semibold">
        <SplitText text={title} by="words" />{' '}
        {accent && <SplitText text={accent} by="words" delay={0.15} className="font-serif italic font-normal text-signal-ink" />}
      </h2>
    </div>
    {intro && (
      <Reveal delay={0.2} className="lg:col-span-4">
        <p className="text-muted text-base sm:text-lg leading-relaxed">{intro}</p>
      </Reveal>
    )}
  </header>
);
