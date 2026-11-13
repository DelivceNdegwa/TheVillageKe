'use client';

import gsap from 'gsap';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type Part, partNames } from '@/lib/hours';
import { type Fit, type Spot, pick, sceneById, scenes, zoneById } from '@/lib/tour';
import { Arrow } from '../Icons';
import { reduced } from '../SmoothScroll';
import { Knots } from './Knots';
import { TimeOfDay } from './TimeOfDay';
import type { PanoHandle } from './Pano';

const Pano = dynamic(() => import('./Pano').then((m) => m.Pano), { ssr: false });

// The virtual tour: stand in each part of the room, drag (or use the arrows) to look
// around, step through the white rings to walk on, and tap a brass ring to choose that
// table. The plan in the corner shows where you are standing and which way you face.
export function Tour({ part, setPart, chosen, onChoose, onContinue, fits, start }: {
  part: Part;
  setPart: (p: Part) => void;
  chosen?: string;
  onChoose: (zone: string) => void;
  onContinue: () => void;
  fits?: Fit[]; // how well each place suits the booking so far
  start?: string;
}) {
  // the walk starts outside, on Tigoni Road, then goes up in the lift
  const [sceneId, setSceneId] = useState(start ?? 'street');
  const [lift, setLift] = useState<string | null>(null);
  const [shotIdx, setShotIdx] = useState(0);
  const [peek, setPeek] = useState<string | null>(null);
  const [note, setNote] = useState<{ label: string; text: string } | null>(null);
  const view = useRef<HTMLDivElement>(null);
  const pan = useRef<HTMLDivElement>(null);
  const move = useRef<HTMLDivElement>(null);
  const pano = useRef<PanoHandle>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0, maxX: 0, maxY: 0 });
  const busy = useRef(false);

  useEffect(() => { if (start) setSceneId(start); }, [start]);
  // areas with no photos of their own yet are not on the walk (they can still be chosen in booking)

  const scene = sceneById(sceneId);
  const { list: shots, exact } = pick(scene.shots, part);
  const shot = shots[Math.min(shotIdx, shots.length - 1)];
  const fitOf = (z: string) => fits?.find((f) => f.zone.id === z);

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
      if (!pan.current) return;
      P.tx = Math.min(0, Math.max(-P.maxX, P.tx));
      P.ty = Math.min(0, Math.max(-P.maxY, P.ty));
      P.x += (P.tx - P.x) * 0.14; P.y += (P.ty - P.y) * 0.14;
      pan.current.style.translate = `${P.x}px ${P.y}px`;
    };
    gsap.ticker.add(tick);
    const ro = new ResizeObserver(() => measure(false));
    if (view.current) ro.observe(view.current);
    return () => { gsap.ticker.remove(tick); ro.disconnect(); };
  }, [measure]);

  // drag to look around a flat photo; on touch only sideways, so the page still scrolls
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    let drag: { x: number; y: number; px: number; py: number; touch: boolean } | null = null;
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button') || !pan.current) return;
      e.preventDefault();
      drag = { x: e.clientX, y: e.clientY, px: pos.current.tx, py: pos.current.ty, touch: e.pointerType === 'touch' };
      v.setPointerCapture(e.pointerId); v.dataset.drag = '';
    };
    const mv = (e: PointerEvent) => {
      if (!drag) return;
      pos.current.tx = drag.px + (e.clientX - drag.x) * 1.2;
      if (!drag.touch) pos.current.ty = drag.py + (e.clientY - drag.y) * 1.2;
    };
    const up = () => { drag = null; delete v.dataset.drag; };
    v.addEventListener('pointerdown', down); v.addEventListener('pointermove', mv);
    v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
    return () => { v.removeEventListener('pointerdown', down); v.removeEventListener('pointermove', mv); v.removeEventListener('pointerup', up); v.removeEventListener('pointercancel', up); };
  }, []);

  const look = (dx: number, dy: number) => {
    if (shot.pano) { pano.current?.look(dx, dy); return; }
    const v = view.current;
    if (!v) return;
    pos.current.tx += dx * v.clientWidth * 0.12;
    pos.current.ty += dy * v.clientHeight * 0.3;
  };

  // walking: lean into the ring you chose, the room blurs past, the next spot settles in
  const walk = (to: string, from?: HTMLElement) => {
    if (busy.current || to === sceneId) return;
    const p = move.current, v = view.current;
    setPeek(null); setNote(null);
    let origin = '50% 50%';
    if (from && v) { const a = from.getBoundingClientRect(), r = v.getBoundingClientRect(); origin = `${a.left + a.width / 2 - r.left}px ${a.top + a.height / 2 - r.top}px`; }
    if (!p || reduced()) { setSceneId(to); setShotIdx(0); return; }
    busy.current = true;
    gsap.timeline({ onComplete: () => { busy.current = false; } })
      .to(p, { scale: 1.45, filter: 'blur(8px)', opacity: 0, transformOrigin: origin, duration: 0.55, ease: 'power2.in' })
      .add(() => { setSceneId(to); setShotIdx(0); })
      .set(p, { scale: 1.12, transformOrigin: '50% 50%' })
      .to(p, { scale: 1, filter: 'blur(0px)', opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.08 });
  };

  // from the street, the lift: the doors close, the floors count up, and they open at The Village
  const goUp = () => {
    if (lift) return;
    const floors = ['G', '1', '2', '3'];
    let f = 0;
    setLift(floors[0]);
    const t = setInterval(() => {
      f++;
      if (f < floors.length) { setLift(floors[f]); return; }
      clearInterval(t);
      setSceneId('arrival'); setShotIdx(0);
      setTimeout(() => setLift(null), 450);
    }, reduced() ? 120 : 420);
  };

  const turnShot = (i: number) => {
    const p = move.current;
    if (!p || reduced()) { setShotIdx(i); return; }
    gsap.timeline().to(p, { opacity: 0, duration: 0.25 }).add(() => setShotIdx(i)).to(p, { opacity: 1, duration: 0.45, delay: 0.05 });
  };

  const ring = (s: Spot, i: number, inPano = false) => {
    const style = inPano ? undefined : { left: `${s.x}%`, top: `${s.y}%` };
    const cls = inPano ? ' ring-pano' : '';
    if (s.kind === 'seat') {
      return (
        <button key={`${shot.src}${i}`} type="button" className={`ring ring-seat${cls}`} data-chosen={chosen === s.zone ? '' : undefined} style={style}
          onClick={() => { setNote(null); setPeek(s.zone); }} aria-label={`${zoneById(s.zone)?.name}: see this table`}>
          <i /><span>{zoneById(s.zone)?.name}</span>
        </button>
      );
    }
    if (s.kind === 'note') {
      return (
        <button key={`${shot.src}${i}`} type="button" className={`ring ring-seat ring-note${cls}`} style={style} onClick={() => { setPeek(null); setNote(s); }} aria-label={s.label}>
          <i /><span>{s.label}</span>
        </button>
      );
    }
    return (
      <button key={`${shot.src}${i}`} type="button" className={`ring ring-go${cls}`} style={style} onClick={(e) => walk(s.to, e.currentTarget)} aria-label={s.label}>
        <i><Arrow size={16} dir="up" /></i><span>{s.label}</span>
      </button>
    );
  };

  const seatsHere = [...new Set(shot.spots.flatMap((s) => (s.kind === 'seat' ? [s.zone] : [])))];
  const peekZone = zoneById(peek ?? undefined);
  const peekFit = peek ? fitOf(peek) : undefined;
  const lightWord = shot.light === 'day' ? 'Daylight photo' : 'Evening photo';

  return (
    <div className="tour">
      <div className="tour-stage">
        <div
          ref={view}
          className="tour-view"
          data-pano={shot.pano ? '' : undefined}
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
            {shot.embed ? (
              <iframe key={shot.embed} className="tour-embed" src={shot.embed} title={shot.alt} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            ) : shot.pano ? (
              <Pano key={shot.src} ref={pano} src={shot.src} spots={shot.spots} renderSpot={(s, i) => ring(s, i, true)} still={reduced()} />
            ) : (
              <div ref={pan} className="tour-pan">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img key={shot.src} src={shot.src} alt={shot.alt} draggable={false} onLoad={() => measure(true)} ref={(el) => { if (el?.complete) requestAnimationFrame(() => measure(true)); }} />
                {shot.spots.map((s, i) => ring(s, i))}
              </div>
            )}
          </div>

          <div className="tour-hud" hidden={Boolean(shot.embed)}>
            <p className="tour-where"><small>You are</small>{scene.id === 'arrival' ? 'At the entrance' : scene.name}</p>
            <p className="tour-note">{shot.embed ? 'Google Street View, 360°' : scene.sample ? '360° sample, not The Village' : exact ? lightWord : `${lightWord}; none for the ${partNames[part].toLowerCase()} yet`}</p>
          </div>

          {shot.embed && <button type="button" className="btn btn-brass tour-in" onClick={goUp}>Go up to The Village <Arrow size={16} dir="up" /></button>}
          {lift && (
            <div className="tour-lift" role="status" aria-live="polite">
              <span className="tour-lift-door" /><span className="tour-lift-door" />
              <p><small>Lift to The Village</small><b>{lift === 'G' ? 'G' : lift}</b><span>{lift === '3' ? 'Third floor, The Village' : 'Going up'}</span></p>
            </div>
          )}
          <div className="tour-pad" aria-label="Look around" hidden={Boolean(shot.embed)}>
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
              {peekFit && <p className="fit"><Knots small value={peekFit.score} title={`Fit for your booking: ${peekFit.score} of 5`} /><span>{peekFit.reasons.join(' · ') || 'Fit for your booking'}</span></p>}
              <p>{peekZone.blurb}</p>
              <div className="tour-peek-do">
                <button type="button" className="btn btn-brass" onClick={() => { onChoose(peekZone.id); setPeek(null); }}>
                  {chosen === peekZone.id ? 'Chosen' : 'Reserve this table'}
                </button>
                <button type="button" className="tour-peek-x" onClick={() => setPeek(null)}>Keep looking</button>
              </div>
            </div>
          )}
          {note && (
            <div className="tour-peek" role="dialog" aria-label={note.label}>
              <p className="tour-peek-k">Sample</p>
              <h3>{note.label}</h3>
              <p>{note.text}</p>
              <div className="tour-peek-do"><button type="button" className="tour-peek-x" onClick={() => setNote(null)}>Close</button></div>
            </div>
          )}
        </div>

        <aside className="tour-side">
          {!shot.embed && <TimeOfDay value={part} onChange={setPart} />}
          <h3 className="tour-name">{scene.id === 'arrival' ? 'The entrance' : scene.name}</h3>
          <p className="tour-blurb">{scene.blurb}</p>
          {scene.sample && <p className="tour-credit">{scene.sample}</p>}

          {!scene.sample && !scene.outside && <Plan current={scene.id} onGo={(id) => walk(id)} />}

          {seatsHere.length > 0 && (
            <div className="tour-seats">
              <p className="tour-k">Tables in view{fits ? ', and how they suit you' : ''}</p>
              {seatsHere.map((z) => {
                const f = fitOf(z);
                return (
                  <button key={z} type="button" className="tour-seat" data-chosen={chosen === z ? '' : undefined} onClick={() => onChoose(z)}>
                    <span>{zoneById(z)?.name}{f && <Knots small value={f.score} title={`Fit for you: ${f.score} of 5`} />}</span><em>{chosen === z ? 'Chosen' : 'Choose'}</em>
                  </button>
                );
              })}
            </div>
          )}
          {shot.embed && <button type="button" className="btn btn-brass tour-go" onClick={goUp}>Go up to The Village <Arrow size={16} dir="up" /></button>}
          <button type="button" className={`btn ${shot.embed ? 'btn-line' : 'btn-brass'} tour-go`} onClick={onContinue}>{chosen ? 'Continue to booking' : 'Skip to booking'} <Arrow size={16} /></button>
        </aside>
      </div>

      <nav className="tour-strip" aria-label="Areas of the room">
        {scenes.map((sc) => {
          const th = pick(sc.shots, part).list[0];
          return (
            <button key={sc.id} type="button" aria-current={sc.id === scene.id ? 'true' : undefined} onClick={() => walk(sc.id)} data-sample={sc.sample ? '' : undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {th.embed ? <span className="tour-strip-street" aria-hidden="true">360°</span> : <img src={sc.sample ? '/img/pano-thumb.webp' : th.src} alt="" loading="lazy" />}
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
        {scenes.filter((sc) => !sc.sample && !sc.outside).map((sc) => (
          <g key={sc.id} className="plan-pin" data-here={sc.id === current ? '' : undefined} onClick={() => onGo(sc.id)} role="button" tabIndex={-1} aria-label={sc.name}>
            <circle cx={sc.plan.x} cy={sc.plan.y} r={sc.id === current ? 6 : 4.5} />
          </g>
        ))}
      </svg>
      <figcaption>A rough sketch to find your way, not the exact layout</figcaption>
    </figure>
  );
}
