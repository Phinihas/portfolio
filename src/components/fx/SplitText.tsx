import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

type Props = {
  text: string;
  className?: string;
  /** split by "chars" for headlines, "words" for longer lines */
  by?: 'chars' | 'words';
  delay?: number;
  stagger?: number;
  /** animate when mounted (hero) or when scrolled into view */
  trigger?: 'mount' | 'inView';
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p';
};

/**
 * Masked line reveal: each word (or character) rises out of an overflow-hidden
 * slot. Screen readers get the plain string via a visually hidden copy;
 * under reduced motion the text renders statically.
 */
export const SplitText: React.FC<Props> = ({
  text,
  className,
  by = 'words',
  delay = 0,
  stagger,
  trigger = 'inView',
  as = 'span',
}) => {
  const Tag = motion[as];
  const reduced = useReducedMotion();
  if (reduced) {
    const Plain = as;
    return <Plain className={className}>{text}</Plain>;
  }
  const step = stagger ?? (by === 'chars' ? 0.03 : 0.06);
  const words = text.split(' ');
  let index = 0;

  const animateProps =
    trigger === 'mount'
      ? { initial: 'hidden', animate: 'show' }
      : { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '-10% 0px' } };

  return (
    <Tag className={className} {...animateProps}>
      <span className="sr-only">{text}</span>
      {words.map((word, wi) => (
        <span key={wi} aria-hidden className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
          {(by === 'chars' ? Array.from(word) : [word]).map((part, pi) => {
            const i = index++;
            return (
              <motion.span
                key={pi}
                className="inline-block will-change-transform"
                variants={{
                  hidden: { y: '110%', rotate: by === 'chars' ? 6 : 2 },
                  show: {
                    y: '0%',
                    rotate: 0,
                    transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: delay + i * step },
                  },
                }}
              >
                {part}
              </motion.span>
            );
          })}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </Tag>
  );
};
