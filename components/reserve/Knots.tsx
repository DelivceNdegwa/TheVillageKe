'use client';

import { useState } from 'react';
import { EMBLEM_PATH } from '@/lib/emblem';

export const verdict = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Exceptional'];

// Ratings in The Village's own knot, filled in brass: tappable for reviews, or a small
// read-only row for how well something fits a booking
export function Knots({ value, onPick, small, label, title }: { value: number; onPick?: (n: number) => void; small?: boolean; label?: string; title?: string }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  if (small) return <span className="knots knots-s" role="img" aria-label={title ?? (value ? `${value} of 5` : 'Not rated')} title={title}>{[1, 2, 3, 4, 5].map((n) => <Knot key={n} on={n <= value} />)}</span>;
  return (
    <div className="knots-wrap">
      <div className="knots" role="radiogroup" aria-label={label} onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} of 5, ${verdict[n]}`} onMouseEnter={() => setHover(n)} onFocus={() => setHover(n)} onBlur={() => setHover(0)} onClick={() => onPick?.(n)} data-on={n <= shown ? '' : undefined}>
            <Knot on={n <= shown} />
          </button>
        ))}
      </div>
      <p className="knots-word" aria-hidden="true">{verdict[shown] || ' '}</p>
    </div>
  );
}

const Knot = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 1000 1000" aria-hidden="true" data-on={on ? '' : undefined}><path d={EMBLEM_PATH} /></svg>
);
