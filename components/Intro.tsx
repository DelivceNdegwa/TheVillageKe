'use client';

import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { EMBLEM_PATH } from '@/lib/emblem';
import { reduced } from './SmoothScroll';

// First visit only: the knot draws itself in brass, fills, and the page opens behind it
export function Intro() {
  const box = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('village-intro') === '1'; sessionStorage.setItem('village-intro', '1'); } catch { /* private mode */ }
    if (seen || reduced()) { setDone(true); return; }
    const p = line.current!;
    const len = p.getTotalLength();
    document.documentElement.classList.add('is-intro');
    const tl = gsap.timeline({ onComplete: () => { document.documentElement.classList.remove('is-intro'); setDone(true); } });
    tl.set(p, { strokeDasharray: len, strokeDashoffset: len, fillOpacity: 0 })
      .to(p, { strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut' })
      .to(p, { fillOpacity: 1, duration: 0.4 }, '-=0.25')
      .to('.intro-word', { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out' }, '-=0.2')
      .to(box.current, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'power4.inOut' }, '+=0.35');
    return () => { tl.kill(); document.documentElement.classList.remove('is-intro'); };
  }, []);

  if (done) return null;
  return (
    <div ref={box} className="intro" aria-hidden="true">
      <svg viewBox="0 0 1000 1000" className="intro-knot">
        <path ref={line} d={EMBLEM_PATH} fill="#b89b68" stroke="#d8c39a" strokeWidth="3" />
      </svg>
      <p className="intro-word">In every village…</p>
    </div>
  );
}
