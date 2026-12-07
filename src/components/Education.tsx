import React from 'react';
import { Award, Users, Video } from 'lucide-react';
import { EDUCATION_DATA, EXTRA_CURRICULAR_DATA } from '../data/portfolioData';
import { SectionHeader } from './fx/SectionHeader';
import { Reveal } from './fx/Reveal';
import { Counter } from './fx/Counter';

const ICONS: Record<string, React.ElementType> = { Video, Users };

export const Education: React.FC = () => (
  <section id="education" aria-labelledby="education-title" className="relative border-t border-line py-28 sm:py-40">
    <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
      <SectionHeader
        id="education-title"
        index="06"
        label="Education & achievements"
        title="The record,"
        accent="so far."
      />

      {/* Transcript rows */}
      <ol className="border-t border-line">
        {EDUCATION_DATA.map((e, i) => (
          <Reveal as="li" key={e.id} delay={i * 0.08} className="group grid gap-6 border-b border-line py-10 lg:grid-cols-12 lg:items-center">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted lg:col-span-2">{e.period}</p>
            <div className="lg:col-span-6">
              <h3 className="font-display text-[clamp(1.6rem,2.8vw,2.5rem)] font-semibold leading-tight tracking-tight">{e.degree}</h3>
              <p className="mt-1 text-muted">
                {e.institution}
                {e.location && !e.institution.includes(e.location.split(',')[0]) ? ` — ${e.location}` : ''}
              </p>
              {e.details && (
                <ul className="mt-4 space-y-1.5 text-sm text-muted">
                  {e.details.map((d) => (
                    <li key={d} className="flex gap-3"><span className="text-signal-ink">→</span>{d}</li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex items-baseline gap-3 lg:col-span-4 lg:justify-end">
              <span className="font-mono text-xs uppercase tracking-wider text-muted">{e.gradeLabel}</span>
              <Counter
                value={parseFloat(e.grade)}
                decimals={e.grade.includes('.') ? e.grade.split('.')[1].length : 0}
                className="font-display text-[clamp(4rem,9vw,8rem)] font-semibold leading-[0.85] tracking-[-0.05em] transition-colors duration-500 group-hover:text-signal-ink"
              />
            </div>
          </Reveal>
        ))}
      </ol>

      {/* Achievements */}
      <div className="mt-24 grid gap-6 md:grid-cols-3">
        <Reveal className="relative overflow-hidden rounded-[28px] bg-signal p-8 text-on-signal">
          <Award className="h-7 w-7" />
          <p className="mt-10 font-display text-6xl font-semibold tracking-tight">10.0</p>
          <p className="mt-2 font-medium">Perfect CGPA in SSC</p>
          <p className="mt-1 text-sm opacity-90">Z.P. High School, G Vemavaram — top marks across all academic subjects.</p>
        </Reveal>
        {EXTRA_CURRICULAR_DATA.map((x, i) => {
          const Icon = ICONS[x.icon] ?? Award;
          return (
            <Reveal key={x.title} delay={0.1 + i * 0.1} className="rounded-[28px] border border-line p-8">
              <Icon className="h-7 w-7 text-signal-ink" />
              <p className="mt-10 font-mono text-[11px] uppercase tracking-wider text-muted">{x.tag}</p>
              <p className="mt-2 font-display text-2xl font-semibold leading-tight tracking-tight">{x.title}</p>
              <p className="mt-3 text-sm text-muted leading-relaxed">{x.description}</p>
            </Reveal>
          );
        })}
      </div>
    </div>
  </section>
);
