import React, { useEffect, useRef, useState } from 'react';
import { animate, useInView } from 'motion/react';
import { prefersReducedMotion } from '../../lib/smoothScroll';

/** Counts up to a real, verified value when scrolled into view. */
export const Counter: React.FC<{ value: number; decimals?: number; suffix?: string; className?: string }> = ({
  value,
  decimals = 0,
  suffix = '',
  className,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  const [n, setN] = useState(prefersReducedMotion() ? value : 0);
  useEffect(() => {
    if (!inView || prefersReducedMotion()) return;
    const controls = animate(0, value, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: setN });
    return () => controls.stop();
  }, [inView, value]);
  return (
    <span ref={ref} className={className}>
      <span aria-hidden>{n.toFixed(decimals)}{suffix}</span>
      <span className="sr-only">{value.toFixed(decimals)}{suffix}</span>
    </span>
  );
};
