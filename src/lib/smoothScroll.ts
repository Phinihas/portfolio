import Lenis from 'lenis';

let lenis: Lenis | null = null;
let rafId = 0;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Smooth wheel scrolling (desktop). Touch devices keep native momentum scrolling. */
export function initSmoothScroll() {
  if (lenis || prefersReducedMotion()) return () => {};
  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
  const loop = (time: number) => {
    lenis?.raf(time);
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(rafId);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToId(id: string, offset = -72) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) {
    const l = lenis;
    // Content above can change height mid-scroll (reveals, sticky stacks), so
    // check where we landed and correct once if needed.
    l.scrollTo(el, {
      offset,
      duration: 1.4,
      onComplete: () => {
        if (Math.abs(el.getBoundingClientRect().top + offset) > 4) l.scrollTo(el, { offset, duration: 0.5 });
      },
    });
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }
  if (document.querySelector(`section#${id}`)) history.replaceState(null, '', `#${id}`);
}

export function scrollToTop() {
  // Never let a leftover lock (menu/modal) swallow the jump.
  document.documentElement.style.overflow = '';
  const fallback = () => {
    if (window.scrollY > 2) window.scrollTo({ top: 0, behavior: 'auto' });
  };
  if (lenis) {
    lenis.start();
    lenis.scrollTo(0, { duration: 1.6, force: true, onComplete: fallback });
    window.setTimeout(fallback, 2200); // belt and braces if the animation is interrupted
  } else {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    window.setTimeout(fallback, 1200);
  }
  history.replaceState(null, '', window.location.pathname + window.location.search);
}

/** Freeze page scroll while a modal or overlay menu is open. */
export function setScrollLocked(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}
