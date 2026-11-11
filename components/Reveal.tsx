'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

gsap.registerPlugin(ScrollTrigger, SplitText);

// Page-wide scroll motion, opt-in by attribute:
// [data-words] lights a paragraph word by word, [data-rise] lifts in once,
// [data-drift] drifts a photo at its own speed, [data-draw] draws SVG lines.
export function Reveal() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('motion');
    // breakpoint-aware: crossing between phone and computer sizes undoes one set and builds the other
    const mm = gsap.matchMedia();
    mm.add({ wide: '(min-width: 1024px)', narrow: '(max-width: 1023px)' }, (c) => {
      const wide = Boolean(c.conditions?.wide);
      document.querySelectorAll<HTMLElement>('[data-card]').forEach((el) => {
        if (wide && el.classList.contains('card-m')) {
          // on a computer a chapter opens from a narrow slit to the full screen, like a door
          gsap.fromTo(el, { clipPath: 'inset(8% 30% 0% 30%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power1.inOut', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 15%', scrub: true } });
          const img = el.querySelector('img');
          if (img) gsap.fromTo(img, { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: true } });
          return;
        }
        gsap.fromTo(el, { clipPath: 'inset(5% 4% 0% 4% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 22px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 35%', scrub: true } });
      });
    });
    const ctx = gsap.context(() => {
      document.querySelectorAll<HTMLElement>('[data-words]').forEach((el) => {
        const s = SplitText.create(el, { type: 'words' });
        gsap.fromTo(s.words, { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 50%', scrub: true } });
      });
      document.querySelectorAll<HTMLElement>('[data-rise]').forEach((el) => {
        gsap.fromTo(el, { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1, ease: 'expo.out', delay: Number(el.dataset.rise) || 0, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
      document.querySelectorAll<HTMLElement>('[data-drift]').forEach((el) => {
        const d = Number(el.dataset.drift) || 1;
        gsap.fromTo(el, { yPercent: 12 * d }, { yPercent: -12 * d, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      document.querySelectorAll<SVGPathElement>('[data-draw] path').forEach((p) => {
        const len = p.getTotalLength();
        gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: p.closest('[data-draw]'), start: 'top 85%', end: 'bottom 40%', scrub: true } });
      });
    });
    const t = setTimeout(() => ScrollTrigger.refresh(), 500);
    return () => { clearTimeout(t); ctx.revert(); mm.revert(); };
  }, [path]);
  return null;
}
