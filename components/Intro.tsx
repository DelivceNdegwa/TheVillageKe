'use client';

import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { EMBLEM_PATH } from '@/lib/emblem';
import { firstScreenImages, loadingLine } from '@/lib/loading';
import { reduced } from './SmoothScroll';

// The welcome screen (once per visit): the knot turns while the page loads, a counter shows how
// much has arrived, then the knot settles and the page opens.
// The percentage follows the real loading of the page's images and fonts.
export function Intro() {
  const box = useRef<HTMLDivElement>(null);
  const knot = useRef<SVGSVGElement>(null);
  const [done, setDone] = useState(false);
  const [pct, setPct] = useState(0);
  const [line, setLine] = useState('Loading your experience');
  const show = useRef<boolean | null>(null); // decided once, even when React runs effects twice

  useEffect(() => {
    if (show.current === null) {
      let seen = false;
      try { seen = sessionStorage.getItem('village-intro') === '1'; sessionStorage.setItem('village-intro', '1'); } catch { /* private mode */ }
      show.current = !seen && !reduced();
    }
    if (!show.current) { setDone(true); return; }
    document.documentElement.classList.add('is-intro');
    setLine(loadingLine(location.pathname + location.hash));

    // the knot keeps turning until loading is done
    const spin = gsap.to(knot.current, { rotate: 360, duration: 2.4, ease: 'none', repeat: -1 });

    // real progress: the images in the first screens, plus fonts
    const imgs = firstScreenImages();
    const total = imgs.length + 1;
    let loaded = 0;
    const tick = () => { loaded++; };
    imgs.forEach((im) => { if (im.complete) loaded++; else { im.addEventListener('load', tick, { once: true }); im.addEventListener('error', tick, { once: true }); } });
    document.fonts.ready.then(tick);

    // the shown number eases toward the real one, never faster than feels natural
    // carry on from where the bar's own pre-start animation has got to (see .intro .load-bar)
    const shown = { v: 55 * Math.min(1, performance.now() / 2500) };
    let finished = false;
    // back within a month: everything is cached, so the welcome is brief
    let back = false;
    try { const t = Number(localStorage.getItem('village-back')); back = t > 0 && Date.now() - t < 30 * 864e5; localStorage.setItem('village-back', String(Date.now())); } catch { /* private mode */ }
    const step = () => {
      const real = Math.min(1, loaded / total);
      const minTime = Math.min(1, performance.now() / (back ? 500 : 1200)); // since the page started; long enough to read, no longer
      const target = Math.min(real, minTime) * 100;
      shown.v += (target - shown.v) * 0.2;
      if (target >= 99.5 && shown.v > 97) shown.v = 100;
      setPct(Math.floor(shown.v));
      if (shown.v >= 100 && !finished) { finished = true; finish(); }
    };
    gsap.ticker.add(step);
    // never wait longer than 6 seconds
    const fallback = setTimeout(() => { loaded = total; }, 4000);
    // if animation frames are paused (a tab opened in the background), still open the page
    const hard = setTimeout(() => { if (!finished) { finished = true; gsap.ticker.remove(step); spin.kill(); document.documentElement.classList.remove('is-intro'); setDone(true); } }, 7000);

    let tl: gsap.core.Timeline | null = null;
    const finish = () => {
      gsap.ticker.remove(step);
      spin.kill();
      const r = Number(gsap.getProperty(knot.current, 'rotate')) || 0;
      tl = gsap.timeline({ onComplete: () => { document.documentElement.classList.remove('is-intro'); setDone(true); } });
      tl.to(knot.current, { rotate: Math.ceil(r / 90) * 90 + 90, duration: 0.6, ease: 'power3.out' })
        .to('.intro .load-bar, .intro .load-line', { autoAlpha: 0, duration: 0.3 }, 0.1)
        .to(box.current, { clipPath: 'inset(0 0 100% 0)', duration: 0.75, ease: 'power4.inOut' }, 0.3);
    };

    return () => {
      gsap.ticker.remove(step);
      spin.kill();
      tl?.kill();
      clearTimeout(fallback);
      clearTimeout(hard);
      imgs.forEach((im) => { im.removeEventListener('load', tick); im.removeEventListener('error', tick); });
      document.documentElement.classList.remove('is-intro');
    };
  }, []);

  if (done) return null;
  return (
    <div ref={box} className="intro" role="progressbar" aria-label={line} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <svg ref={knot} viewBox="0 0 1000 1000" className="intro-knot" aria-hidden="true">
        <path d={EMBLEM_PATH} fill="#b89b68" />
      </svg>
      <div className="load-bar" aria-hidden="true" style={pct ? ({ '--p': `${pct}%` } as React.CSSProperties) : undefined}><i /></div>
      <p className="load-line">{line}</p>
    </div>
  );
}
