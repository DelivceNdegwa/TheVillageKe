'use client';

import gsap from 'gsap';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Emblem } from './Emblem';
import { reduced } from './SmoothScroll';

// Page transition: an olive veil sweeps up while the knot turns a quarter at its centre,
// the next page loads underneath, then the veil lifts away. Links opt in by using <Go>.
let cover: ((href: string) => void) | null = null;

export function Veil() {
  const router = useRouter();
  const path = usePathname();
  const veil = useRef<HTMLDivElement>(null);
  const knot = useRef<SVGSVGElement>(null);
  const pending = useRef(false);

  useEffect(() => {
    cover = (href: string) => {
      const el = veil.current;
      if (!el || reduced()) { router.push(href); return; }
      pending.current = true;
      gsap.timeline()
        .set(el, { display: 'grid', clipPath: 'circle(0% at 50% 100%)' })
        .to(el, { clipPath: 'circle(150% at 50% 100%)', duration: 0.75, ease: 'power3.inOut' })
        .fromTo(knot.current, { rotate: -90, scale: 0.6, opacity: 0 }, { rotate: 0, scale: 1, opacity: 1, duration: 0.6, ease: 'expo.out' }, 0.3)
        .add(() => router.push(href));
    };
    return () => { cover = null; };
  }, [router]);

  useEffect(() => {
    const el = veil.current;
    if (!el || !pending.current) return;
    pending.current = false;
    gsap.timeline()
      .to(knot.current, { rotate: 90, scale: 1.4, opacity: 0, duration: 0.6, ease: 'power2.in' }, 0.15)
      .to(el, { clipPath: 'circle(0% at 50% 0%)', duration: 0.8, ease: 'power3.inOut' }, 0.3)
      .set(el, { display: 'none' });
  }, [path]);

  return (
    <div ref={veil} className="veil" aria-hidden="true">
      <Emblem className="veil-knot" />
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
