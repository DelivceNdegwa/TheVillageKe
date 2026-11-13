'use client';

// "Our story": glide to the chapter; the paragraph then types itself out on its own.
// Any touch, wheel or key during the glide hands control straight back to the visitor.
type L = { scrollTo: (y: number, o?: { duration?: number; force?: boolean; onComplete?: () => void }) => void };

let active = false;
export function storyTourActive() { return active; }

export function startStoryTour(glide = 1.4) {
  const lenis = (window as unknown as { __lenis?: L }).__lenis;
  const el = document.getElementById('story');
  if (!el) return;
  const y = el.getBoundingClientRect().top + scrollY;
  if (!lenis || matchMedia('(prefers-reduced-motion: reduce)').matches) { scrollTo({ top: y }); return; }
  active = true;
  lenis.scrollTo(y, { duration: glide, force: true, onComplete: () => { active = false; } });
}
