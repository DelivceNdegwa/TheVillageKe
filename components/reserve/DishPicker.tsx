'use client';

import { useMemo, useState } from 'react';
import type { Part } from '@/lib/hours';
import { ksh } from '@/lib/menu';
import { allDishes, picks, priceOf, specialFor, suggest } from '@/lib/picks';
import { Knots } from './Knots';

type Card = { name: string; line?: string; photo?: string; kind?: string; price?: number | string; top?: boolean; why?: string[] };

// What you might like to have: the day's offer if there is one, our top picks for your time
// and occasion (only the ones that fit fully, marked with five knots), and anything else on
// the menu a search away, shown the same way, with its photo.
export function DishPicker({ value, onChange, part, occasion, guests, weekday, meatFree }: {
  value: string[];
  onChange: (v: string[]) => void;
  part: Part;
  occasion?: string;
  guests: number;
  weekday?: number;
  meatFree: boolean;
}) {
  const special = weekday !== undefined ? specialFor(weekday) : undefined;
  const ideas = useMemo<Card[]>(() => suggest({ part, occasion, guests, meatFree, special: special?.dishes })
    .filter((x) => x.score === 5).slice(0, 6)
    .map(({ pick: p, why }) => ({ name: p.name, line: p.line, photo: p.photo, kind: p.kind, price: priceOf(p.name), top: true, why })), [part, occasion, guests, meatFree, special]);
  const [q, setQ] = useState('');
  const toggle = (n: string) => onChange(value.includes(n) ? value.filter((x) => x !== n) : [...value, n]);
  const found: Card[] = q.trim().length > 1
    ? allDishes.filter((d) => d.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6)
      .map((d) => ({ name: d.name, line: d.note ?? d.section, photo: d.photo ?? picks.find((x) => x.name === d.name)?.photo, price: d.price }))
    : [];
  // things added from the search stay on show, so you can see what you chose
  const extra: Card[] = value.filter((n) => !ideas.some((c) => c.name === n) && !found.some((c) => c.name === n) && !special?.dishes.includes(n))
    .map((n) => { const d = allDishes.find((x) => x.name === n); return { name: n, line: d?.note ?? d?.section, photo: d?.photo, price: d?.price }; });

  const card = (c: Card) => (
    <button key={c.name} type="button" className="dish" aria-pressed={value.includes(c.name)} onClick={() => toggle(c.name)}>
      {c.photo
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={`/img/${c.photo}.webp`} alt="" />
        : <span className="dish-ph" aria-hidden="true">{c.kind === 'drink' ? 'Drink' : c.kind === 'sweet' ? 'Sweet' : 'Dish'}</span>}
      <span className="dish-body">
        <b>{c.name}</b>
        {c.line && <small>{c.line.length > 70 ? `${c.line.slice(0, 70).replace(/\s+\S*$/, '')}…` : c.line}</small>}
        <span className="dish-meta">{c.top && <Knots small value={5} title="A top pick for your visit" />}{c.price !== undefined && <em>KES {ksh(c.price)}</em>}</span>
        {c.why?.[0] && <small className="dish-why">{c.why.slice(0, 2).join(' · ')}</small>}
      </span>
      <i className="dish-tick" aria-hidden="true">{value.includes(c.name) ? '✓' : '+'}</i>
    </button>
  );

  return (
    <div className="dishes">
      {special && (
        <div className="offer">
          <p className="offer-k">{special.title}, on your day</p>
          <p>{special.text}</p>
          <div className="chips">
            {special.dishes.map((d) => <button key={d} type="button" className="chip" aria-pressed={value.includes(d)} onClick={() => toggle(d)}>{d}</button>)}
          </div>
        </div>
      )}

      {ideas.length > 0 && <>
        <p className="recs-k">Our top picks for your visit</p>
        <div className="dish-grid">{ideas.map(card)}</div>
      </>}

      <label className="field">Something else from the menu
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the menu, e.g. shakshuka" />
      </label>
      {found.length > 0 && <div className="dish-grid">{found.map(card)}</div>}
      {extra.length > 0 && <>
        <p className="recs-k">Also noted</p>
        <div className="dish-grid">{extra.map(card)}</div>
      </>}
    </div>
  );
}
