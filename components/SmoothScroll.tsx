'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

gsap.registerPlugin(ScrollTrigger);

export const reduced = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Lenis smooth scrolling, kept in step with GSAP's ScrollTrigger
export function SmoothScroll() {
  const path = usePathname();
  // keep photos and site files on the device for quick return visits (production only)
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, []);
  useEffect(() => {
    if (reduced()) return;
    // a section can ask for heavier scrolling for a moment (Our story while it types): it sets
    // window.__scrollDamp below 1, and each wheel step is scaled by it
    const lenis = new Lenis({
      lerp: 0.1,
      anchors: { offset: 0 },
      virtualScroll: (data) => {
        const k = (window as unknown as { __scrollDamp?: number }).__scrollDamp ?? 1;
        if (k !== 1) { data.deltaY *= k; data.deltaX *= k; }
        return true;
      },
    });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);
  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    // arriving on a link to a part of a page (/reserve#tour, /#seen…): open right there
    if (location.hash) {
      const go = () => {
        const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (!el) return;
        const y = el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
        lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : window.scrollTo(0, y);
      };
      go();
      const t1 = setTimeout(go, 120);
      const t2 = setTimeout(() => { go(); ScrollTrigger.refresh(); }, 600);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
    lenis ? lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0);
    const t = setTimeout(() => ScrollTrigger.refresh(), 300);
    // measure again once every photo and font is in, so pinned sections start and end in the right place
    const loaded = () => ScrollTrigger.refresh();
    if (document.readyState !== 'complete') addEventListener('load', loaded, { once: true });
    return () => { clearTimeout(t); removeEventListener('load', loaded); };
  }, [path]);
  return null;
}
