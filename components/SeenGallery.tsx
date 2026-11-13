'use client';

import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { type Post, posts } from '@/lib/instagram';
import type { GReview, Ratings } from '@/lib/reviews';
import { site } from '@/lib/site';
import { Arrow, Camera } from './Icons';
import { Go } from './Veil';

const handle = (by: string) => `@${by}`;

// the wall mixes Instagram posts with Google reviews, and one card for the overall rating
type Item = { kind: 'post'; post: Post } | { kind: 'review'; review: GReview } | { kind: 'rating' };
const mix = (ratings: Ratings): Item[] => {
  const out: Item[] = [{ kind: 'rating' }];
  const rv = [...ratings.reviews];
  posts.forEach((post, i) => { out.push({ kind: 'post', post }); if (i % 2 === 1 && rv.length) out.push({ kind: 'review', review: rv.shift()! }); });
  rv.forEach((review) => out.push({ kind: 'review', review }));
  return out;
};
const stars = (n: number) => '★★★★★'.slice(0, Math.round(n)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(n));
const short = (t: string, n = 220) => (t.length > n ? `${t.slice(0, n).replace(/\s+\S*$/, '')}…` : t);
const linkOf = (it: Item, ratings: Ratings) => (it.kind === 'post' ? it.post.url : it.kind === 'review' ? it.review.url ?? ratings.url : ratings.url);

function Face({ it, ratings }: { it: Item; ratings: Ratings }) {
  if (it.kind === 'post') {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`/img/${it.post.photo}.webp`} alt="" loading="lazy" draggable={false} />;
  }
  if (it.kind === 'rating') {
    return (
      <span className="seen-rv seen-rating">
        <small>Google</small>
        <b>{ratings.rating.toFixed(1)}</b>
        <i aria-hidden="true">{stars(ratings.rating)}</i>
        <span>{ratings.count ? `from ${ratings.count.toLocaleString('en-KE')} reviews` : 'Guest rating on Google'}</span>
      </span>
    );
  }
  const r = it.review;
  return (
    <span className="seen-rv">
      <i aria-hidden="true">{stars(r.rating)}</i>
      <q>{short(r.text, 200)}</q>
      <span className="seen-rv-by">{r.photo && /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.photo} alt="" referrerPolicy="no-referrer" />}<b>{r.author}</b><small>{r.when} · Google</small></span>
    </span>
  );
}

// "Seen at The Village", after the Bending Spoons hero: you stand inside a curved wall of real
// posts that drifts slowly on its own. Drag to turn it, scrolling gives it a push, and the
// post facing you is captioned with a link to open it on Instagram. Every photo opens its post.
// Phones keep the swipeable row.
export function SeenGallery({ ratings }: { ratings: Ratings }) {
  const items = mix(ratings);
  const ring = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const n = items.length;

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
        if (Math.abs(fling) < 2) angle -= (still ? 0 : innerWidth < 1024 ? 6 : 4) * d + push * d * 6; // phones drift 1.5x faster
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

  const it = items[active] ?? items[0];
  return (
    <section id="seen" className="seen" aria-labelledby="seen-title">
      <div className="seen-head">
        <h2 id="seen-title">Reviews &amp; <em>posts</em></h2>
        <a className="link" href={ratings.url} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">★</span> {ratings.rating.toFixed(1)} on Google</a>
        <a className="link" href={site.instagram} target="_blank" rel="noopener noreferrer"><Camera size={18} /> Follow @thevillage.ke</a>
      </div>

      <div ref={stage} className="seen-stage">
        <div ref={ring} className="seen-ring">
          {items.map((x, i) => (
            <a key={i} ref={(el) => { cards.current[i] = el; }} href={linkOf(x, ratings)} target="_blank" rel="noopener noreferrer" draggable={false} className="seen-card" data-kind={x.kind} data-on={i === active ? '' : undefined}
              aria-label={x.kind === 'post' ? `Open ${handle(x.post.by)}'s post on Instagram` : x.kind === 'review' ? `Read ${x.review.author}'s review on Google` : 'See The Village on Google'} tabIndex={-1}>
              <Face it={x} ratings={ratings} />
            </a>
          ))}
        </div>
      </div>

      <div className="seen-caption" key={active} aria-live="polite">
        <p className="seen-by">{it.kind === 'post' ? handle(it.post.by) : it.kind === 'review' ? `${it.review.author}, on Google` : 'Google reviews'}</p>
        <p className="seen-text">{it.kind === 'post' ? it.post.caption : it.kind === 'review' ? short(it.review.text, 140) : `Rated ${ratings.rating.toFixed(1)} by guests on Google.`} {it.kind === 'rating' && <Go href="/review">Been here? Leave yours.</Go>}</p>
        <a className="seen-open" href={linkOf(it, ratings)} target="_blank" rel="noopener noreferrer"><span>{it.kind === 'post' ? 'View this post' : it.kind === 'review' ? 'Read on Google' : 'Read the reviews'}</span><i aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M9 7h8v8" /></svg></i></a>
        <p className="seen-hint" aria-hidden="true">Drag or spin the wall</p>
      </div>

      {/* phones: a swipeable row, every post with its own link */}
      <ul className="seen-row">
        {items.map((x, i) => (
          <li key={i} data-kind={x.kind}>
            <a href={linkOf(x, ratings)} target="_blank" rel="noopener noreferrer">
              {x.kind === 'post'
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={`/img/${x.post.photo}.webp`} alt={x.post.caption} loading="lazy" />
                : <span className="seen-row-face"><Face it={x} ratings={ratings} /></span>}
              <span className="seen-row-meta">
                <b>{x.kind === 'post' ? handle(x.post.by) : x.kind === 'review' ? x.review.author : 'Google reviews'}</b>
                <span>{x.kind === 'post' ? x.post.caption : x.kind === 'review' ? x.review.when : `Rated ${ratings.rating.toFixed(1)} by guests`}</span>
                <i>{x.kind === 'post' ? 'Open on Instagram' : 'Open on Google'} <Arrow size={12} /></i>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
