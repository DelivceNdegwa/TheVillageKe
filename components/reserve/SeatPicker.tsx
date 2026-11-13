'use client';

import { useId, useMemo, useState } from 'react';
import { type Part, partNames } from '@/lib/hours';
import { type Fit, type Zone, anywhere, guestPhotos, photosFor, zoneById, zones } from '@/lib/tour';
import { ZonePhoto } from './ZonePhoto';
import { Knots } from './Knots';

const all = [...zones, anywhere];

// Where to sit: our recommendations for this booking first, each with how well it fits
// and why; or type to find a place. Either way you see it as it looks at your time.
export function SeatPicker({ value, note, part, fits, onPick, onTour }: {
  value?: string;
  note: string;
  part: Part;
  fits: Fit[];
  onPick: (zone: string | undefined, note: string) => void;
  onTour: () => void;
}) {
  const id = useId();
  const [q, setQ] = useState(zoneById(value)?.name ?? note);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [focus, setFocus] = useState<string | undefined>(value ?? fits[0]?.zone.id);
  const [view, setView] = useState<Part>(part);
  const fitOf = (z: string) => fits.find((f) => f.zone.id === z);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const byFit = (a: Zone, b: Zone) => (fitOf(b.id)?.score ?? 0) - (fitOf(a.id)?.score ?? 0);
    if (!t || all.some((z) => z.name.toLowerCase() === t)) return [...zones].sort(byFit).concat(anywhere);
    const score = (z: Zone) => (z.name.toLowerCase().includes(t) ? 3 : 0) + z.words.filter((w) => w.includes(t) || t.includes(w)).length;
    return all.map((z) => [z, score(z)] as const).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([z]) => z);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, fits]);

  const pick = (z: Zone) => { setQ(z.name); setOpen(false); setFocus(z.id); onPick(z.id, ''); };
  const shown = zoneById(open && list[active] ? list[active].id : focus);
  const top = fits.slice(0, 3);

  return (
    <div className="seat">
      <div className="recs" role="group" aria-label="Recommended for you">
        <p className="recs-k">Recommended for you</p>
        <div className="recs-row">
          {top.map((f, i) => {
            const ph = photosFor(f.zone, part).photos[0];
            return (
              <button key={f.zone.id} type="button" className="rec" aria-pressed={value === f.zone.id} data-focus={focus === f.zone.id ? '' : undefined} onClick={() => pick(f.zone)} onMouseEnter={() => setFocus(f.zone.id)}>
                <ZonePhoto src={ph?.src} />
                {i === 0 && <em className="rec-best">Best fit</em>}
                <span className="rec-name">{f.zone.name}</span>
                <Knots small value={f.score} title={`Fit for you: ${f.score} of 5`} />
                <small>{f.reasons.slice(0, 2).join(' · ') || 'A good table'}</small>
              </button>
            );
          })}
        </div>
      </div>

      <div className="seat-field">
        <label htmlFor={`${id}-in`} className="sr">Or find a place</label>
        <input
          id={`${id}-in`}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && list[active] ? `${id}-${list[active].id}` : undefined}
          autoComplete="off"
          placeholder="Or type: ‘window’, ‘booth’, ‘quiet’…"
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

        {open && list.length > 0 && (
          <ul id={`${id}-list`} role="listbox" className="seat-list">
            {list.map((z, i) => {
              const th = photosFor(z, part).photos[0];
              const f = fitOf(z.id);
              return (
                <li key={z.id} id={`${id}-${z.id}`} role="option" aria-selected={i === active} onMouseEnter={() => setActive(i)} onMouseDown={(e) => { e.preventDefault(); pick(z); }}>
                  <ZonePhoto src={th?.src} />
                  <span><b>{z.name}</b><small>{z.blurb.split('.')[0]}.</small></span>
                  {f && <Knots small value={f.score} title={`Fit for you: ${f.score} of 5`} />}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {list.length === 0 && q.trim() && <p className="seat-free">We will pass on ‘{q.trim()}’ to the host.</p>}

      {shown && <Preview key={shown.id} zone={shown} fit={fitOf(shown.id)} view={view} setView={setView} chosen={shown.id === value} onPick={() => pick(shown)} />}
    </div>
  );
}

function Preview({ zone, fit, view, setView, chosen, onPick }: { zone: Zone; fit?: Fit; view: Part; setView: (p: Part) => void; chosen: boolean; onPick: () => void }) {
  const { photos, exact } = photosFor(zone, view);
  const [i, setI] = useState(0);
  const ph = photos.length ? photos[i % photos.length] : undefined;
  return (
    <figure className="seat-view">
      <div className="seat-photo">
        <ZonePhoto key={ph?.src ?? zone.id} src={ph?.src} alt={ph?.alt} />
        {photos.length > 1 && (
          <div className="seat-dots">
            {photos.map((p, n) => <button key={p.src} type="button" aria-pressed={n === i % photos.length} onClick={() => setI(n)}><span className="sr">Photo {n + 1}</span></button>)}
          </div>
        )}
        {ph && <span className="seat-light">{ph.light === 'day' ? 'Daylight photo' : 'Evening photo'}{!exact ? `; none for the ${partNames[view].toLowerCase()} yet` : ''}</span>}
      </div>
      <figcaption>
        <div className="seat-times" role="group" aria-label="See it in the">
          {(Object.keys(partNames) as Part[]).map((p) => <button key={p} type="button" aria-pressed={p === view} onClick={() => { setView(p); setI(0); }}>{partNames[p]}</button>)}
        </div>
        <h4>{zone.name}</h4>
        {fit && <p className="fit"><Knots small value={fit.score} title={`Fit for you: ${fit.score} of 5`} /><span>{fit.reasons.join(' · ') || 'A good table'}</span></p>}
        <p>{zone.blurb}</p>
        {zone.awaiting && <a className="seat-guest" href={guestPhotos} target="_blank" rel="noopener noreferrer">See guests’ photos on Google Maps</a>}
        <button type="button" className="btn btn-brass" onClick={onPick} aria-pressed={chosen}>{chosen ? 'Your choice' : 'Choose this'}</button>
      </figcaption>
    </figure>
  );
}
