'use client';

import gsap from 'gsap';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Arrow } from '../Icons';
import { reduced } from '../SmoothScroll';
import { type Light, sceneById, scenes, zoneById } from '@/lib/tour';

// The virtual tour: stand in each part of the room, drag (or use the arrows) to look
// around, step through the white rings to walk on, and tap a brass ring to choose that
// table. The plan in the corner shows where you are standing and which way you face.
export function Tour({ light, setLight, chosen, onChoose, start }: {
  light: Light;
  setLight: (l: Light) => void;
  chosen?: string;
  onChoose: (zone: string) => void;
  start?: string;
}) {
  const [sceneId, setSceneId] = useState(start ?? 'arrival');
  const [shotIdx, setShotIdx] = useState(0);
  const [peek, setPeek] = useState<string | null>(null);
  const view = useRef<HTMLDivElement>(null);
  const pan = useRef<HTMLDivElement>(null);
  const move = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0, maxX: 0, maxY: 0 });
  const busy = useRef(false);

  useEffect(() => { if (start) setSceneId(start); }, [start]);

  const scene = sceneById(sceneId);
  const inLight = scene.shots.filter((s) => s.light === light);
  const shots = inLight.length ? inLight : scene.shots;
  const shot = shots[Math.min(shotIdx, shots.length - 1)];
  const fallback = !inLight.length;

  // size the photo a little wider than the window so there is room to look around
  const measure = useCallback((recentre: boolean) => {
    const v = view.current, p = pan.current;
    const img = p?.querySelector('img');
    if (!v || !p || !img || !img.naturalWidth) return;
    const w = v.clientWidth * 1.14;
    const h = (w * img.naturalHeight) / img.naturalWidth;
    p.style.width = `${w}px`; p.style.height = `${h}px`;
    const P = pos.current;
    P.maxX = w - v.clientWidth; P.maxY = Math.max(0, h - v.clientHeight);
    if (recentre) {
      P.tx = P.x = -P.maxX / 2;
      P.ty = P.y = -Math.min(P.maxY, Math.max(0, shot.focus * h - v.clientHeight / 2));
    }
  }, [shot.focus]);

  useEffect(() => {
    const P = pos.current;
    const tick = () => {
      P.tx = Math.min(0, Math.max(-P.maxX, P.tx));
      P.ty = Math.min(0, Math.max(-P.maxY, P.ty));
      P.x += (P.tx - P.x) * 0.14; P.y += (P.ty - P.y) * 0.14;
      if (pan.current) pan.current.style.translate = `${P.x}px ${P.y}px`;
    };
    gsap.ticker.add(tick);
    const ro = new ResizeObserver(() => measure(false));
    if (view.current) ro.observe(view.current);
    return () => { gsap.ticker.remove(tick); ro.disconnect(); };
  }, [measure]);

  // drag to look around; on touch only sideways, so the page still scrolls
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    let drag: { x: number; y: number; px: number; py: number; touch: boolean } | null = null;
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button')) return;
      drag = { x: e.clientX, y: e.clientY, px: pos.current.tx, py: pos.current.ty, touch: e.pointerType === 'touch' };
      v.setPointerCapture(e.pointerId); v.dataset.drag = '';
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      pos.current.tx = drag.px + (e.clientX - drag.x) * 1.2;
      if (!drag.touch) pos.current.ty = drag.py + (e.clientY - drag.y) * 1.2;
    };
    const up = () => { drag = null; delete v.dataset.drag; };
    v.addEventListener('pointerdown', down); v.addEventListener('pointermove', move);
    v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
    return () => { v.removeEventListener('pointerdown', down); v.removeEventListener('pointermove', move); v.removeEventListener('pointerup', up); v.removeEventListener('pointercancel', up); };
  }, []);

  const look = (dx: number, dy: number) => {
    const v = view.current;
    if (!v) return;
    pos.current.tx += dx * v.clientWidth * 0.12;
    pos.current.ty += dy * v.clientHeight * 0.3;
  };

  // walking: lean into the ring you chose, the room blurs past, the next spot settles in
  const walk = (to: string, from?: HTMLElement) => {
    if (busy.current || to === sceneId) return;
    const p = move.current, v = view.current;
    let origin = '50% 50%';
    if (from && v) { const a = from.getBoundingClientRect(), r = v.getBoundingClientRect(); origin = `${a.left + a.width / 2 - r.left}px ${a.top + a.height / 2 - r.top}px`; }
    setPeek(null);
    if (!p || reduced()) { setSceneId(to); setShotIdx(0); return; }
    busy.current = true;
    gsap.timeline({ onComplete: () => { busy.current = false; } })
      .to(p, { scale: 1.45, filter: 'blur(8px)', opacity: 0, transformOrigin: origin, duration: 0.55, ease: 'power2.in' })
      .add(() => { setSceneId(to); setShotIdx(0); })
      .set(p, { scale: 1.12, transformOrigin: '50% 50%' })
      .to(p, { scale: 1, filter: 'blur(0px)', opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.08 });
  };

  const turnShot = (i: number) => {
    const p = move.current;
    if (!p || reduced()) { setShotIdx(i); return; }
    gsap.timeline().to(p, { opacity: 0, duration: 0.25 }).add(() => setShotIdx(i)).to(p, { opacity: 1, duration: 0.45, delay: 0.05 });
  };

  const seatsHere = [...new Set(shot.spots.filter((s) => s.kind === 'seat').map((s) => (s as { zone: string }).zone))];
  const peekZone = zoneById(peek ?? undefined);

  return (
    <div className="tour">
      <div className="tour-stage">
        <div
          ref={view}
          className="tour-view"
          tabIndex={0}
          role="group"
          aria-roledescription="virtual tour"
          aria-label={`${scene.name}. Drag or use the arrow keys to look around.`}
          onKeyDown={(e) => {
            const k = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
            if (k) { e.preventDefault(); look(k[0], k[1]); }
          }}
        >
          <div ref={move} className="tour-move">
          <div ref={pan} className="tour-pan">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={shot.src} src={shot.src} alt={shot.alt} draggable={false} onLoad={() => measure(true)} ref={(el) => { if (el?.complete) requestAnimationFrame(() => measure(true)); }} />
            {shot.spots.map((s, i) => (s.kind === 'seat'
              ? (
                <button key={`${shot.src}${i}`} type="button" className="ring ring-seat" data-chosen={chosen === s.zone ? '' : undefined} style={{ left: `${s.x}%`, top: `${s.y}%` }}
                  onClick={() => setPeek(s.zone)} aria-label={`${zoneById(s.zone)?.name}: see this table`}>
                  <i /><span>{zoneById(s.zone)?.name}</span>
                </button>
              ) : (
                <button key={`${shot.src}${i}`} type="button" className="ring ring-go" style={{ left: `${s.x}%`, top: `${s.y}%` }} onClick={(e) => walk(s.to, e.currentTarget)} aria-label={s.label}>
                  <i><Arrow size={16} dir="up" /></i><span>{s.label}</span>
                </button>
              )))}
          </div>
          </div>

          <div className="tour-hud">
            <p className="tour-where"><small>You are</small>{scene.id === 'arrival' ? 'At the entrance' : scene.name}</p>
            {fallback && <p className="tour-note">{light === 'evening' ? 'No evening photo of this spot yet; showing daylight' : 'Showing this spot after dark'}</p>}
          </div>

          <div className="tour-pad" aria-label="Look around">
            <button type="button" onClick={() => look(1, 0)} aria-label="Look left"><Arrow size={16} dir="left" /></button>
            <button type="button" onClick={() => look(0, 1)} aria-label="Look up"><Arrow size={16} dir="up" /></button>
            <button type="button" onClick={() => look(0, -1)} aria-label="Look down"><Arrow size={16} dir="down" /></button>
            <button type="button" onClick={() => look(-1, 0)} aria-label="Look right"><Arrow size={16} /></button>
          </div>

          {shots.length > 1 && (
            <div className="tour-shots" role="group" aria-label="Other views from here">
              {shots.map((s, i) => <button key={s.src} type="button" aria-pressed={s === shot} onClick={() => turnShot(i)}><span className="sr">View {i + 1}</span></button>)}
            </div>
          )}

          {peekZone && (
            <div className="tour-peek" role="dialog" aria-label={peekZone.name}>
              <p className="tour-peek-k">Table</p>
              <h3>{peekZone.name}</h3>
              <p>{peekZone.blurb}</p>
              <div className="tour-peek-do">
                <button type="button" className="btn btn-brass" onClick={() => { onChoose(peekZone.id); setPeek(null); }}>
                  {chosen === peekZone.id ? 'Chosen' : 'Reserve this table'}
                </button>
                <button type="button" className="tour-peek-x" onClick={() => setPeek(null)}>Keep looking</button>
              </div>
            </div>
          )}
        </div>

        <aside className="tour-side">
          <div className="tour-light" role="group" aria-label="Light">
            <button type="button" aria-pressed={light === 'day'} onClick={() => setLight('day')}>Daylight</button>
            <button type="button" aria-pressed={light === 'evening'} onClick={() => setLight('evening')}>After dark</button>
          </div>
          <h3 className="tour-name">{scene.id === 'arrival' ? 'The entrance' : scene.name}</h3>
          <p className="tour-blurb">{scene.blurb}</p>

          <Plan current={scene.id} onGo={(id) => walk(id)} />

          {seatsHere.length > 0 && (
            <div className="tour-seats">
              <p className="tour-k">Tables in view</p>
              {seatsHere.map((z) => (
                <button key={z} type="button" className="tour-seat" data-chosen={chosen === z ? '' : undefined} onClick={() => onChoose(z)}>
                  <span>{zoneById(z)?.name}</span><em>{chosen === z ? 'Chosen' : 'Choose'}</em>
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>

      <nav className="tour-strip" aria-label="Areas of the room">
        {scenes.map((sc) => {
          const th = sc.shots.find((s) => s.light === light) ?? sc.shots[0];
          return (
            <button key={sc.id} type="button" aria-current={sc.id === scene.id ? 'true' : undefined} onClick={() => walk(sc.id)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={th.src} alt="" loading="lazy" />
              <span>{sc.id === 'arrival' ? 'Entrance' : sc.name}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

// A sketch of the room from above: windows along the top, booths at the far end.
// Not to scale, and not the house's table plan.
function Plan({ current, onGo }: { current: string; onGo: (id: string) => void }) {
  const here = sceneById(current).plan;
  return (
    <figure className="plan">
      <svg viewBox="0 0 320 160" role="img" aria-label="Sketch of the room from above, showing where you are standing">
        <rect x="6" y="10" width="308" height="140" rx="10" className="plan-room" />
        <path d="M20 10h280" className="plan-glass" />
        {[40, 80, 120, 160, 200, 240, 280].map((x) => <path key={x} d={`M${x} 6v8`} className="plan-mull" />)}
        {[[248, 92], [276, 118], [282, 70]].map(([x, y]) => <circle key={`${x}`} cx={x} cy={y} r="13" className="plan-booth" />)}
        {[90, 100, 110, 120, 130].map((x) => <path key={x} d={`M${x} 60v34`} className="plan-fin" />)}
        {[[150, 34], [190, 34], [230, 34], [150, 82], [190, 82], [170, 112], [210, 110]].map(([x, y]) => <rect key={`${x}${y}`} x={x - 7} y={y - 6} width="14" height="12" rx="2" className="plan-table" />)}
        <path d="M24 70v44" className="plan-lattice" />
        <path d="M30 150h40" className="plan-door" />
        <text x="50" y="145" textAnchor="middle">Way in</text>
        <path d={`M${here.x} ${here.y}l42 -16a45 45 0 0 1 0 32z`} className="plan-cone" transform={`rotate(${here.heading} ${here.x} ${here.y})`} />
        {scenes.map((sc) => (
          <g key={sc.id} className="plan-pin" data-here={sc.id === current ? '' : undefined} onClick={() => onGo(sc.id)} role="button" tabIndex={-1} aria-label={sc.name}>
            <circle cx={sc.plan.x} cy={sc.plan.y} r={sc.id === current ? 6 : 4.5} />
          </g>
        ))}
      </svg>
      <figcaption>A rough sketch to find your way, not the exact layout</figcaption>
    </figure>
  );
}
