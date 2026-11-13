'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { site } from '@/lib/site';
import { Wordmark } from './Emblem';
import { startStoryTour } from '@/lib/storyTour';
import { Go } from './Veil';

const links = [
  { href: '/#story', label: 'Our story' },
  { href: '/#table', label: 'Signature plates' },
  { href: '/#day', label: 'A day here' },
  { href: '/#seen', label: 'Posts' },
  { href: '/menu', label: 'Menu' },
  { href: '/#visit', label: 'Visit' },
];

export function Header() {
  const path = usePathname();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [ghost, setGhost] = useState(false);
  const [foot, setFoot] = useState(false);
  const [here, setHere] = useState('');
  const [turns, setTurns] = useState(0);
  // the knot in the logo turns a quarter each time you arrive in a new section
  useEffect(() => {
    let last = '';
    const on = (e: Event) => {
      const room = (e as CustomEvent<string>).detail;
      if (room && room !== last) { last = room; setTurns((t) => t + 1); }
    };
    addEventListener('village:section', on);
    return () => removeEventListener('village:section', on);
  }, []);
  useEffect(() => {
    const on = () => {
      const hero = document.querySelector<HTMLElement>('.arrival');
      setSolid(hero ? scrollY > hero.offsetTop + hero.offsetHeight - innerHeight * 1.05 : scrollY > 40);
    };
    on();
    addEventListener('scroll', on, { passive: true });
    setGhost(false); setFoot(false); setHere('');
    // over the gallery the header steps back almost entirely, so the wall of photos is the room
    const seen = document.querySelector('.seen');
    const io = seen ? new IntersectionObserver(([e]) => setGhost(e.isIntersecting && innerWidth >= 1024), { rootMargin: '0px 0px -92% 0px' }) : null;
    if (seen) io!.observe(seen);
    // which part of the page you are in, so its link stays underlined
    const parts: [string, string][] = [['.film', '/#story'], ['#about', '/#story'], ['#table', '/#table'], ['#day', '/#day'], ['#seen', '/#seen'], ['#visit', '/#visit']];
    const ho = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const hit = parts.find(([sel]) => (e.target as HTMLElement).matches(sel));
      setHere(hit ? hit[1] : '');
    }), { rootMargin: '-50% 0px -50% 0px' });
    parts.forEach(([sel]) => { const n = document.querySelector(sel); if (n) ho.observe(n); });
    // sections between (booths, kitchen, gallery) clear the mark
    document.querySelectorAll('.booths, .kitchen').forEach((n) => ho.observe(n));
    // over the footer the bar takes on the footer's own green, so the two read as one
    const footer = document.querySelector('.foot');
    const fo = footer ? new IntersectionObserver(([e]) => setFoot(e.isIntersecting), { rootMargin: '0px 0px -92% 0px' }) : null;
    if (footer) fo!.observe(footer);
    return () => { removeEventListener('scroll', on); io?.disconnect(); fo?.disconnect(); ho.disconnect(); };
  }, [path]);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [open]);

  return (
    <header className={`bar${solid ? ' is-solid' : ''}${ghost && !open ? ' is-ghost' : ''}${foot && !open ? ' is-foot' : ''}${open ? ' is-open' : ''}`}>
      <Go href="/" className="bar-brand" aria-label="The Village, home" style={{ '--turn': turns } as React.CSSProperties}><Wordmark /></Go>
      <nav className="bar-nav" aria-label="Main">
        {links.map((l) => (l.href === '/#story' && path === '/'
          ? <a key={l.href} href={l.href} data-here={here === l.href ? '' : undefined} onClick={(e) => { e.preventDefault(); startStoryTour(); }}>{l.label}</a>
          : <Go key={l.href} href={l.href} data-here={(path === '/' && here === l.href) || l.href === path ? '' : undefined} aria-current={l.href === path ? 'page' : undefined}>{l.label}</Go>))}
      </nav>
      <Go className="btn btn-brass bar-cta" href="/reserve">Book a table</Go>
      <button className="bar-toggle" aria-expanded={open} aria-controls="drawer" onClick={() => setOpen((o) => !o)}>
        <span className="sr">{open ? 'Close menu' : 'Open menu'}</span><i /><i />
      </button>
      <div id="drawer" className="drawer" hidden={!open}>
        <nav aria-label="Mobile">
          {links.map((l, i) => (l.href === '/#story' && path === '/'
            ? <a key={l.href} href={l.href} style={{ '--i': i } as React.CSSProperties} onClick={(e) => { e.preventDefault(); setOpen(false); setTimeout(startStoryTour, 350); }}>{l.label}</a>
            : <Go key={l.href} href={l.href} style={{ '--i': i } as React.CSSProperties} onClick={() => setOpen(false)}>{l.label}</Go>))}
        </nav>
        <p><Go href="/reserve" onClick={() => setOpen(false)}>Reserve a table</Go><br />{site.address}<br /><a href={`tel:${site.tel}`}>Call {site.phone}</a></p>
      </div>
    </header>
  );
}
