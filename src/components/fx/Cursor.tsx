import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useFinePointer } from '../../hooks/useMediaQuery';
import { prefersReducedMotion } from '../../lib/smoothScroll';

/**
 * Two-part cursor: a precise dot plus a lagging ring that grows over
 * interactive elements. Elements can set data-cursor="View" to show a label.
 * Only active on fine pointers with motion allowed; touch users keep defaults.
 */
export const Cursor: React.FC = () => {
  const fine = useFinePointer();
  const enabled = fine && !prefersReducedMotion();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 260, damping: 26, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 260, damping: 26, mass: 0.6 });
  const [label, setLabel] = useState('');
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-custom-cursor');
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      const target = (e.target as HTMLElement)?.closest?.('a, button, [data-cursor], input, textarea, [role="button"]');
      setHovering(!!target && !target.matches('input, textarea'));
      setLabel(target?.getAttribute('data-cursor') ?? '');
    };
    const leave = () => setVisible(false);
    const down = () => {
      setPressed(true);
      setLabel(''); // the target usually changes after a click (e.g. a modal opens)
    };
    const up = () => setPressed(false);
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const size = label ? 88 : hovering ? 56 : 32;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100]" style={{ opacity: visible ? 1 : 0 }}>
      <motion.div
        className={`absolute left-0 top-0 rounded-full flex items-center justify-center ${label ? '' : 'mix-blend-difference'}`}
        style={{ x: rx, y: ry, translateX: '-50%', translateY: '-50%' }}
        animate={{
          width: size,
          height: size,
          backgroundColor: label ? 'rgba(212,255,58,1)' : 'rgba(212,255,58,0)',
          scale: pressed ? 0.85 : 1,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      >
        <span className="absolute inset-0 rounded-full border" style={{ borderColor: label ? 'transparent' : 'rgba(243,239,231,0.9)' }} />
        {label && <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0b0b0c]">{label}</span>}
      </motion.div>
      <motion.div
        className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#f3efe7] mix-blend-difference"
        style={{ x, y, translateX: '-50%', translateY: '-50%' }}
        animate={{ opacity: label ? 0 : 1 }}
      />
    </div>
  );
};
