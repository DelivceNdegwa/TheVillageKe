'use client';

import { ScrollTrigger } from 'gsap/ScrollTrigger';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { ksh } from '@/lib/menu';
import { site } from '@/lib/site';
import { Phone } from './Icons';
import { useStage } from './three/shared';
import { Go } from './Veil';

const DishFrame = dynamic(() => import('./three/DishFrame'), { ssr: false });

export type SigDish = { photo: string; name: string; price: number | string; note?: string; when: string; script: string };

// The signature plates as their own chapter: the dish's real photograph fills one side, its
// story the other, with Call to order right there. Scroll moves to the next plate; the list
// jumps straight to one.
export function SignatureSection({ dishes }: { dishes: SigDish[] }) {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const stage = useStage();
  const n = dishes.length;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      onUpdate: (s) => {
        const at = s.progress * n * 0.999;
        setIndex(Math.min(n - 1, Math.floor(at)));
        // how far through this plate you are: the next one rises as it nears
        el.style.setProperty('--k', String(Math.min(1, at - Math.floor(at))));
      },
    });
    return () => st.kill();
  }, [n]);

  const jump = (i: number) => {
    const el = root.current;
    if (!el) return;
    const y = el.offsetTop + ((el.offsetHeight - innerHeight) * (i + 0.5)) / n;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: 'smooth' });
  };

  const d = dishes[index];
  return (
    <section id="table" ref={root} className="sig card-m" style={{ height: `${n * 85 + 25}vh` }} data-room="room-light" data-place="Signature plates" aria-labelledby="sig-title">
      <div className="sig-sticky">
        <div ref={stage.ref} className="sig-photo" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="sig-still" key={d.photo} src={`/img/${d.photo}.webp`} alt="" />
          {stage.ok && <DishFrame photos={dishes.map((x) => x.photo)} index={index} active={stage.visible} />}
          {/* the next dish arrives at the edge of the table: it rises as you scroll, tap to bring it */}
          {index < n - 1 && (
            <button type="button" className="sig-coming" key={dishes[index + 1].photo} onClick={() => jump(index + 1)} aria-label={`Next plate: ${dishes[index + 1].name}`}>
              <span className="sig-coming-plate">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/img/${dishes[index + 1].photo}.webp`} alt="" />
              </span>
              <span className="sig-coming-name"><i>next to the table</i>{dishes[index + 1].name}</span>
            </button>
          )}
        </div>
        <div className="sig-panel">
          <h2 id="sig-title" className="sig-label">Signature plates</h2>
          <div className="sig-dish" key={d.name} aria-live="polite">
            <p className="sig-script">{d.script}</p>
            <h3>{d.name}</h3>
            {d.note && <p className="sig-note">{d.note}</p>}
            <p className="sig-price"><span>KES</span> {ksh(d.price)}</p>
            <p className="sig-when">{d.when}</p>
          </div>
          <div className="sig-actions">
            <a className="btn btn-brass" href={`tel:${site.tel}`} aria-label={`Call ${site.phone} to order ${d.name}`}><Phone size={16} /> Call to order</a>
            <Go className="btn btn-line" href="/menu">Full menu</Go>
          </div>
          <ol className="sig-index" aria-label="Signature plates">
            {dishes.map((x, i) => (
              <li key={x.name}>
                <button type="button" aria-current={i === index ? 'true' : undefined} onClick={() => jump(i)}>
                  <span>{x.name}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
