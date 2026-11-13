'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const Backdrop = dynamic(() => import('./three/Backdrop'), { ssr: false });

// Watches the sections on the page: each one with data-room="photo" (and a data-place label)
// sets the interior shown behind the cards, and the small label in the corner, like a floor
// indicator, says where in The Village you are.
export function Stage() {
  const current = useRef('room-evening');
  const [photos, setPhotos] = useState<string[]>([]);
  const [place, setPlace] = useState('');
  const [gl, setGl] = useState(false);
  const path = usePathname();

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('[data-room]')];
    // pages without rooms behind them (menu, reserve, review) skip the 3D backdrop entirely
    if (!els.length) { setPhotos([]); setPlace(''); return; }
    setPhotos([...new Set(['room-evening', ...els.map((e) => e.dataset.room!)])]);
    try { const c = document.createElement('canvas'); setGl(Boolean(c.getContext('webgl2') || c.getContext('webgl'))); } catch { setGl(false); }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target as HTMLElement;
        current.current = el.dataset.room!;
        setPlace(el.dataset.place ?? '');
        // tell the header a new part of The Village has come into view
        window.dispatchEvent(new CustomEvent('village:section', { detail: el.dataset.room }));
        document.documentElement.style.setProperty('--room', `url(/img/${el.dataset.room}.webp)`);
      });
    }, { rootMargin: '-48% 0px -48% 0px' });
    els.forEach((e) => io.observe(e));
    // once the footer arrives the room steps aside, so nothing shows behind it
    const stage = document.querySelector<HTMLElement>('.stage');
    const fo = new IntersectionObserver(([e]) => { stage?.toggleAttribute('data-off', e.isIntersecting); }, { rootMargin: '0px 0px -30% 0px' });
    const foot = document.querySelector('.foot');
    if (foot) fo.observe(foot);
    return () => { io.disconnect(); fo.disconnect(); };
  }, [path]);

  return (
    <>
      <div className="stage" aria-hidden="true">
        {gl && photos.length > 0 && <Backdrop photos={photos} current={current} />}
      </div>
      <p className="stage-place" aria-hidden="true" data-on={place ? '' : undefined}><span>The Village</span>{place}</p>
    </>
  );
}
