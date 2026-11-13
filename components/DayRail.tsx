'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef, useState } from 'react';
import { ksh } from '@/lib/menu';
import { Go } from './Veil';

gsap.registerPlugin(ScrollTrigger);

export type Moment = { id: string; hour: number; pick: { name: string; price: number | string }; time: string; title: string; text: string; photo: string; alt: string; tone: string };

const DARK = ['#3a4630', '#232b1d'];
const inkFor = (tone: string) => (DARK.includes(tone) ? { ink: '#fbf7ef', soft: '#ebe3d2', time: '#e6cf9f' } : { ink: '#1f241a', soft: '#2c2f25', time: '#5e4a26' });
const clock = (h: number) => {
  const hh = Math.floor(h);
  const mm = Math.round(((h - hh) * 60) / 15) * 15 % 60;
  return `${String(hh % 24).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
};
const DAWN = 6;
const NIGHT = 24;

// A day at The Village that you move through, not just read. On a computer the chapter is a
// day you control: scrolling carries the sun along an arc above a brass horizon (it turns to a
// moon after dusk), the clock counts the hours, the light behind changes, and the hour marks
// jump straight to any moment. Photos tilt toward your pointer and catch the light, and each
// moment names a dish on the table at that hour. On phones the moments stack, each in its light.
export function DayRail({ moments }: { moments: Moment[] }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [hour, setHour] = useState(moments[0].hour);

  useLayoutEffect(() => {
    const el = root.current;
    const t = track.current;
    if (!el || !t) return;
    const inner = el.querySelector<HTMLElement>('.day-inner')!;
    const mm = gsap.matchMedia(el);
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const dist = () => t.scrollWidth - innerWidth;
      const first = inkFor(moments[0].tone);
      gsap.set(inner, { backgroundColor: moments[0].tone, '--day-ink': first.ink, '--day-soft': first.soft, '--day-time': first.time });
      const items = [...t.querySelectorAll<HTMLElement>('.moment:not(.day-end)')];
      // the hour is read from where each moment sits on screen, so clock and pictures agree
      const readHour = () => {
        const mid = innerWidth / 2;
        const xs = items.map((m) => { const r = m.getBoundingClientRect(); return r.left + r.width * 0.3; });
        if (mid <= xs[0]) return moments[0].hour - Math.min(1, (xs[0] - mid) / innerWidth) * (moments[0].hour - DAWN);
        for (let i = 0; i < xs.length - 1; i++) {
          if (mid >= xs[i] && mid <= xs[i + 1]) return moments[i].hour + ((mid - xs[i]) / (xs[i + 1] - xs[i])) * (moments[i + 1].hour - moments[i].hour);
        }
        return moments[moments.length - 1].hour + Math.min(1, (mid - xs[xs.length - 1]) / innerWidth) * 1;
      };
      // read the hour as the animation itself moves (not the raw scroll), so it never lags the photos
      // text colour is chosen from the light actually behind it, whichever of dark or cream
      // reads better at that instant, so words never fade into a half-way olive
      const DARK_INK = inkFor('#efe8da');
      const LIGHT_INK = inkFor('#232b1d');
      const lum = (c: string) => {
        const [r, g, b] = (c.match(/[\d.]+/g) ?? ['0', '0', '0']).slice(0, 3).map((v) => { const x = Number(v) / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      const lightL = lum('rgb(251,247,239)');
      const darkL = lum('rgb(31,36,26)');
      let inkNow = '';
      const setInk = () => {
        const L = lum(getComputedStyle(inner).backgroundColor);
        const pick = contrast(L, lightL) > contrast(L, darkL) ? 'light' : 'dark';
        if (pick === inkNow) return;
        inkNow = pick;
        const c = pick === 'light' ? LIGHT_INK : DARK_INK;
        gsap.to(inner, { '--day-ink': c.ink, '--day-soft': c.soft, '--day-time': c.time, duration: 0.35, overwrite: 'auto' });
      };
      const tl = gsap.timeline({ onUpdate: () => { setHour(readHour()); setInk(); }, scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${dist()}`, pin: inner, scrub: 0.8, invalidateOnRefresh: true } });
      st.current = tl.scrollTrigger ?? null;
      tl.to(t, { x: () => -dist(), ease: 'none', duration: moments.length }, 0);
      moments.forEach((m, i) => {
        // the light moves briskly through the half-way shades, where no text colour reads well
        tl.to(inner, { backgroundColor: m.tone, ease: 'expo.inOut', duration: 0.8 }, i + 0.2);
      });
      t.querySelectorAll<HTMLElement>('.moment-photo img').forEach((img) => {
        gsap.fromTo(img, { xPercent: -7, scale: 1.12 }, { xPercent: 7, scale: 1.02, ease: 'none', scrollTrigger: { trigger: img, containerAnimation: tl.getChildren()[0] as gsap.core.Tween, start: 'left right', end: 'right left', scrub: true } });
      });
      return () => { st.current = null; };
    });
    // phones: the day runs top to bottom; the time rail and clock stay on screen beside it
    mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
      const items = [...t.querySelectorAll<HTMLElement>('.moment:not(.day-end)')];
      const DARK_INK = inkFor('#efe8da');
      const LIGHT_INK = inkFor('#232b1d');
      const lum = (c: string) => {
        const [r, g, b] = (c.match(/[\d.]+/g) ?? ['0', '0', '0']).slice(0, 3).map((v) => { const x = Number(v) / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      let inkNow = '';
      let shownHour = -1;
      const mix = gsap.utils.interpolate(moments.map((m) => m.tone));
      // everything follows where the moments actually sit on screen, every frame while visible
      const update = () => {
        const mid = innerHeight / 2;
        const ys = items.map((m) => { const r = m.getBoundingClientRect(); return r.top + r.height * 0.35; });
        let h = moments[0].hour;
        let seg = 0; // position through the moments, 0 .. n-1, for the colour of the light
        if (mid <= ys[0]) h = moments[0].hour - Math.min(1, (ys[0] - mid) / innerHeight) * (moments[0].hour - DAWN);
        else if (mid >= ys[ys.length - 1]) { h = moments[moments.length - 1].hour + Math.min(1, (mid - ys[ys.length - 1]) / innerHeight); seg = moments.length - 1; }
        else for (let i = 0; i < ys.length - 1; i++) if (mid >= ys[i] && mid <= ys[i + 1]) {
          const k = (mid - ys[i]) / (ys[i + 1] - ys[i]);
          h = moments[i].hour + k * (moments[i + 1].hour - moments[i].hour);
          // the light changes briskly in the middle of the gap, not slowly across it
          seg = i + gsap.parseEase('expo.inOut')(Math.min(1, Math.max(0, (k - 0.3) / 0.4)));
        }
        if (Math.abs(h - shownHour) > 0.01) { shownHour = h; setHour(h); }
        const box = el.getBoundingClientRect();
        const inView = box.top < innerHeight * 0.4 && box.bottom > innerHeight * 0.6;
        if (inView) inner.dataset.hud = ''; else delete inner.dataset.hud;
        const bg = mix(seg / (moments.length - 1)) as string;
        inner.style.backgroundColor = bg;
        const L = lum(gsap.utils.splitColor(bg).slice(0, 3).join(","));
        const pick = contrast(L, lum('251,247,239')) > contrast(L, lum('31,36,26')) ? 'light' : 'dark';
        if (pick !== inkNow) {
          inkNow = pick;
          const c = pick === 'light' ? LIGHT_INK : DARK_INK;
          inner.style.setProperty('--day-ink', c.ink);
          inner.style.setProperty('--day-soft', c.soft);
          inner.style.setProperty('--day-time', c.time);
        }
      };
      let on = false;
      const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; }, { rootMargin: '100px' });
      io.observe(el);
      const tick = () => { if (on) update(); };
      gsap.ticker.add(tick);
      update();
      return () => { gsap.ticker.remove(tick); io.disconnect(); inner.style.backgroundColor = ''; };
    });
    return () => mm.revert();
  }, [moments]);

  // hour marks: scroll to the point where that moment faces you
  const jump = (i: number) => {
    const s = st.current;
    const t = track.current;
    const m = t?.querySelectorAll<HTMLElement>('.moment:not(.day-end)')[i];
    if (!t || !m) return;
    const lenisP = (window as unknown as { __lenis?: { scrollTo: (y: number | HTMLElement, o?: object) => void } }).__lenis;
    if (!s) { const y = m.getBoundingClientRect().top + scrollY - innerHeight * 0.1; lenisP ? lenisP.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: 'smooth' }); return; }
    const target = m.offsetLeft + m.offsetWidth * 0.3 - innerWidth / 2;
    const y = s.start + Math.max(0, Math.min(1, target / (t.scrollWidth - innerWidth))) * (s.end - s.start);
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo({ top: y, behavior: 'smooth' });
  };

  // photos lean toward the pointer and a soft light follows it
  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty('--rx', `${-y * 6}deg`);
    e.currentTarget.style.setProperty('--ry', `${x * 8}deg`);
    e.currentTarget.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
    e.currentTarget.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
  };
  const untilt = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  };

  // the sun's place on its arc: up at dawn on the left, highest at midday, down at dusk; then the moon
  const f = Math.max(0, Math.min(1, (hour - DAWN) / (NIGHT - DAWN)));
  const day = hour < 18.5;
  const sx = 4 + f * 92;
  const sy = 100 - Math.sin(f * Math.PI) * 78;
  const active = moments.reduce((b, m, i) => (Math.abs(m.hour - hour) < Math.abs(moments[b].hour - hour) ? i : b), 0);

  return (
    <section id="day" ref={root} className="day card-m" data-size="l" data-room="room-tables" data-place="Morning to midnight" aria-labelledby="day-title">
      <div className="day-inner">
        <div className="day-hud">
        <div className="day-sky" aria-hidden="true">
          <svg className="day-arc" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M4 100 Q50 -56 96 100" /></svg>
          <span className={`day-sun${day ? '' : ' is-moon'}`} style={{ left: `${sx}%`, top: `${sy}%`, '--f': f } as React.CSSProperties} />
        </div>
        <p className="day-clock" aria-hidden="true">{clock(hour)}</p>
        <nav className="day-marks" aria-label="Times of day">
          {moments.map((m, i) => (
            <button key={m.id} type="button" style={{ '--mf': (m.hour - DAWN) / (NIGHT - DAWN) } as React.CSSProperties} aria-current={i === active ? 'true' : undefined} onClick={() => jump(i)}>
              <b>{clock(m.hour)}</b><span>{m.time}</span>
            </button>
          ))}
        </nav>
        </div>
        <ol ref={track} className="day-track">
          <li className="day-open">
            <h2 id="day-title" className="day-title">From the first coffee to the <em>last table</em> of the night</h2>
            <p className="day-cue">Scroll through a day at The Village</p>
          </li>
          {moments.map((m) => {
            const c = inkFor(m.tone);
            return (
              <li key={m.id} className="moment" style={{ '--tone': m.tone, '--m-ink': c.ink, '--m-soft': c.soft, '--m-time': c.time } as React.CSSProperties}>
                <div className="moment-photo" onPointerMove={tilt} onPointerLeave={untilt}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {/* eager: they wait off to the side, where the browser's lazy loading would start them too late */}
                  <img src={`/img/${m.photo}.webp`} alt={m.alt} loading="eager" decoding="async" />
                  <i className="moment-glare" aria-hidden="true" />
                </div>
                <div className="moment-copy">
                  <p className="moment-time">{m.time}</p>
                  <h3>{m.title}</h3>
                  <p>{m.text}</p>
                  <Go className="moment-pick" href="/menu"><span>On the table</span><b>{m.pick.name}</b><em>KES {ksh(m.pick.price)}</em></Go>
                </div>
              </li>
            );
          })}
          <li className="moment day-end" style={{ '--tone': '#232b1d', '--m-ink': '#efe8da', '--m-soft': '#cfc6b2', '--m-time': '#d9c398' } as React.CSSProperties}>
            <div className="moment-copy">
              <p className="moment-time">Any hour</p>
              <h3>Take a tour</h3>
              <p>Walk the room before you come: the windows, the booths, the private room, morning to late.</p>
              <Go className="btn btn-brass" href="/reserve#tour">Take a tour</Go>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
