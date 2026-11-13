'use client';

import { useEffect, useRef, useState } from 'react';

export type Step = {
  id: string;
  q: string;
  hint?: React.ReactNode;
  answer?: string; // short summary once answered
  body: React.ReactNode;
};

// Where you are in the questions, and the furthest you have been: after editing an earlier
// answer, carrying on takes you straight back there instead of through every question again.
export function useFlow() {
  const [s, setS] = useState({ at: 0, far: 0 });
  return {
    at: s.at,
    editing: s.far > s.at,
    next: () => setS(({ at, far }) => { const n = Math.max(far, at + 1); return { at: n, far: n }; }),
    go: (i: number) => setS(({ at, far }) => ({ at: i, far: Math.max(far, at) })),
    back: () => setS(({ far }) => ({ at: far, far })),
  };
}

// One question at a time, like a host at the door. Answered questions stay above as a
// short transcript you can tap to change; the current one sits below, ready.
export function Flow({ steps, at, setAt, editing, onBack, done }: { steps: Step[]; at: number; setAt: (i: number) => void; editing?: boolean; onBack?: () => void; done?: React.ReactNode }) {
  const head = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const h = head.current;
    if (!h) return;
    h.focus({ preventScroll: true });
    const r = h.getBoundingClientRect();
    if (r.top < 90 || r.top > innerHeight * 0.55) {
      const y = r.top + scrollY - 140;
      const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
      lenis ? lenis.scrollTo(y, { duration: 0.9 }) : scrollTo({ top: y, behavior: 'smooth' });
    }
  }, [at]);

  return (
    <div className="flow">
      <ol className="flow-done" aria-label="Your answers">
        {steps.slice(0, at).map((s, i) => (
          <li key={s.id}>
            <span className="flow-q">{s.q}</span>
            <button type="button" className="flow-a" onClick={() => setAt(i)} aria-label={`${s.q} ${s.answer ?? 'Skipped'}. Edit`}>
              <span>{s.answer ?? 'Skipped'}</span><em>Edit</em>
            </button>
          </li>
        ))}
      </ol>
      {at < steps.length ? (
        <section key={steps[at].id} className="flow-now" aria-live="polite">
          <p className="flow-count">{String(at + 1).padStart(2, '0')} <span>/ {String(steps.length).padStart(2, '0')}</span></p>
          <h3 ref={head} tabIndex={-1}>{steps[at].q}</h3>
          {steps[at].hint && <p className="flow-hint">{steps[at].hint}</p>}
          <div className="flow-body">{steps[at].body}</div>
          {editing && onBack && steps[at].answer !== undefined && <button type="button" className="flow-back" onClick={onBack}>Keep it as it is</button>}
        </section>
      ) : (
        <section className="flow-now flow-end" aria-live="polite">
          <h3 ref={head} tabIndex={-1} className="sr">All set</h3>
          {done}
        </section>
      )}
    </div>
  );
}

// small shared pieces
export function Chips<T extends string | number>({ items, value, onPick, multi, label }: {
  items: { v: T; label: React.ReactNode; sub?: string; disabled?: boolean }[];
  value: T | T[] | undefined;
  onPick: (v: T) => void;
  multi?: boolean;
  label: string;
}) {
  const on = (v: T) => (multi ? (value as T[] | undefined)?.includes(v) : value === v);
  return (
    <div className="chips" role="group" aria-label={label}>
      {items.map((it) => (
        <button key={String(it.v)} type="button" className="chip" aria-pressed={on(it.v)} disabled={it.disabled} onClick={() => onPick(it.v)}>
          <span>{it.label}</span>{it.sub && <small>{it.sub}</small>}
        </button>
      ))}
    </div>
  );
}

export function Next({ onClick, disabled, children = 'Continue' }: { onClick: () => void; disabled?: boolean; children?: React.ReactNode }) {
  return <button type="button" className="btn btn-moss flow-next" onClick={onClick} disabled={disabled}>{children}</button>;
}
