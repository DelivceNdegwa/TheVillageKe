'use client';

import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { posts } from '@/lib/instagram';
import { site } from '@/lib/site';
import { Arrow, Camera } from './Icons';

const handle = (by: string) => `@${by}`;

// "Seen at The Village", after the Bending Spoons hero: you stand inside a curved wall of real
// posts that drifts slowly on its own. Drag to turn it, scrolling gives it a push, and the
// post facing you is captioned with a link to open it on Instagram. Every photo opens its post.
// Phones keep the swipeable row.
export function SeenGallery() {
  const ring = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const n = posts.length;

  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let angle = 0;
    let push = 0;
    let drag: { x: number; a: number; moved: number; t: number; lx: number } | null = null;
    let fling = 0; // degrees per second left over from a throw, slowing like a wheel
    let lastY = scrollY;
    let shown = -1;
    // degrees between posts (wider apart on phones, where the cards are relatively larger)
    let step = 25;
    const readStep = () => { step = Number(getComputedStyle(stage.current ?? document.body).getPropertyValue('--step')) || 25; };
    readStep();
    addEventListener('resize', readStep);
    const tick = (_t: number, dt: number) => {
      if (!ring.current) return;
      const d = Math.min(dt, 50) / 1000;
      const sy = scrollY;
      push += (sy - lastY) * 0.03; // scrolling nudges the wall along
      lastY = sy;
      push *= Math.pow(0.08, d);
      if (!drag) {
        angle += fling * d;
        fling *= Math.pow(0.12, d);
        if (Math.abs(fling) < 2) angle -= (still ? 0 : 4) * d + push * d * 6;
      }
      // place each post on the arc around you; ones that drift behind you wrap to the far side
      const span = n * step;
      let best = 0;
      let bestAbs = 999;
      cards.current.forEach((c, i) => {
        if (!c) return;
        let th = (((i * step + angle) % span) + span) % span;
        if (th > span / 2) th -= span;
        const hidden = Math.abs(th) > 84;
        c.style.visibility = hidden ? 'hidden' : 'visible';
        if (!hidden) c.style.transform = `rotateY(${th}deg) translateZ(calc(var(--r) * -1))`;
        if (Math.abs(th) < bestAbs) { bestAbs = Math.abs(th); best = i; }
      });
      const i = best;
      if (i !== shown) { shown = i; setActive(i); }
    };
    gsap.ticker.add(tick);
    const el = stage.current;
    const down = (e: PointerEvent) => { drag = { x: e.clientX, a: angle, moved: 0, t: performance.now(), lx: e.clientX }; fling = 0; };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.x));
      angle = drag.a - (e.clientX - drag.x) * 0.08; // the wall follows your hand
      const now = performance.now();
      const dt = Math.max(1, now - drag.t) / 1000;
      fling = (-(e.clientX - drag.lx) * 0.08) / dt; // speed of the hand, kept for the throw
      drag.t = now;
      drag.lx = e.clientX;
    };
    const up = () => { drag = null; };
    // a drag should not also count as a click on the photo underneath
    const click = (e: MouseEvent) => { if (lastDrag > 6) { e.preventDefault(); e.stopPropagation(); } };
    let lastDrag = 0;
    const upTrack = () => { if (drag && performance.now() - drag.t > 80) fling = 0; fling = Math.max(-900, Math.min(900, fling)); lastDrag = drag?.moved ?? 0; up(); };
    el?.addEventListener('pointerdown', down);
    addEventListener('pointermove', move);
    addEventListener('pointerup', upTrack);
    el?.addEventListener('click', click, true);
    return () => {
      gsap.ticker.remove(tick);
      removeEventListener('resize', readStep);
      el?.removeEventListener('pointerdown', down);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', upTrack);
      el?.removeEventListener('click', click, true);
    };
  }, [n]);

  const p = posts[active];
  return (
    <section id="seen" className="seen" aria-labelledby="seen-title">
      <div className="seen-head">
        <h2 id="seen-title">Seen at The <em>Village</em></h2>
        <a className="link" href={site.instagram} target="_blank" rel="noopener noreferrer"><Camera size={18} /> Follow @thevillage.ke</a>
      </div>

      <div ref={stage} className="seen-stage">
        <div ref={ring} className="seen-ring">
          {posts.map((x, i) => (
            <a key={x.url} ref={(el) => { cards.current[i] = el; }} href={x.url} target="_blank" rel="noopener noreferrer" draggable={false} className="seen-card" data-on={i === active ? '' : undefined} aria-label={`Open ${handle(x.by)}'s post on Instagram`} tabIndex={-1}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/img/${x.photo}.webp`} alt="" loading="lazy" draggable={false} />
            </a>
          ))}
        </div>
      </div>

      <div className="seen-caption" key={p.url} aria-live="polite">
        <p className="seen-by">{handle(p.by)}</p>
        <p className="seen-text">{p.caption}</p>
        <a className="seen-open" href={p.url} target="_blank" rel="noopener noreferrer"><span>View this post</span><i aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M9 7h8v8" /></svg></i></a>
        <p className="seen-hint" aria-hidden="true">Drag or spin the wall</p>
      </div>

      {/* phones: a swipeable row, every post with its own link */}
      <ul className="seen-row">
        {posts.map((x) => (
          <li key={x.url}>
            <a href={x.url} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/img/${x.photo}.webp`} alt={x.caption} loading="lazy" />
              <span className="seen-row-meta"><b>{handle(x.by)}</b><span>{x.caption}</span><i>Open on Instagram <Arrow size={12} /></i></span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
