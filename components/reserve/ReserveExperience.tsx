'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { clock, nairobiNow, type Part, partNames, partOf, slotsFor, windowFor } from '@/lib/hours';
import { site } from '@/lib/site';
import { type Trait, recommend, traitNames, zoneById, zones } from '@/lib/tour';
import { waLink } from '@/lib/whatsapp';
import { Chips, Flow, Next, type Step, useFlow } from './Flow';
import { DishPicker } from './DishPicker';
import { SeatPicker } from './SeatPicker';
import { Tour } from './Tour';

const occasions = ['Just dining', 'Breakfast or brunch', 'Date night', 'Birthday', 'Anniversary', 'Business', 'A celebration', 'Something else'];
const diets = ['Vegetarian', 'Vegan', 'Gluten free', 'Dairy free', 'Nut allergy', 'Seafood allergy', 'Halal'];

type Booking = {
  date?: string; // yyyy-mm-dd
  time?: number; // minutes after midnight
  guests: number;
  occasion?: string;
  prefs: Trait[];
  zone?: string;
  seatNote: string;
  dishes: string[];
  diet: string[];
  dietOther: string;
  notes: string;
  name: string;
};

const dayOf = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay();
const longDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const isoPlus = (n: number) => { const d = new Date(nairobiNow().date); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

export function seatText(b: Pick<Booking, 'zone' | 'seatNote'>) {
  return zoneById(b.zone)?.short ?? (b.seatNote.trim() || undefined);
}

export function message(b: Booking) {
  const diet = [...b.diet, b.dietOther.trim()].filter(Boolean).join(', ');
  const BR = '\u0000';
  const lines = [
    `Hello The Village, I would like to reserve a table.`,
    BR,
    b.name.trim() && `Name: ${b.name.trim()}`,
    b.date && `Date: ${longDate(b.date)}`,
    b.time !== undefined && `Time: ${clock(b.time)}`,
    `Guests: ${b.guests}`,
    b.occasion && b.occasion !== 'Just dining' && `Occasion: ${b.occasion}`,
    b.prefs.length > 0 && `I prefer: ${b.prefs.map((t) => traitNames[t].toLowerCase()).join(', ')}${b.prefs.includes('outdoors') && !zones.some((z) => z.traits.includes('outdoors')) ? ' (if you have outdoor seating)' : ''}`,
    seatText(b) && `Seating: ${zoneById(b.zone) ? 'I would love a table ' : ''}${seatText(b)}`,
    diet && `Dietary needs: ${diet}`,
    b.dishes.length > 0 && `We are looking forward to: ${b.dishes.join(', ')} (we will order at the table)`,
    b.notes.trim() && `Notes: ${b.notes.trim()}`,
    BR,
    'Please let me know if it is confirmed. Thank you.',
  ];
  return lines.filter(Boolean).map((l) => (l === BR ? '' : l)).join('\n');
}

export function ReserveExperience() {
  const [b, setB] = useState<Booking>({ guests: 2, prefs: [], seatNote: '', dishes: [], diet: [], dietOther: '', notes: '', name: '' });
  const flow = useFlow();
  const at = flow.at;
  const [tourPart, setTourPart] = useState<Part>('noon');
  const [start, setStart] = useState<string>();
  const [toast, setToast] = useState('');
  const tourRef = useRef<HTMLElement>(null);
  const flowRef = useRef<HTMLElement>(null);
  const set = (p: Partial<Booking>) => setB((o) => ({ ...o, ...p }));

  // /reserve#booths (and the other areas) opens the tour there and chooses it
  useEffect(() => {
    const h = location.hash.replace('#', '');
    if (zoneById(h)) { setStart(h); set({ zone: h }); setTimeout(() => scrollToEl(tourRef.current), 400); }
  }, []);

  const part: Part = b.time !== undefined ? partOf(b.time) : 'evening';
  useEffect(() => { if (b.time !== undefined) setTourPart(part); }, [b.time, part]);
  const fits = useMemo(() => recommend({ guests: b.guests, occasion: b.occasion, prefs: b.prefs }), [b.guests, b.occasion, b.prefs]);

  const steps = useSteps(b, set, flow, part, fits, () => scrollToEl(tourRef.current));

  const choose = (zone: string) => {
    set({ zone, seatNote: '' });
    setToast(`${zoneById(zone)?.name} added to your reservation`);
    setTimeout(() => setToast(''), 3200);
  };

  const ready = b.date && b.time !== undefined && b.name.trim();
  const text = message(b);

  return (
    <>
      <section ref={tourRef} className="rv-tour" aria-labelledby="tour-title">
        <div className="wrap rv-head">
          <p className="rv-k">Before you book</p>
          <h2 id="tour-title">Walk the room, <em>choose</em> your table</h2>
          <p>Drag to look around. The white rings walk you on; the brass rings are tables you can reserve.</p>
        </div>
        <div className="wrap" id="tour">
          <Tour part={tourPart} setPart={setTourPart} chosen={b.zone} onChoose={choose} onContinue={() => scrollToEl(flowRef.current)} fits={fits} start={start} />
        </div>
        <div className="rv-toast" role="status" data-on={toast ? '' : undefined}>
          <span>{toast}</span>
          <button type="button" onClick={() => { setToast(''); scrollToEl(flowRef.current); }}>Continue to reserve</button>
        </div>
      </section>

      <section ref={flowRef} id="book" className="rv-book" aria-labelledby="book-title">
        <div className="wrap rv-book-grid">
          <div>
            <p className="rv-k">Reserve</p>
            <h2 id="book-title">A few questions, <em>then</em> WhatsApp</h2>
            <p className="rv-lead">Answer at your own pace. We turn it into a message for our team; you only press send.</p>
            <Flow
              steps={steps}
              at={at}
              setAt={flow.go}
              editing={flow.editing}
              onBack={flow.back}
              done={(
                <div className="rv-send">
                  <p className="rv-send-k">Your request is ready</p>
                  <p className="rv-send-note">Check it above. Tap <b>Edit</b> on any line to change it; the message updates as you go.</p>
                  <a className="btn btn-wa" href={waLink(text)} target="_blank" rel="noopener noreferrer"><WaIcon /> Send on WhatsApp</a>
                  <p className="rv-send-note">Your table is confirmed once our team replies. Prefer to talk? Call <a href={`tel:${site.tel}`}>{site.phone}</a>.</p>
                </div>
              )}
            />
          </div>
          <Ticket b={b} text={text} ready={Boolean(ready)} />
        </div>
      </section>
    </>
  );
}

function scrollToEl(el?: HTMLElement | null) {
  if (!el) return;
  const y = el.getBoundingClientRect().top + scrollY - 70;
  const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
  lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: 'smooth' });
}

