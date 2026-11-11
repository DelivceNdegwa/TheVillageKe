'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import dynamic from 'next/dynamic';
import { useLayoutEffect, useRef } from 'react';
import { site } from '@/lib/site';
import { useStage } from './three/shared';

gsap.registerPlugin(ScrollTrigger);
const ChainCurtain = dynamic(() => import('./three/ChainCurtain'), { ssr: false });

// The booths, introduced like a hero. On a computer the chapter opens on closed brass chains
// with the name across them; as you scroll the curtain parts, the booth comes forward and the
// words settle in. Move your pointer through the chains to set them swaying. On phones it is
// a card, and the chains part as it scrolls past.
export function Booths() {
  const root = useRef<HTMLElement>(null);
  const open = useRef(0);
  const stage = useStage();

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);
    // computers: three clear stages, never overlapping. First the name across closed chains,
    // then the curtain parts and the booth comes forward, then the words settle in.
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      el.dataset.stage = 'name';
      // the curtain opens as the section arrives and closes again if you scroll back above it
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top 75%', end: 'top top', scrub: 0.6 } })
        .to(open, { current: 1, ease: 'power2.inOut' }, 0)
        .fromTo('.booths-photo', { scale: 1.15, filter: 'brightness(0.55)' }, { scale: 1, filter: 'brightness(1)' }, 0);
      // then the name gives way to the words
      ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { el.dataset.stage = s.progress < 0.18 ? 'name' : 'copy'; }, onLeaveBack: () => { el.dataset.stage = 'name'; } });
      return () => { delete el.dataset.stage; };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="booths card-m" data-size="l" data-room="booths-chain" data-place="The booths" aria-labelledby="booths-title">
      <div className="booths-sticky">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="booths-photo" src="/img/booth-round.webp" alt="A round booth at The Village, enclosed by brass chain curtains" loading="lazy" />
        <div className="booths-shade" aria-hidden="true" />
        <div ref={stage.ref} className="booths-chains" aria-hidden="true">
          {stage.ok && <ChainCurtain open={open} active={stage.visible} />}
        </div>
        <p className="booths-name" aria-hidden="true">The booths</p>
        <div className="wrap booths-copy">
          <h2 id="booths-title">The <em>booths</em></h2>
          <p>Round tables wrapped in brass chain, for dates, long lunches and the conversations that run late.</p>
          <blockquote>
            <p>&ldquo;The kind that make you wanna sit, eat slow and stay a while.&rdquo;</p>
            <cite>A guest, shared on @thevillage.ke</cite>
          </blockquote>
          <a className="btn btn-brass" href={`tel:${site.tel}`}>Call to book a booth</a>
        </div>
      </div>
    </section>
  );
}
