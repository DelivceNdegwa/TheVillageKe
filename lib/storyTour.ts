'use client';

// "Our story": glide to the start of "In every village…" in the hero, then scroll by itself at a
// reading pace while the paragraph writes in, stopping at "Where good taste meets good energy".
// Any touch, hold, click, wheel or key hands control straight back to the visitor.
type L = { scrollTo: (y: number, o?: { lock?: boolean; duration?: number; immediate?: boolean; easing?: (t: number) => number; onComplete?: () => void; force?: boolean }) => void };

let cancelCurrent: (() => void) | null = null;

export function storyTourActive() { return cancelCurrent !== null; }

export function startStoryTour(glide = 1.4) {
  const lenis = (window as unknown as { __lenis?: L }).__lenis;
  const start = document.getElementById('story');
  const end = document.getElementById('about');
  if (!start || !end) return;
  const y0 = start.getBoundingClientRect().top + scrollY;
  // rest with the card just introduced: its top a little below the header, its heading in full view
  const y1 = end.getBoundingClientRect().top + scrollY - Math.round(innerHeight * (innerWidth >= 1024 ? 0.14 : 0.1));
  if (!lenis || matchMedia('(prefers-reduced-motion: reduce)').matches) { scrollTo({ top: y0 }); return; }

  cancelCurrent?.();
  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    lenis.scrollTo(scrollY, { immediate: true, force: true }); // halt where we are
    off();
  };
  const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
  const off = () => { events.forEach((e) => removeEventListener(e, stop, true)); cancelCurrent = null; };
  cancelCurrent = stop;

  lenis.scrollTo(y0, {
    duration: glide,
    force: true,
    lock: true, // the glide finishes even if the trackpad is still coasting
    onComplete: () => {
      if (stopped) return;
      // listen only once the glide has arrived, so the click that started it doesn't stop it
      // start the reading scroll a frame later, after the glide has fully finished
      requestAnimationFrame(() => {
        if (stopped) return;
        events.forEach((e) => addEventListener(e, stop, { capture: true, passive: true }));
        const px = Math.max(0, y1 - scrollY);
        lenis.scrollTo(y1, { duration: Math.max(3, px / 390), easing: (t) => t, force: true, onComplete: off });
      });
    },
  });
}
