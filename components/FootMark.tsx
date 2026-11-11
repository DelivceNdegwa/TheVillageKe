'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef } from 'react';
import { Emblem } from './Emblem';

gsap.registerPlugin(ScrollTrigger);

// The sign-off, after Bending Spoons: the name set huge across the footer with the knot
// standing in for the space between the words, and a short line in script beneath.
// The letters rise into place as the footer comes up, the knot turns a quarter, and each
// letter lifts when the pointer passes over it.
const WORDS = ['THE', 'VILLAGE'];

export function FootMark() {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } })
        .fromTo(el.querySelectorAll('.fm-l'), { yPercent: 110, rotate: 6 }, { yPercent: 0, rotate: 0, stagger: 0.05, ease: 'power3.out' }, 0)
        .fromTo(el.querySelector('.fm-knot'), { scale: 0.3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, ease: 'power3.out' }, 0.15)
        .fromTo(el.querySelector('.fm-line'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0 }, 0.5);
      // the knot turns with the scroll: clockwise on the way down, back the other way going up
      gsap.fromTo(el.querySelector('.fm-knot'), { rotate: -360 }, { rotate: 0, ease: 'none', scrollTrigger: { trigger: el.closest('footer') ?? el, start: 'top bottom', end: 'bottom bottom', scrub: 0.5 } });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="fm" aria-label="The Village. Breakfast, brunch and dinner, and everything in between.">
      <p className="fm-word" aria-hidden="true">
        {WORDS.map((w, wi) => (
          <span key={w} className="fm-group">
            {wi === 1 && <span className="fm-clip fm-knot-wrap"><Emblem className="fm-knot" /></span>}
            {[...w].map((c, i) => <span key={i} className="fm-clip"><span className="fm-l">{c}</span></span>)}
          </span>
        ))}
      </p>
      <p className="fm-line" aria-hidden="true">Breakfast, brunch &amp; dinner. <em>And everything in between.</em></p>
    </div>
  );
}
