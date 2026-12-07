import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useFinePointer } from '../../hooks/useMediaQuery';

/** 3D perspective tilt that follows the pointer, plus a moving glare. */
export const Tilt: React.FC<{ children: React.ReactNode; className?: string; max?: number; glare?: boolean }> = ({
  children,
  className,
  max = 10,
  glare = true,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 150, damping: 18 });
  const sy = useSpring(py, { stiffness: 150, damping: 18 });
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const glareBg = useTransform(
    [sx, sy] as never,
    ([gx, gy]: number[]) => `radial-gradient(circle at ${gx * 100}% ${gy * 100}%, rgba(255,255,255,0.22), transparent 55%)`
  );

  const onMove = (e: React.PointerEvent) => {
    if (!fine || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const [hover, setHover] = React.useState(false);
  const reset = () => {
    setHover(false);
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div style={{ perspective: 1100 }} className={className}>
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={reset}
        style={{ rotateX: fine ? rotateX : 0, rotateY: fine ? rotateY : 0, transformStyle: 'preserve-3d' }}
        className="relative h-full w-full"
      >
        {children}
        {glare && fine && <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: glareBg }} animate={{ opacity: hover ? 1 : 0 }} transition={{ duration: 0.4 }} />}
      </motion.div>
    </div>
  );
};