function useSteps(b: Booking, set: (p: Partial<Booking>) => void, flow: ReturnType<typeof useFlow>, part: Part, fits: ReturnType<typeof recommend>, openTour: () => void): Step[] {
  const next = flow.next;
  // a new day keeps your time if it is still open then; otherwise it asks for the time again
  const pickDate = (d: string) => {
    const ok = b.time !== undefined && slotsFor(dayOf(d)).includes(b.time) && (d !== isoPlus(0) || b.time >= nairobiNow().mins + 30);
    set({ date: d, time: ok ? b.time : undefined });
    if (ok || !flow.editing) next(); else flow.go(1);
  };
  const days = useMemo(() => Array.from({ length: 14 }, (_, n) => isoPlus(n)), []);
  const now = nairobiNow();
  const today = days[0];
  const slots = b.date ? slotsFor(dayOf(b.date)).filter((m) => b.date !== today || m >= now.mins + 30) : [];
  const groups = (['morning', 'noon', 'evening', 'night'] as Part[]).map((p) => [p, slots.filter((m) => partOf(m) === p)] as const).filter(([, l]) => l.length);
  const w = b.date ? windowFor(dayOf(b.date)) : undefined;

  return [
    {
      id: 'date',
      q: 'Which day shall we set your table?',
      answer: b.date ? longDate(b.date) : undefined,
      body: (
        <>
          <div className="days" role="group" aria-label="Day">
            {days.map((d, n) => {
              const dt = new Date(`${d}T12:00:00Z`);
              const closedToday = n === 0 && slotsFor(dt.getUTCDay()).every((m) => m < now.mins + 30);
              return (
                <button key={d} type="button" className="day" aria-pressed={b.date === d} disabled={closedToday} onClick={() => pickDate(d)}>
                  <small>{n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : dt.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' })}</small>
                  <b>{dt.getUTCDate()}</b>
                  <small>{dt.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })}</small>
                </button>
              );
            })}
          </div>
          <label className="day-other">Another date
            <input type="date" min={today} value={b.date && !days.includes(b.date) ? b.date : ''} onChange={(e) => { if (e.target.value) pickDate(e.target.value); }} />
          </label>
        </>
      ),
    },
    {
      id: 'time',
      q: 'And what time suits you?',
      hint: w && <>We are open {clock(w.open)} to {clock(w.close)} that day.</>,
      answer: b.time !== undefined ? clock(b.time) : undefined,
      body: groups.length ? (
        <div className="times">
          {groups.map(([p, list]) => (
            <div key={p} className="times-part">
              <p>{partNames[p]}</p>
              <Chips label={partNames[p]} items={list.map((m) => ({ v: m, label: clock(m) }))} value={b.time} onPick={(m) => { set({ time: m }); next(); }} />
            </div>
          ))}
        </div>
      ) : <p className="flow-hint">No times left that day. Choose another day above.</p>,
    },
    {
      id: 'guests',
      q: 'How many of you are coming?',
      hint: b.guests > 12 ? 'For a large group our team will plan the table with you.' : undefined,
      answer: `${b.guests} ${b.guests === 1 ? 'guest' : 'guests'}`,
      body: (
        <>
          <div className="count">
            <button type="button" onClick={() => set({ guests: Math.max(1, b.guests - 1) })} aria-label="One fewer" disabled={b.guests <= 1}>−</button>
            <output aria-live="polite"><b>{b.guests}</b><small>{b.guests === 1 ? 'guest' : 'guests'}</small></output>
            <button type="button" onClick={() => set({ guests: Math.min(40, b.guests + 1) })} aria-label="One more">+</button>
          </div>
          <Chips label="Quick pick" items={[2, 4, 6, 8, 10].map((n) => ({ v: n, label: `${n}` }))} value={b.guests} onPick={(n) => set({ guests: n })} />
          <Next onClick={next} />
        </>
      ),
    },
    {
      id: 'occasion',
      q: 'Is it for anything special?',
      answer: b.occasion,
      body: <Chips label="Occasion" items={occasions.map((o) => ({ v: o, label: o }))} value={b.occasion} onPick={(o) => { set({ occasion: o }); next(); }} />,
    },
    {
      id: 'prefs',
      q: 'What kind of table do you like?',
      hint: 'Optional. Pick any; we use it to recommend where to sit.',
      answer: b.prefs.map((t) => traitNames[t]).join(', ') || 'No preference',
      body: (
        <>
          <Chips multi label="Table preferences" items={(Object.keys(traitNames) as Trait[]).map((t) => ({ v: t, label: traitNames[t] }))} value={b.prefs}
            onPick={(t) => {
              const other = t === 'indoors' ? 'outdoors' : t === 'outdoors' ? 'indoors' : t === 'quiet' ? 'lively' : t === 'lively' ? 'quiet' : undefined;
              set({ prefs: b.prefs.includes(t) ? b.prefs.filter((x) => x !== t) : [...b.prefs.filter((x) => x !== other), t] });
            }} />
          {b.prefs.includes('outdoors') && !zones.some((z) => z.traits.includes('outdoors')) && <p className="flow-hint">Outdoor seating is not on our list yet; we will pass your wish to the host.</p>}
          <Next onClick={next}>{b.prefs.length ? 'See my recommendations' : 'No preference'}</Next>
        </>
      ),
    },
    {
      id: 'seat',
      q: 'Where would you like to sit?',
      hint: <>Our picks for {b.guests} {b.guests === 1 ? 'guest' : 'guests'}{b.occasion && b.occasion !== 'Just dining' ? ` and a ${b.occasion.toLowerCase().replace('a celebration', 'celebration')}` : ''}, shown as they look in the {partNames[part].toLowerCase()}.</>,
      answer: zoneById(b.zone)?.name ?? (b.seatNote.trim() || undefined),
      body: (
        <>
          <SeatPicker value={b.zone} note={b.seatNote} part={part} fits={fits} onPick={(zone, note) => set({ zone, seatNote: note })} onTour={openTour} />
          <Next onClick={next}>{b.zone || b.seatNote.trim() ? 'Continue' : 'Skip, any table is fine'}</Next>
        </>
      ),
    },
    {
      id: 'diet',
      q: 'Anything we should know about what you eat?',
      hint: 'Allergies, or how you eat. The kitchen will see it before you arrive.',
      answer: [...b.diet, b.dietOther.trim()].filter(Boolean).join(', ') || 'Nothing to note',
      body: (
        <>
          <Chips multi label="Dietary needs" items={diets.map((d) => ({ v: d, label: d }))} value={b.diet} onPick={(d) => set({ diet: b.diet.includes(d) ? b.diet.filter((x) => x !== d) : [...b.diet, d] })} />
          <label className="field">Anything else
            <input value={b.dietOther} onChange={(e) => set({ dietOther: e.target.value })} placeholder="e.g. no chilli for the children" />
          </label>
          <Next onClick={next}>{b.diet.length || b.dietOther.trim() ? 'Continue' : 'Nothing to note'}</Next>
        </>
      ),
    },
    {
      id: 'dishes',
      q: 'Anything you are looking forward to?',
      hint: 'Optional. Our suggestions for your visit, and the day’s offer. You still order at the table.',
      answer: b.dishes.join(', ') || 'We will decide at the table',
      body: (
        <>
          <DishPicker value={b.dishes} onChange={(dishes) => set({ dishes })} part={part} occasion={b.occasion} guests={b.guests} weekday={b.date ? dayOf(b.date) : undefined} meatFree={b.diet.includes('Vegetarian') || b.diet.includes('Vegan')} />
          <Next onClick={next}>{b.dishes.length ? 'Continue' : 'We will decide at the table'}</Next>
        </>
      ),
    },
    {
      id: 'notes',
      q: 'Anything else we can prepare?',
      answer: b.notes.trim() || undefined,
      body: (
        <>
          <label className="field"><span className="sr">Notes for the host</span>
            <textarea rows={3} value={b.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="A birthday cake you are bringing, a quiet corner, a late arrival…" />
          </label>
          <Next onClick={next}>{b.notes.trim() ? 'Continue' : 'Nothing else'}</Next>
        </>
      ),
    },
    {
      id: 'name',
      q: 'Lastly, whose name is the table under?',
      answer: b.name.trim() || undefined,
      body: (
        <form className="name-row" onSubmit={(e) => { e.preventDefault(); if (b.name.trim()) next(); }}>
          <label className="field"><span className="sr">Your name</span>
            <input value={b.name} onChange={(e) => set({ name: e.target.value })} placeholder="Your name" autoComplete="name" />
          </label>
          <button type="submit" className="btn btn-moss flow-next" disabled={!b.name.trim()}>See my request</button>
        </form>
      ),
    },
  ];
}

