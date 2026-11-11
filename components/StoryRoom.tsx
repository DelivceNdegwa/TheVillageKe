'use client';

import { useState } from 'react';

// The dining room as something to explore: brass points sit on the real features in the
// photograph; hover, focus or tap one and a short note opens beside it. The room shifts a
// little with the pointer, as if you were standing in it looking around.
const SPOTS = [
  { id: 'booths', x: 8, y: 50, title: 'The booths', text: 'Round tables wrapped in brass chain, for dates and long conversations.' },
  { id: 'counter', x: 34, y: 49, title: 'The counter', text: 'Coffee from 7am, with a pastry on us until 11.' },
  { id: 'fins', x: 52, y: 46, title: 'Timber screens', text: 'Warm wooden fins that shape quieter corners of the room.' },
  { id: 'windows', x: 80, y: 52, title: 'By the windows', text: 'Long glass walls over Kilimani, lined with palms.' },
  { id: 'tables', x: 46, y: 70, title: 'The dining room', text: 'Interiors by Manzil Designs, in olive, brass and timber.' },
];

export function StoryRoom() {
  const [open, setOpen] = useState<string | null>(null);
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--px', `${((e.clientX - r.left) / r.width - 0.5) * -14}px`);
    e.currentTarget.style.setProperty('--py', `${((e.clientY - r.top) / r.height - 0.5) * -10}px`);
  };
  return (
    <figure className="room" onPointerMove={move} onPointerLeave={(e) => { e.currentTarget.style.setProperty('--px', '0px'); e.currentTarget.style.setProperty('--py', '0px'); setOpen(null); }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/room-aisle.webp" alt="The dining room: brass chain booths on the left, the counter ahead, timber screens and a long glass wall lined with palms on the right" loading="lazy" />
      {SPOTS.map((s) => (
        <div key={s.id} className="spot" style={{ left: `${s.x}%`, top: `${s.y}%` }} data-open={open === s.id ? '' : undefined} data-side={s.x > 60 ? 'left' : 'right'}>
          <button type="button" aria-expanded={open === s.id} aria-label={s.title}
            onPointerEnter={() => setOpen(s.id)} onFocus={() => setOpen(s.id)} onClick={() => setOpen((o) => (o === s.id ? null : s.id))}>
            <i />
          </button>
          <div className="spot-note" role="note">
            <b>{s.title}</b>
            <span>{s.text}</span>
          </div>
        </div>
      ))}
      <figcaption>Explore the room: touch a point of light</figcaption>
    </figure>
  );
}
