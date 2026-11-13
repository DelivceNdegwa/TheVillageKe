'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EMBLEM_PATH } from '@/lib/emblem';
import { site } from '@/lib/site';
import { Go } from './Veil';

gsap.registerPlugin(ScrollTrigger);

// The opening: three tall panels of film from The Village, the way their own reels are shot
// (vertical), side by side: the room, a plate from the kitchen, and guests at the tables, so it
// reads as a restaurant at first glance. Phones get the middle (food) panel, full screen.
// Clips live in /public/video; until they are added each panel shows its photograph instead,
// moving slowly.
const PANELS = [
  { video: '/video/hero-1.mp4', still: 'room-evening', label: 'The dining room' },
  { video: '/video/hero-2.mp4', still: 'platter-table', label: 'From the kitchen' },
  { video: '/video/hero-3.mp4', still: 'room-fins', label: 'Guests at the tables' },
];

function Panel({ video, still, i }: { video: string; still: string; i: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [film, setFilm] = useState(true);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setFilm(false); return; }
    v.play().catch(() => {});
  }, []);
  return (
    <div className="film-panel" style={{ '--i': i } as React.CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="film-still" src={`/img/${still}.webp`} alt="" />
      {film && <video ref={ref} className="film-video" src={video} muted loop playsInline autoPlay preload="metadata" onError={() => setFilm(false)} onLoadedData={(e) => e.currentTarget.classList.add('is-ready')} />}
    </div>
  );
}

export function HeroFilm() {
  const root = useRef<HTMLElement>(null);

  // once the doors have opened onto the room, the page carries on by itself to "A day here",
  // so there is no empty scroll in between; any touch, wheel or key takes over again
  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    type L = { scrollTo: (y: number, o?: object) => void };
    let pulled = false;
    let raised = true; // only after reaching "A day here" does scrolling up glide home
    let last = scrollY;
    let busy = false;
    const stop = () => { busy = false; };
    const on = () => {
      const y = scrollY;
      const down = y > last;
      last = y;
      const p = (y - el.offsetTop) / Math.max(1, el.offsetHeight - innerHeight);
      if (p < 0.05) pulled = false; // back at the welcome: it may carry on again
      const dayEl = document.getElementById('day');
      const dayTop = dayEl ? dayEl.getBoundingClientRect().top + y : Infinity;
      if (y >= dayTop - 8) raised = false; // back in "A day here": scrolling up may glide home again
      if (busy || (window as unknown as { __noTour?: boolean }).__noTour) return;
      const lenis = (window as unknown as { __lenis?: L }).__lenis;
      // heading back up out of "A day here" into the hero: glide all the way up to the welcome
      if (!down && !raised && y > el.offsetTop + 40 && y < dayTop - 30) {
        if (!lenis) return;
        raised = true; busy = true; pulled = true;
        lenis.scrollTo(el.offsetTop, { duration: 1.2, lock: true, force: true, easing: (t: number) => 1 - Math.pow(1 - t, 3), onComplete: stop });
        return;
      }
      if (pulled || !down) return;
      if (p > 0.62 && p < 1) {
        const day = document.getElementById('day');
        if (!day || !lenis) return;
        pulled = true; busy = true;
        lenis.scrollTo(day.getBoundingClientRect().top + scrollY, { duration: 1.2, lock: true, force: true, easing: (t: number) => 1 - Math.pow(1 - t, 3), onComplete: stop });
      }
    };
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);

  // On a computer the opening is one long scene: the welcome lifts away, the three panels open
  // like doors onto the dining room, and the story types in a line at a time while the room
  // behind changes. Then the page moves on.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.8 } });
      tl.to('.film-copy', { y: -60, autoAlpha: 0, filter: 'blur(10px)', duration: 0.35, ease: 'power1.in' }, 0)
        .to('.film-panel:nth-child(1)', { xPercent: -105, rotateY: 8, duration: 0.7 }, 0.2)
        .to('.film-panel:nth-child(3)', { xPercent: 105, rotateY: -8, duration: 0.7 }, 0.2)
        .to('.film-panel:nth-child(2)', { scale: 0.82, autoAlpha: 0, duration: 0.7 }, 0.25)
        .to('.film-panels', { backgroundColor: 'rgba(12, 13, 10, 0)', duration: 0.4 }, 0.3);
      tl.fromTo('.hero-bg-0', { scale: 1.12 }, { scale: 1, duration: 0.9 }, 0.2);
      tl.to({}, { duration: 0.25 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="film" aria-labelledby="film-title" data-room="room-evening" data-place="Kilimani Mall rooftop">
      <div className="film-sticky">
        <div className="hero-room" aria-hidden="true">
          {/* the room the doors open onto */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="hero-bg hero-bg-0" src="/img/room-aisle.webp" alt="" />
        </div>
        <div className="film-panels" aria-hidden="true">
          {PANELS.map((p, i) => <Panel key={p.video} {...p} i={i} />)}
        </div>
        <div className="film-copy">
          <svg className="film-knot" viewBox="0 0 1000 1000" aria-hidden="true"><path d={EMBLEM_PATH} pathLength={1} /></svg>
          <h1 id="film-title" className="film-title"><span className="film-pre">Welcome to</span><span className="film-mark">The Village</span></h1>
          <p className="film-line">Breakfast, brunch, dinner <span className="script">&amp; everything in between</span></p>
          <div className="film-actions">
            <Go className="btn btn-brass" href="/reserve">Make a reservation</Go>
            <Go className="btn btn-line" href="/menu">See the menu</Go>
          </div>
          <p className="film-where">{site.where} &middot; Tigoni Road, Nairobi</p>
        </div>
      </div>
    </section>
  );
}
