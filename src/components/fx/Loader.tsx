import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { prefersReducedMotion } from '../../lib/smoothScroll';

/**
 * Intro sequence: a 000→100 counter and name, then the curtain lifts.
 * Shown once per browser session and skipped entirely for reduced motion.
 * It never waits on network — it is a fixed ~1.4 s timeline.
 */
export const Loader: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [show] = useState(() => {
    try {
      return !prefersReducedMotion() && !sessionStorage.getItem('intro-seen');
    } catch {
      return false;
    }
  });
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(show);

  useEffect(() => {
    if (!show) {
      onDone();
      return;
    }
    let raf = 0;
    const start = performance.now();
    const DURATION = 1300;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      setCount(Math.round((1 - Math.pow(1 - t, 3)) * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else
        setTimeout(() => {
          try {
            sessionStorage.setItem('intro-seen', '1');
          } catch {
            /* private mode */
          }
          setOpen(false);
          onDone();
        }, 180);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="status"
          aria-label="Loading portfolio"
          className="fixed inset-0 z-[95] flex flex-col justify-between bg-[#0b0b0c] p-6 sm:p-10 text-[#f3efe7]"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          initial={{ clipPath: 'inset(0 0 0% 0)' }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="flex justify-between font-mono text-xs uppercase tracking-[0.2em] text-[#a19d94]">
            <span>Phinihas Gandi</span>
            <span>Portfolio — {new Date().getFullYear()}</span>
          </div>
          <div className="overflow-hidden">
            <motion.p
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="font-serif italic text-[clamp(2rem,6vw,5rem)] leading-none"
            >
              engineering <span className="text-[#d4ff3a]">intelligent</span> systems
            </motion.p>
          </div>
          <div className="flex items-end justify-between">
            <div className="h-px flex-1 mr-6 bg-[#f3efe7]/15 relative overflow-hidden">
              <span className="absolute inset-y-0 left-0 bg-[#d4ff3a]" style={{ width: `${count}%` }} />
            </div>
            <span className="font-display font-semibold tabular-nums text-[clamp(4rem,14vw,12rem)] leading-[0.8] tracking-tighter">
              {String(count).padStart(3, '0')}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
