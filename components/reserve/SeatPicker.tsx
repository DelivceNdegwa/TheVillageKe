'use client';

import { useId, useMemo, useState } from 'react';
import { type Part, partNames } from '@/lib/hours';
import { type Light, type Zone, anywhere, photosFor, zoneById, zones } from '@/lib/tour';

const lightOf = (p: Part): Light => (p === 'morning' || p === 'noon' ? 'day' : 'evening');
const all = [...zones, anywhere];

// Type where you would like to sit; it finds the place as you type and shows you how it
// looks at the time you are coming, with the other times of day a tap away.
export function SeatPicker({ value, note, part, onPick, onTour }: {
  value?: string;
  note: string;
  part: Part;
  onPick: (zone: string | undefined, note: string) => void;
  onTour: () => void;
}) {
  const id = useId();
  const [q, setQ] = useState(zoneById(value)?.name ?? note);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(Math.max(0, all.findIndex((z) => z.id === value)));
  const [view, setView] = useState<Part>(part);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t || all.some((z) => z.name.toLowerCase() === t)) return all;
    const score = (z: Zone) => (z.name.toLowerCase().includes(t) ? 3 : 0) + z.words.filter((w) => w.includes(t) || t.includes(w)).length;
    return all.map((z) => [z, score(z)] as const).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([z]) => z);
  }, [q]);

  const shown = list[Math.min(active, list.length - 1)] ?? zoneById(value);
  const pick = (z: Zone) => { setQ(z.name); setOpen(false); onPick(z.id, ''); };

  return (
    <div className="seat">
      <div className="seat-field">
        <label htmlFor={`${id}-in`} className="sr">Where would you like to sit?</label>
        <input
          id={`${id}-in`}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && list[active] ? `${id}-${list[active].id}` : undefined}
          autoComplete="off"
          placeholder="Try ‘window’, ‘booth’ or ‘quiet’"
          value={q}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); onPick(undefined, e.target.value); }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(list.length - 1, a + 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
            if (e.key === 'Enter' && open && list[active]) { e.preventDefault(); pick(list[active]); }
            if (e.key === 'Escape') setOpen(false);
          }}
        />
        <button type="button" className="seat-tour" onClick={onTour}>Walk the room</button>
      </div>

      {open && list.length > 0 && (
        <ul id={`${id}-list`} role="listbox" className="seat-list">
          {list.map((z, i) => {
            const th = photosFor(z, lightOf(part)).photos[0];
            return (
              <li key={z.id} id={`${id}-${z.id}`} role="option" aria-selected={i === active} onMouseEnter={() => setActive(i)} onMouseDown={(e) => { e.preventDefault(); pick(z); }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={th.src} alt="" />
                <span><b>{z.name}</b><small>{z.blurb.split('.')[0]}.</small></span>
              </li>
            );
          })}
        </ul>
      )}
      {open && list.length === 0 && q.trim() && (
        <p className="seat-free">We will pass on ‘{q.trim()}’ to the host.</p>
      )}

      {shown && <Preview zone={shown} view={view} setView={setView} chosen={shown.id === value} onPick={() => pick(shown)} />}
    </div>
  );
}

function Preview({ zone, view, setView, chosen, onPick }: { zone: Zone; view: Part; setView: (p: Part) => void; chosen: boolean; onPick: () => void }) {
  const { photos, exact } = photosFor(zone, lightOf(view));
  const [i, setI] = useState(0);
  const ph = photos[i % photos.length];
  return (
    <figure className="seat-view">
      <div className="seat-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={ph.src} src={ph.src} alt={ph.alt} />
        {photos.length > 1 && (
          <div className="seat-dots">
            {photos.map((p, n) => <button key={p.src} type="button" aria-pressed={n === i % photos.length} onClick={() => setI(n)}><span className="sr">Photo {n + 1}</span></button>)}
          </div>
        )}
        <span className="seat-light">{ph.light === 'day' ? 'Daylight photo' : 'Evening photo'}{!exact && (lightOf(view) === 'evening' ? ', no evening photo yet' : '')}</span>
      </div>
      <figcaption>
        <div className="seat-times" role="group" aria-label="See it at">
          {(Object.keys(partNames) as Part[]).map((p) => <button key={p} type="button" aria-pressed={p === view} onClick={() => { setView(p); setI(0); }}>{partNames[p]}</button>)}
        </div>
        <h4>{zone.name}</h4>
        <p>{zone.blurb}</p>
        <button type="button" className="btn btn-brass" onClick={onPick} aria-pressed={chosen}>{chosen ? 'Your choice' : 'Choose this'}</button>
      </figcaption>
    </figure>
  );
}
