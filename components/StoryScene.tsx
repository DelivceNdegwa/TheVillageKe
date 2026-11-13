'use client';

import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { Go } from './Veil';

// "Our story", in its own chapter: as it comes into view the paragraph types itself out,
// a letter at a time, while the room behind changes with each line. It plays on its own
// clock, so you can keep scrolling (or stay and read); once written it stays written.
const LINES: { words: string; keys: string[]; photo: string }[] = [
  { words: 'In every village, there is a place where people come together,', keys: ['village,', 'together,'], photo: 'room-aisle' },
  { words: 'where laughter is shared and conversations flow,', keys: ['laughter', 'flow,'], photo: 'room-fins' },
  { words: 'and meals bring everyone closer.', keys: ['closer.'], photo: 'wall-lattice' },
];

export function StoryScene() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.classList.add('is-written'); return; }
    let io: IntersectionObserver | null = null;
    const ctx = gsap.context(() => {
      gsap.set('.ss-c', { opacity: 0 });
      gsap.set('.ss-cta', { autoAlpha: 0, y: 20 });
      gsap.set('.ss-bg-1, .ss-bg-2', { autoAlpha: 0 });
      const tl = gsap.timeline({ paused: true, onComplete: () => el.classList.add('is-written') });
      tl.fromTo('.story-scene-k', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0);
      let at = 0.4;
      LINES.forEach((_, i) => {
        const chars = el.querySelectorAll(`.ss-part-${i} .ss-c`);
        if (i > 0) tl.fromTo(`.ss-bg-${i}`, { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 1.2, ease: 'power2.out' }, at - 0.2);
        // a caret rides on the newest letter
        tl.to(chars, { opacity: 1, duration: 0.01, stagger: { each: 0.034, onStart(this: gsap.core.Tween) { el.querySelector('.ss-c.caret')?.classList.remove('caret'); (this.targets()[0] as HTMLElement).classList.add('caret'); } } }, at);
        at += chars.length * 0.034 + 0.35; // a breath between lines
      });
      tl.to('.ss-cta', { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, at);
      tl.add(() => { el.classList.remove('is-typing'); el.querySelector('.ss-c.caret')?.classList.remove('caret'); }, at + 1.6);
      // start when the chapter is well in view; it carries on whether you stay or scroll on
      el.classList.add('is-ready');
      io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('is-typing'); tl.play(); io?.disconnect(); } }, { threshold: 0.45 });
      io.observe(el);
    }, el);
    return () => { io?.disconnect(); ctx.revert(); };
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
        <p className="ss-text" aria-label={LINES.map((l) => l.words).join(' ')}>
          {LINES.map((l, i) => (
            <span key={i} className={`ss-part ss-part-${i}`} aria-hidden="true">
              {l.words.split(' ').map((w, j) => (
                <span key={j} className={`w${l.keys.includes(w) ? ' ss-key' : ''}`}>
                  {[...`${w} `].map((ch, k) => <span key={k} className="ss-c">{ch}</span>)}
                </span>
              ))}
            </span>
          ))}
        </p>
        <div className="ss-cta">
          <p>The windows, the brass booths, the private room, the lounge: walk them all, morning to late.</p>
          <Go className="btn btn-brass" href="/reserve#tour">Take a tour</Go>
        </div>
      </div>
    </section>
  );
}
