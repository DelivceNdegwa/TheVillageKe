'use client';

import { useMemo, useState } from 'react';
import type { Part } from '@/lib/hours';
import { ksh } from '@/lib/menu';
import { allDishes, priceOf, specialFor, suggest } from '@/lib/picks';
import { Knots } from './Knots';

// What you might like to have: the day's offer if there is one, our suggestions for your
// time and occasion (with how well each fits), and the full menu a search away.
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
  const ideas = useMemo(() => suggest({ part, occasion, guests, meatFree, special: special?.dishes }).slice(0, 6), [part, occasion, guests, meatFree, special]);
  const [q, setQ] = useState('');
  const toggle = (n: string) => onChange(value.includes(n) ? value.filter((x) => x !== n) : [...value, n]);
  const found = q.trim().length > 1 ? allDishes.filter((d) => d.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : [];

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

      <p className="recs-k">Suggested for your visit</p>
      <div className="dish-grid">
        {ideas.map(({ pick: p, score, why }) => {
          const price = priceOf(p.name);
          return (
            <button key={p.name} type="button" className="dish" aria-pressed={value.includes(p.name)} onClick={() => toggle(p.name)}>
              {p.photo
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={`/img/${p.photo}.webp`} alt="" />
                : <span className="dish-ph" aria-hidden="true">{p.kind === 'drink' ? 'Drink' : p.kind === 'sweet' ? 'Sweet' : 'Dish'}</span>}
              <span className="dish-body">
                <b>{p.name}</b>
                <small>{p.line}</small>
                <span className="dish-meta"><Knots small value={score} title={`Fit for your visit: ${score} of 5`} />{price !== undefined && <em>KES {ksh(price)}</em>}</span>
                {why[0] && <small className="dish-why">{why.slice(0, 2).join(' · ')}</small>}
              </span>
              <i className="dish-tick" aria-hidden="true">{value.includes(p.name) ? '✓' : '+'}</i>
            </button>
          );
        })}
      </div>

      <label className="field">Something else from the menu
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the menu, e.g. shakshuka" />
      </label>
      {found.length > 0 && (
        <div className="chips">
          {found.map((d) => <button key={d.name} type="button" className="chip" aria-pressed={value.includes(d.name)} onClick={() => toggle(d.name)}><span>{d.name}</span><small>{d.section}</small></button>)}
        </div>
      )}
      {value.length > 0 && <p className="flow-hint">Noted: {value.join(', ')}.</p>}
    </div>
  );
}
