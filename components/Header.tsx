'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { site } from '@/lib/site';
import { waLink } from '@/lib/whatsapp';
import { Wordmark } from './Emblem';
import { startStoryTour } from '@/lib/storyTour';
import { Go } from './Veil';

// Everything, in the Explore menu; only the two most used stay in the bar
const links = [
  { href: '/#story', label: 'Our story', photo: 'room-aisle' },
  { href: '/#table', label: 'Signature plates', photo: 'baris-hilib' },
  { href: '/#day', label: 'A day here', photo: 'brunch-spread' },
  { href: '/#seen', label: 'Reviews & posts', photo: 'pancakes' },
  { href: '/menu', label: 'Menu', photo: 'flatlay-mains' },
  { href: '/reserve#tour', label: 'Virtual tour', photo: 'booths-chain' },
  { href: '/reserve', label: 'Make a reservation', photo: 'room-windows' },
  { href: '/#visit', label: 'Contact us', photo: 'room-day' },
];
const primary = links.filter((l) => l.href === '/menu' || l.href === '/reserve#tour');

export function Header() {
  const path = usePathname();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [ghost, setGhost] = useState(false);
  const [foot, setFoot] = useState(false);
  const [here, setHere] = useState('');
  const [turns, setTurns] = useState(0);
  const [peek, setPeek] = useState(links[0].photo);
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
      <div className="bar-left">
        <button className="bar-toggle" aria-expanded={open} aria-controls="drawer" onClick={() => setOpen((o) => !o)}>
          <span className="bar-toggle-lines" aria-hidden="true"><i /><i /></span><span className="bar-toggle-word">{open ? 'Close' : 'Explore'}</span>
        </button>
        <nav className="bar-nav" aria-label="Main">
          {primary.map((l) => <Go key={l.href} href={l.href} aria-current={l.href === path ? 'page' : undefined}>{l.label}</Go>)}
        </nav>
      </div>
      <div className="bar-right">
        <Go className="bar-contact" href="/#visit" data-here={path === '/' && here === '/#visit' ? '' : undefined}>Contact us</Go>
        <Go className="btn btn-brass bar-cta" href="/reserve">Make a reservation</Go>
      </div>
      <div id="drawer" className="drawer" hidden={!open}>
        <nav aria-label="Explore The Village">
          {links.map((l, i) => (l.href === '/#story' && path === '/'
            ? <a key={l.href} href={l.href} style={{ '--i': i } as React.CSSProperties} onMouseEnter={() => setPeek(l.photo)} onFocus={() => setPeek(l.photo)} onClick={(e) => { e.preventDefault(); setOpen(false); setTimeout(startStoryTour, 350); }}><small>{String(i + 1).padStart(2, '0')}</small>{l.label}</a>
            : <Go key={l.href} href={l.href} style={{ '--i': i } as React.CSSProperties} onMouseEnter={() => setPeek(l.photo)} onFocus={() => setPeek(l.photo)} onClick={() => setOpen(false)} data-here={(path === '/' && here === l.href) || l.href === path ? '' : undefined}><small>{String(i + 1).padStart(2, '0')}</small>{l.label}</Go>))}
        </nav>
        <figure className="drawer-photo" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={peek} src={`/img/${peek}.webp`} alt="" />
        </figure>
        <div className="drawer-foot">
          <p><b>Find us</b>{site.address}</p>
          <p><b>Hours</b>{site.hours}</p>
          <p><b>Talk to us</b><a href={`tel:${site.tel}`}>Call {site.phone}</a> · <a href={waLink('Hello The Village, ')} target="_blank" rel="noopener noreferrer">WhatsApp</a></p>
        </div>
      </div>
    </header>
  );
}
