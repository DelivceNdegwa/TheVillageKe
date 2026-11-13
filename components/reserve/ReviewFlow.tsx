'use client';

import { useState } from 'react';
import { EMBLEM_PATH } from '@/lib/emblem';
import { site } from '@/lib/site';
import { waLink } from '@/lib/whatsapp';
import { Chips, Flow, Next, type Step, useFlow } from './Flow';
import { WaIcon } from './ReserveExperience';

// The shape a review is kept in, ready to be saved to the database later
export type Review = { food: number; service: number; room: number; liked: string[]; words: string; name: string; when?: string };

const liked = ['The food', 'The coffee', 'The service', 'The room', 'The booths', 'The view', 'Value for money', 'The Somali dishes'];
const whens = ['Today', 'Yesterday', 'This week', 'Earlier'];
const verdict = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Exceptional'];

export const reviewText = (r: Review) => [
  `Hello The Village, a review of my visit${r.when ? ` (${r.when.toLowerCase()})` : ''}.`,
  '',
  `Food: ${r.food}/5`,
  `Service: ${r.service}/5`,
  `The room: ${r.room}/5`,
  r.liked.length ? `What stood out: ${r.liked.join(', ')}` : '',
  r.words.trim() ? `\n${r.words.trim()}` : '',
  r.name.trim() ? `\n${r.name.trim()}` : '',
].filter((l) => l !== '').join('\n');

export function ReviewFlow() {
  const [r, setR] = useState<Review>({ food: 0, service: 0, room: 0, liked: [], words: '', name: '' });
  const flow = useFlow();
  const at = flow.at;
  const [copied, setCopied] = useState(false);
  const set = (p: Partial<Review>) => setR((o) => ({ ...o, ...p }));
  const next = flow.next;

  const rate = (k: 'food' | 'service' | 'room', q: string): Step => ({
    id: k, q,
    answer: r[k] ? `${r[k]} of 5, ${verdict[r[k]].toLowerCase()}` : undefined,
    body: <Knots value={r[k]} label={q} onPick={(n) => { set({ [k]: n } as Partial<Review>); setTimeout(next, 380); }} />,
  });

  const steps: Step[] = [
    rate('food', 'How was the food?'),
    rate('service', 'And the service?'),
    rate('room', 'The room and the feel of the place?'),
    {
      id: 'liked', q: 'What stood out for you?', answer: r.liked.join(', ') || undefined,
      body: (
        <>
          <Chips multi label="What stood out" items={liked.map((l) => ({ v: l, label: l }))} value={r.liked} onPick={(l) => set({ liked: r.liked.includes(l) ? r.liked.filter((x) => x !== l) : [...r.liked, l] })} />
          <Next onClick={next}>{r.liked.length ? 'Continue' : 'Skip'}</Next>
        </>
      ),
    },
    {
      id: 'words', q: 'Tell us in your own words', hint: 'What you ate, who served you, what we could do better.', answer: r.words.trim() ? `“${r.words.trim().slice(0, 60)}${r.words.trim().length > 60 ? '…' : ''}”` : undefined,
      body: (
        <>
          <label className="field"><span className="sr">Your review</span><textarea rows={4} value={r.words} onChange={(e) => set({ words: e.target.value })} placeholder="The Baris & Hilib was…" /></label>
          <Next onClick={next}>{r.words.trim() ? 'Continue' : 'Skip'}</Next>
        </>
      ),
    },
    {
      id: 'who', q: 'When did you visit, and who are you?', answer: [r.when, r.name.trim()].filter(Boolean).join(', ') || undefined,
      body: (
        <>
          <Chips label="When" items={whens.map((w) => ({ v: w, label: w }))} value={r.when} onPick={(w) => set({ when: w })} />
          <label className="field">Your name (optional)<input value={r.name} onChange={(e) => set({ name: e.target.value })} autoComplete="name" /></label>
          <Next onClick={next}>See my review</Next>
        </>
      ),
    },
  ];

  const text = reviewText(r);
  const google = async () => {
    try { await navigator.clipboard.writeText([r.words.trim(), r.liked.length ? `Loved: ${r.liked.join(', ')}.` : ''].filter(Boolean).join('\n\n') || text); setCopied(true); } catch { /* the guest can type it */ }
    window.open(site.googleReview, '_blank', 'noopener');
  };

  return (
    <div className="rv-book-grid">
      <div>
        <Flow steps={steps} at={at} setAt={flow.go} editing={flow.editing} onBack={flow.back} done={(
          <div className="rv-send">
            <p className="rv-send-k">Thank you. Where shall it go?</p>
            <p className="rv-send-note">Want to change something first? Tap <b>Edit</b> on any line above.</p>
            <a className="btn btn-wa" href={waLink(text)} target="_blank" rel="noopener noreferrer"><WaIcon /> Send to The Village on WhatsApp</a>
            <button type="button" className="btn btn-line-dark" onClick={google}>Post it on Google too</button>
            <p className="rv-send-note">{copied ? 'Your words are copied: on Google, tap “Write a review” and paste them in.' : 'We copy your words for you, so on Google you only paste them in.'}</p>
          </div>
        )} />
      </div>
      <aside className="ticket-wrap" aria-label="Your review">
        <div className="ticket"><div className="ticket-face">
          <p className="ticket-k">Your review</p>
          <p className="ticket-title">The Village</p>
          <dl>
            {(['food', 'service', 'room'] as const).map((k) => (
              <div key={k} data-empty={r[k] ? undefined : ''}><dt>{k === 'room' ? 'The room' : k[0].toUpperCase() + k.slice(1)}</dt><dd><Knots value={r[k]} small /></dd></div>
            ))}
            <div data-empty={r.liked.length ? undefined : ''}><dt>Stood out</dt><dd>{r.liked.join(', ') || '—'}</dd></div>
          </dl>
          {r.words.trim() && <p className="ticket-words">“{r.words.trim()}”</p>}
        </div></div>
      </aside>
    </div>
  );
}

// ratings in their own knot, filled in brass
function Knots({ value, onPick, small, label }: { value: number; onPick?: (n: number) => void; small?: boolean; label?: string }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  if (small) return <span className="knots knots-s" aria-label={value ? `${value} of 5` : 'Not rated'}>{[1, 2, 3, 4, 5].map((n) => <Knot key={n} on={n <= value} />)}</span>;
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
