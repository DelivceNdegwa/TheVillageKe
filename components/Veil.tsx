'use client';

import gsap from 'gsap';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { EMBLEM_PATH } from '@/lib/emblem';
import { firstScreenImages, loadingLine } from '@/lib/loading';
import { reduced } from './SmoothScroll';

// Page transition: an olive veil sweeps up while the knot turns a quarter at its centre,
// the next page loads underneath, then the veil lifts away. Links opt in by using <Go>.
let cover: ((href: string) => void) | null = null;

export function Veil() {
  const router = useRouter();
  const path = usePathname();
  const veil = useRef<HTMLDivElement>(null);
  const knot = useRef<SVGSVGElement>(null);
  const count = useRef<HTMLDivElement>(null);
  const say = useRef<HTMLParagraphElement>(null);
  const pending = useRef(false);
  const spin = useRef<gsap.core.Tween | null>(null);
  const shown = useRef({ v: 0, target: 0 });

  // the percentage follows a target: it creeps while the next page is fetched, then follows
  // the real loading of that page's images
  useEffect(() => {
    const step = () => {
      const s = shown.current;
      s.v += (s.target - s.v) * 0.1;
      if (count.current) {
        count.current.style.setProperty('--p', `${s.v}%`);
      }
    };
    gsap.ticker.add(step);
    return () => gsap.ticker.remove(step);
  }, []);

  useEffect(() => {
    cover = (href: string) => {
      const el = veil.current;
      if (!el || reduced()) { router.push(href); return; }
      pending.current = true;
      if (say.current) say.current.textContent = loadingLine(href);
      shown.current = { v: 0, target: 0 };
      spin.current?.kill();
      gsap.timeline()
        .set(el, { display: 'grid', clipPath: 'circle(0% at 50% 100%)' })
        .set(knot.current, { rotate: 0, scale: 1, opacity: 1 })
        .set([count.current, say.current], { autoAlpha: 1 })
        .to(el, { clipPath: 'circle(150% at 50% 100%)', duration: 0.6, ease: 'power3.inOut' })
        .add(() => {
          spin.current = gsap.to(knot.current, { rotate: '+=360', duration: 2.4, ease: 'none', repeat: -1 });
          gsap.to(shown.current, { target: 60, duration: 0.8, ease: 'power1.out' });
          router.push(href);
        });
    };
    return () => { cover = null; };
  }, [router]);

  useEffect(() => {
    const el = veil.current;
    if (!el || !pending.current) return;
    pending.current = false;
    // wait for the new page's first images, counting them in
    const imgs = firstScreenImages();
    const total = imgs.length + 1;
    let loaded = 1;
    const bump = () => { loaded++; shown.current.target = 60 + (40 * loaded) / total; };
    imgs.forEach((im) => { if (im.complete) bump(); else { im.addEventListener('load', bump, { once: true }); im.addEventListener('error', bump, { once: true }); } });
    shown.current.target = Math.max(shown.current.target, 60 + (40 * loaded) / total);
    const started = performance.now();
    const wait = () => {
      const ready = shown.current.target >= 99.9 || performance.now() - started > 2500;
      if (!ready) return;
      gsap.ticker.remove(wait);
      shown.current.target = 100;
      gsap.delayedCall(0.25, () => {
        spin.current?.kill();
        gsap.timeline()
          .to([count.current, say.current], { autoAlpha: 0, duration: 0.3 }, 0)
          .to(knot.current, { rotate: '+=90', scale: 1.4, opacity: 0, duration: 0.6, ease: 'power2.in' }, 0.1)
          .to(el, { clipPath: 'circle(0% at 50% 0%)', duration: 0.7, ease: 'power3.inOut' }, 0.2)
          .set(el, { display: 'none' });
      });
    };
    gsap.ticker.add(wait);
    return () => gsap.ticker.remove(wait);
  }, [path]);

  return (
    <div ref={veil} className="veil" aria-hidden="true">
      <div className="veil-inner">
        <span className="veil-knot-wrap"><svg ref={knot} viewBox="0 0 1000 1000" className="veil-knot"><path d={EMBLEM_PATH} fill="currentColor" /></svg></span>
        <div ref={count} className="load-bar"><i /></div>
        <p ref={say} className="load-line">Loading your experience</p>
      </div>
    </div>
  );
}

export function Go({ href, className, children, ...rest }: React.ComponentProps<typeof Link> & { href: string }) {
  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || href.startsWith('#') || !cover) return;
        const here = location.pathname;
        const target = href.split('#')[0] || here;
        if (target === here) return;
        e.preventDefault();
        cover(href);
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}
