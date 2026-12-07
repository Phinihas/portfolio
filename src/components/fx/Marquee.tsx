import React from 'react';
import { motion, useScroll, useVelocity, useSpring, useTransform } from 'motion/react';

/** Infinite ticker that skews with scroll velocity — the page "leans" as you scroll. */
export const Marquee: React.FC<{ items: string[]; className?: string; reverse?: boolean; duration?: number }> = ({
  items,
  className,
  reverse,
  duration = 40,
}) => {
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 120, damping: 40 });
  const skewX = useTransform(velocity, [-2500, 2500], [8, -8], { clamp: true });
  const row = [...items, ...items];
  return (
    <div className={`relative overflow-hidden ${className ?? ''}`} aria-hidden>
      <motion.div style={{ skewX }}>
        <div
          className="flex w-max animate-marquee"
          style={{ ['--marquee-duration' as string]: `${duration}s`, animationDirection: reverse ? 'reverse' : 'normal' }}
        >
          {row.map((item, i) => (
            <span key={i} className="flex items-center gap-8 pr-8 whitespace-nowrap">
              <span>{item}</span>
              <span className="text-signal-ink">✦</span>
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  );
};
