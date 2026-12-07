import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

/** Fade + rise when scrolled into view. */
export const Reveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: 'div' | 'li' | 'section' | 'p';
}> = ({ children, delay = 0, y = 40, className, as = 'div' }) => {
  const Tag = motion[as];
  const reduced = useReducedMotion();
  return (
    <Tag
      className={className}
      initial={reduced ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </Tag>
  );
};
