'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EMBLEM_PATH } from '@/lib/emblem';
import { site } from '@/lib/site';
import { startStoryTour, storyTourActive } from '@/lib/storyTour';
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

// The story, typed into the hero itself once the doors open (computers)
const LINES: { words: string; keys: string[]; photo: string }[] = [
  { words: 'In every village, there is a place where people come together,', keys: ['village,', 'together,'], photo: 'room-aisle' },
  { words: 'where laughter is shared and conversations flow,', keys: ['laughter', 'flow,'], photo: 'room-fins' },
  { words: 'and meals bring everyone closer.', keys: ['closer.'], photo: 'wall-lattice' },
];

export function HeroFilm() {
  const root = useRef<HTMLElement>(null);

  // scrolling down out of the welcome plays the story by itself (once), until you take over
  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let played = false;
    let last = scrollY;
    const on = () => {
      const y = scrollY;
      const down = y > last;
      last = y;
      const p = (y - el.offsetTop) / Math.max(1, el.offsetHeight - innerHeight);
      if (p < 0.005) played = false; // back at the welcome: it may play again
      if (played || !down || storyTourActive() || (window as unknown as { __noTour?: boolean }).__noTour) return;
      if (p > 0.005 && p < 0.6) { played = true; startStoryTour(0.8); }
    };
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);

  // arriving from another page on "Our story" starts the tour once the page has settled
  useEffect(() => {
    if (location.hash !== '#story') return;
    const t = setTimeout(startStoryTour, 1100);
    return () => clearTimeout(t);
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
      // the story reads as one paragraph: it fades in, then its words light up in order as you
      // scroll, and the room behind changes as the reading reaches each part
      tl.fromTo('.hero-story', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 0.85);
      LINES.forEach((_, i) => {
        const at = 0.9 + i * 1.2;
        // words not yet reached stay hidden: the paragraph writes itself in as you scroll
        tl.fromTo(`.hero-part-${i} .w`, { opacity: 0, y: '0.35em', filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', stagger: 0.09, duration: 0.25, ease: 'power2.out' }, at);
        if (i > 0) tl.fromTo(`.hero-bg-${i}`, { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1.02, duration: 0.6 }, at - 0.1);
      });
      tl.to({}, { duration: 0.1 });
      // once fully written, the paragraph stays written, even when scrolling back up
      const writtenAt = (0.9 + (LINES.length - 1) * 1.2 + 0.4) / tl.duration();
      const st = tl.scrollTrigger!;
      const place = () => {
        const a = el.querySelector<HTMLElement>('.film-story-anchor');
        if (a) a.style.top = `${(st.end - st.start) * (0.86 / tl.duration())}px`;
      };
      place();
      ScrollTrigger.addEventListener('refresh', place);
      tl.eventCallback('onUpdate', () => { if (tl.progress() >= writtenAt) el.classList.add('is-written'); });
      return () => { ScrollTrigger.removeEventListener('refresh', place); el.classList.remove('is-written'); };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="film" aria-labelledby="film-title" data-room="room-evening" data-place="Kilimani Mall rooftop">
      {/* "Our story" lands here: just as the paragraph starts writing itself */}
      <span id="story" className="film-story-anchor" aria-hidden="true" />
      <div className="film-sticky">
        <div className="hero-room" aria-hidden="true">
          {LINES.map((l, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={l.photo} className={`hero-bg hero-bg-${i}`} src={`/img/${l.photo}.webp`} alt="" loading="lazy" />
          ))}
        </div>
        <div className="film-panels" aria-hidden="true">
          {PANELS.map((p, i) => <Panel key={p.video} {...p} i={i} />)}
        </div>
        <div className="film-copy">
          <svg className="film-knot" viewBox="0 0 1000 1000" aria-hidden="true"><path d={EMBLEM_PATH} pathLength={1} /></svg>
          <h1 id="film-title" className="film-title"><span className="film-pre">Welcome to</span><span className="film-mark">The Village</span></h1>
          <p className="film-line">Breakfast, brunch, dinner <span className="script">&amp; everything in between</span></p>
          <div className="film-actions">
            <a className="btn btn-brass" href={`tel:${site.tel}`}>Book a table</a>
            <Go className="btn btn-line" href="/menu">See the menu</Go>
          </div>
          <p className="film-where">{site.where} &middot; Tigoni Road, Nairobi</p>
        </div>
        <p className="hero-story">
          {LINES.map((l, i) => (
            <span key={i} className={`hero-part hero-part-${i}`}>
              {l.words.split(' ').map((w, j) => <span key={j} className={`w${l.keys.includes(w) ? ' hero-key' : ''}`}>{w} </span>)}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
