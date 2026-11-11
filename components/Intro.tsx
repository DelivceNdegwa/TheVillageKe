'use client';

import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { EMBLEM_PATH } from '@/lib/emblem';
import { reduced } from './SmoothScroll';

// The welcome screen (once per visit): the knot turns while the page loads, a counter shows how
// much has arrived, then the knot settles, "In every village…" appears and the page opens.
// The percentage follows the real loading of the page's images and fonts.
export function Intro() {
  const box = useRef<HTMLDivElement>(null);
  const knot = useRef<SVGSVGElement>(null);
  const [done, setDone] = useState(false);
  const [pct, setPct] = useState(0);
  const show = useRef<boolean | null>(null); // decided once, even when React runs effects twice

  useEffect(() => {
    if (show.current === null) {
      let seen = false;
      try { seen = sessionStorage.getItem('village-intro') === '1'; sessionStorage.setItem('village-intro', '1'); } catch { /* private mode */ }
      show.current = !seen && !reduced();
    }
    if (!show.current) { setDone(true); return; }
    document.documentElement.classList.add('is-intro');

    // the knot keeps turning until loading is done
    const spin = gsap.to(knot.current, { rotate: 360, duration: 2.4, ease: 'none', repeat: -1 });

    // real progress: the images in the first screens, plus fonts
    const imgs = [...document.querySelectorAll<HTMLImageElement>('.film img, .hero-room img')];
    const total = imgs.length + 1;
    let loaded = 0;
    const tick = () => { loaded++; };
    imgs.forEach((im) => { if (im.complete) loaded++; else { im.addEventListener('load', tick, { once: true }); im.addEventListener('error', tick, { once: true }); } });
    document.fonts.ready.then(tick);

    // the shown number eases toward the real one, never faster than feels natural
    const shown = { v: 0 };
    const started = performance.now();
    let finished = false;
    const step = () => {
      const real = Math.min(1, loaded / total);
      const minTime = Math.min(1, (performance.now() - started) / 1600); // at least ~1.6s, so it reads
      const target = Math.min(real, minTime) * 100;
      shown.v += (target - shown.v) * 0.12;
      if (target >= 99.5 && shown.v > 99.2) shown.v = 100;
      setPct(Math.floor(shown.v));
      if (shown.v >= 100 && !finished) { finished = true; finish(); }
    };
    gsap.ticker.add(step);
    // never wait longer than 6 seconds
    const fallback = setTimeout(() => { loaded = total; }, 6000);

    let tl: gsap.core.Timeline | null = null;
    const finish = () => {
      gsap.ticker.remove(step);
      spin.kill();
      const r = Number(gsap.getProperty(knot.current, 'rotate')) || 0;
      tl = gsap.timeline({ onComplete: () => { document.documentElement.classList.remove('is-intro'); setDone(true); } });
      tl.to(knot.current, { rotate: Math.ceil(r / 90) * 90 + 90, duration: 0.8, ease: 'power3.out' })
        .to('.intro-count', { autoAlpha: 0, y: -10, duration: 0.3 }, 0.1)
        .to('.intro-word', { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out' }, 0.35)
        .to(box.current, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'power4.inOut' }, '+=0.35');
    };

    return () => {
      gsap.ticker.remove(step);
      spin.kill();
      tl?.kill();
      clearTimeout(fallback);
      imgs.forEach((im) => { im.removeEventListener('load', tick); im.removeEventListener('error', tick); });
      document.documentElement.classList.remove('is-intro');
    };
  }, []);

  if (done) return null;
  return (
    <div ref={box} className="intro" role="progressbar" aria-label="Loading The Village" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <svg ref={knot} viewBox="0 0 1000 1000" className="intro-knot" aria-hidden="true">
        <path d={EMBLEM_PATH} fill="#b89b68" />
      </svg>
      <p className="intro-count" aria-hidden="true" style={{ "--p": `${pct}%` } as React.CSSProperties}>{String(pct).padStart(2, '0')}<span>%</span></p>
      <p className="intro-word" aria-hidden="true">In every village…</p>
    </div>
  );
}