// The reservation card fills in as you answer; turn it over to see the exact WhatsApp message
function Ticket({ b, text, ready }: { b: Booking; text: string; ready: boolean }) {
  const [flip, setFlip] = useState(false);
  const z = zoneById(b.zone);
  const rows: [string, string | undefined][] = [
    ['Date', b.date ? longDate(b.date) : undefined],
    ['Time', b.time !== undefined ? clock(b.time) : undefined],
    ['Guests', `${b.guests}`],
    ['Occasion', b.occasion],
    ['Table', z?.name ?? (b.seatNote.trim() || undefined)],
    ['Prefers', b.prefs.map((t) => traitNames[t]).join(', ') || undefined],
    ['Dietary', [...b.diet, b.dietOther.trim()].filter(Boolean).join(', ') || undefined],
    ['Dishes', b.dishes.join(', ') || undefined],
    ['Name', b.name.trim() || undefined],
  ];
  const ph = z ? z.photos.find((p) => p.light === (b.time !== undefined && b.time < 17 * 60 ? 'day' : 'evening')) ?? z.photos[0] : undefined;
  return (
    <aside className="ticket-wrap" aria-label="Your reservation">
      <div className="ticket" data-flip={flip ? '' : undefined}>
        <div className="ticket-face">
          {ph && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="ticket-photo" src={ph.src} alt="" />
          )}
          <p className="ticket-k">Reservation</p>
          <p className="ticket-title">The Village</p>
          <dl>
            {rows.map(([k, v]) => (
              <div key={k} data-empty={v ? undefined : ''}><dt>{k}</dt><dd>{v ?? '—'}</dd></div>
            ))}
          </dl>
          <button type="button" className="ticket-turn" onClick={() => setFlip(true)}>See the WhatsApp message</button>
        </div>
        <div className="ticket-back">
          <p className="ticket-k">To {site.phone} on WhatsApp</p>
          <div className="bubble"><pre>{text}</pre></div>
          <div className="ticket-back-do">
            {ready && <a className="btn btn-wa" href={waLink(text)} target="_blank" rel="noopener noreferrer"><WaIcon /> Send</a>}
            <button type="button" className="ticket-turn" onClick={() => setFlip(false)}>Back to the card</button>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function WaIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.1.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z" />
    </svg>
  );
}
