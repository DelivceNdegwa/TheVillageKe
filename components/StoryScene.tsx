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
    let cleanup = () => {};
    const ctx = gsap.context(() => {
      gsap.set('.ss-c', { opacity: 0 });
      gsap.set('.ss-cta', { autoAlpha: 0, y: 20 });
      gsap.set('.ss-bg-1, .ss-bg-2', { autoAlpha: 0 });
      const tl = gsap.timeline({ paused: true });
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
      tl.add(() => { el.querySelector('.ss-c.caret')?.classList.remove('caret'); }, at + 1.6);
      // A speed bump, not a wall: while it types and is on screen, scrolling is heavier, and
      // scrolling on fast-forwards the typing instead of skipping it, so the whole paragraph is
      // always seen. After a couple of seconds of determined scrolling, or once it is written,
      // scrolling is back to normal.
      const w = window as unknown as { __scrollDamp?: number };
      let typing = false, inView = false, pushed = 0, lastPush = 0;
      const damp = () => { w.__scrollDamp = typing && inView && pushed < 2.5 ? 0.32 : 1; };
      const push = () => {
        if (!typing || !inView) return;
        const now = performance.now();
        if (now - lastPush < 400) pushed += (now - lastPush) / 1000; // time spent scrolling on
        lastPush = now;
        tl.timeScale(4);
        damp();
      };
      const keys = (e: KeyboardEvent) => { if (['ArrowDown', 'PageDown', ' ', 'End'].includes(e.key)) push(); };
      addEventListener('wheel', push, { passive: true });
      addEventListener('touchmove', push, { passive: true });
      addEventListener('keydown', keys);
      tl.eventCallback('onComplete', () => { el.classList.add('is-written'); el.classList.remove('is-typing'); typing = false; damp(); });
      el.classList.add('is-ready');
      io = new IntersectionObserver(([e]) => {
        inView = e.intersectionRatio >= 0.45;
        if (inView && !typing && tl.progress() === 0) { typing = true; el.classList.add('is-typing'); tl.play(); }
        damp();
      }, { threshold: [0, 0.45] });
      io.observe(el);
      cleanup = () => { removeEventListener('wheel', push); removeEventListener('touchmove', push); removeEventListener('keydown', keys); w.__scrollDamp = 1; };
    }, el);
    return () => { io?.disconnect(); cleanup(); ctx.revert(); };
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
        <p className="ss-hint" aria-hidden="true">Keep scrolling to continue</p>
        <div className="ss-cta">
          <p>The windows, the brass booths, the private room, the lounge: walk them all, morning to late.</p>
          <Go className="btn btn-brass" href="/reserve#tour">Take a tour</Go>
        </div>
      </div>
    </section>
  );
}
