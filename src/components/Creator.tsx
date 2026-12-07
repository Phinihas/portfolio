import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Play } from 'lucide-react';
import { SOCIAL_LINKS, CONTACT_INFO } from '../data/portfolioData';
import { SocialIcon } from './SocialIcon';
import { SectionHeader } from './fx/SectionHeader';
import { Reveal } from './fx/Reveal';
import { Magnetic } from './fx/Magnetic';
import { Tilt } from './fx/Tilt';
import { scrollToId } from '../lib/smoothScroll';

const TOPICS = ['AI tools', 'Prompt engineering', 'Practical ML', 'Dev tutorials'];

export const Creator: React.FC = () => {
  const links = SOCIAL_LINKS.filter((l) => l.url);
  return (
    <section id="creator" aria-labelledby="creator-title" className="relative overflow-hidden border-t border-line bg-bg-2 py-28 sm:py-40">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <SectionHeader
          id="creator-title"
          index="05"
          label="Creator & influencer"
          title="Engineer by day,"
          accent="creator always."
          intro="Beyond engineering, I'm a tech content creator and social media influencer. Across YouTube, Instagram, X and more, I turn AI tools, prompt engineering and real-world developer lessons into practical content that helps people learn faster and build smarter."
        />

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Channel card */}
          <Reveal className="lg:col-span-7">
            <Tilt max={6} className="h-full">
              <a
                href={CONTACT_INFO.youtube}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="Watch"
                className="group relative flex h-full min-h-[420px] flex-col justify-between overflow-hidden rounded-[32px] border border-white/10 bg-[#0e0e10] p-8 text-[#f3efe7] sm:p-12"
              >
                {/* animated "screen" */}
                <div className="pointer-events-none absolute inset-0" aria-hidden>
                  <div className="absolute inset-0 opacity-50 [background:repeating-linear-gradient(0deg,rgba(255,255,255,0.03)_0_2px,transparent_2px_4px)]" />
                  <motion.div
                    className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#ff0033] blur-[120px]"
                    animate={{ opacity: [0.25, 0.45, 0.25], scale: [1, 1.15, 1] }}
                    transition={{ duration: 6, repeat: Infinity }}
                  />
                </div>
                <div className="relative flex items-center justify-between font-mono text-xs uppercase tracking-[0.16em] text-white/60">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#ff0033]" /> YouTube
                  </span>
                  <span>Phinihas Gandi</span>
                </div>

                <div className="relative">
                  <Magnetic strength={0.5}>
                    <span className="grid h-20 w-20 place-items-center rounded-full bg-[#ff0033] transition-transform duration-500 group-hover:scale-110 sm:h-24 sm:w-24">
                      <Play className="ml-1 h-8 w-8 fill-white text-white" />
                    </span>
                  </Magnetic>
                  <p className="mt-8 font-display text-[clamp(3rem,7vw,6.5rem)] font-semibold leading-[0.88] tracking-[-0.045em]">
                    Watch on <span className="font-serif italic font-normal text-[#d4ff3a]">YouTube</span>
                  </p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {TOPICS.map((t) => (
                      <li key={t} className="rounded-full border border-white/15 px-3 py-1 font-mono text-[11px] text-white/70">{t}</li>
                    ))}
                  </ul>
                  <span className="mt-8 inline-flex items-center gap-2 border-b border-[#d4ff3a] pb-1 font-medium">
                    Subscribe on YouTube <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </a>
            </Tilt>
          </Reveal>

          {/* Platform list */}
          <div className="lg:col-span-5">
            <p className="eyebrow mb-4">Follow along</p>
            <ul className="border-t border-line">
              {links.map((l, i) => (
                <Reveal as="li" key={l.id} delay={i * 0.07} className="border-b border-line">
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative flex items-center gap-5 overflow-hidden py-6"
                    style={{ ['--brand' as string]: l.color }}
                  >
                    <span className="absolute inset-0 -z-0 origin-left scale-x-0 bg-[var(--brand)] opacity-15 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" aria-hidden />
                    <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full border border-line transition-colors group-hover:border-[var(--brand)]" style={{ color: l.color }}>
                      <SocialIcon id={l.id} className="h-5 w-5" />
                    </span>
                    <span className="relative flex-1">
                      <span className="block font-display text-2xl font-medium tracking-tight">{l.name}</span>
                      <span className="block text-sm text-muted">{l.blurb}</span>
                    </span>
                    <span className="relative hidden font-mono text-xs text-muted sm:block">{l.handle}</span>
                    <ArrowUpRight className="relative h-5 w-5 text-muted transition-all duration-500 group-hover:rotate-45 group-hover:text-fg" />
                  </a>
                </Reveal>
              ))}
            </ul>

            {/* Collaborations */}
            <Reveal delay={0.1} className="mt-10 rounded-[28px] border border-line bg-bg p-6 sm:p-8">
              <p className="eyebrow">Brands &amp; creators</p>
              <p className="mt-3 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Let&rsquo;s create something <span className="font-serif italic font-normal text-signal-ink">together.</span>
              </p>
              <p className="mt-3 text-muted">Open to brand partnerships, sponsored content and AI &amp; tech product reviews.</p>
              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('contact-topic', { detail: 'Brand collaboration' }));
                  scrollToId('contact-form', -96);
                }}
                className="group mt-6 inline-flex items-center gap-2 rounded-full bg-fg px-5 py-3 font-medium text-bg transition-colors hover:bg-signal hover:text-on-signal"
              >
                Collaborate with me <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
              </button>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
