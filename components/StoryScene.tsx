'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { startStoryTour, storyTourActive } from '@/lib/storyTour';
import { Go } from './Veil';

gsap.registerPlugin(ScrollTrigger);

// "Our story", in its own chapter: the room fills the screen and the paragraph writes itself
// in, a few words at a time, as you scroll (or as the page scrolls itself for you), with the
// room behind changing as the reading reaches each part.
const LINES: { words: string; keys: string[]; photo: string }[] = [
  { words: 'In every village, there is a place where people come together,', keys: ['village,', 'together,'], photo: 'room-aisle' },
  { words: 'where laughter is shared and conversations flow,', keys: ['laughter', 'flow,'], photo: 'room-fins' },
  { words: 'and meals bring everyone closer.', keys: ['closer.'], photo: 'wall-lattice' },
];

export function StoryScene() {
  const root = useRef<HTMLElement>(null);

  // scrolling down into the chapter plays the story by itself (once), until you take over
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
      if (p < -0.2) played = false; // back above it: it may play again
      if (played || !down || storyTourActive() || (window as unknown as { __noTour?: boolean }).__noTour) return;
      if (p > -0.02 && p < 0.5) { played = true; startStoryTour(0.6); }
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

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.8 } });
      tl.fromTo('.story-scene-k', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 0);
      LINES.forEach((_, i) => {
        const at = 0.15 + i * 1.1;
        tl.fromTo(`.ss-part-${i} .w`, { opacity: 0, y: '0.35em', filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', stagger: 0.09, duration: 0.25, ease: 'power2.out' }, at);
        if (i > 0) tl.fromTo(`.ss-bg-${i}`, { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1.02, duration: 0.6 }, at - 0.1);
      });
      // then the invitation: see the rest of the room for yourself
      tl.fromTo('.ss-cta', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' }, 0.15 + (LINES.length - 1) * 1.1 + 0.55);
      tl.to({}, { duration: 0.4 });
      // once fully written, the paragraph stays written, even when scrolling back up
      const writtenAt = (0.15 + (LINES.length - 1) * 1.1 + 0.4) / tl.duration();
      tl.eventCallback('onUpdate', () => { if (tl.progress() >= writtenAt) el.classList.add('is-written'); });
      return () => el.classList.remove('is-written');
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="story" ref={root} className="story-scene" data-room="room-aisle" data-place="Our story" aria-labelledby="ss-title">
      <div className="ss-sticky">
        <div className="ss-room" aria-hidden="true">
          {LINES.map((l, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={l.photo} className={`ss-bg ss-bg-${i}`} src={`/img/${l.photo}.webp`} alt="" loading="lazy" />
          ))}
        </div>
        <h2 id="ss-title" className="story-scene-k">Our story</h2>
        <p className="ss-text">
          {LINES.map((l, i) => (
            <span key={i} className={`ss-part ss-part-${i}`}>
              {l.words.split(' ').map((w, j) => <span key={j} className={`w${l.keys.includes(w) ? ' ss-key' : ''}`}>{w} </span>)}
            </span>
          ))}
        </p>
        <div className="ss-cta">
          <p>The windows, the brass booths, the private room, the lounge: walk them all, morning to late.</p>
          <Go className="btn btn-brass" href="/reserve#tour">Take a tour</Go>
        </div>
      </div>
      {/* the story tour stops here, with the paragraph complete */}
      <span id="story-end" className="ss-end" aria-hidden="true" />
    </section>
  );
}
