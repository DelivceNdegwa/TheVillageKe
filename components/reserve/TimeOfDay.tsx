'use client';

import { type Part, partNames } from '@/lib/hours';

const parts = Object.keys(partNames) as Part[];
// a mark for each: sun rising, sun high, sun setting, moon
const marks: Record<Part, React.ReactNode> = {
  morning: <><path d="M4 16h16" /><path d="M7.5 16a4.5 4.5 0 0 1 9 0" /><path d="M12 7v2M5.6 9.6l1.4 1.4M18.4 9.6 17 11" /></>,
  noon: <><circle cx="12" cy="12" r="3.6" /><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M6 18l1.4-1.4M16.6 7.4 18 6" /></>,
  evening: <><path d="M4 16h16M6 19.5h12" /><path d="M8 16a4 4 0 0 1 8 0" /></>,
  night: <path d="M16.5 14.5A6 6 0 0 1 9.5 7.5a6 6 0 1 0 7 7z" />,
};

// Morning to late as one scale: a line with four stops, the chosen one lit in brass
export function TimeOfDay({ value, onChange, label = 'See it in the', tone = 'dark' }: { value: Part; onChange: (p: Part) => void; label?: string; tone?: 'dark' | 'light' }) {
  const i = parts.indexOf(value);
  return (
    <div className="tod" data-tone={tone} role="radiogroup" aria-label={label} style={{ '--i': i } as React.CSSProperties}>
      <span className="tod-line" aria-hidden="true"><i /></span>
      {parts.map((p) => (
        <button key={p} type="button" role="radio" aria-checked={p === value} onClick={() => onChange(p)}
          onKeyDown={(e) => {
            const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
            if (d) { e.preventDefault(); const n = parts[(parts.indexOf(value) + d + parts.length) % parts.length]; onChange(n); (e.currentTarget.parentElement?.querySelectorAll('button')[parts.indexOf(n)] as HTMLButtonElement | undefined)?.focus(); }
          }}
          tabIndex={p === value ? 0 : -1}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{marks[p]}</svg>
          <span>{partNames[p]}</span>
        </button>
      ))}
    </div>
  );
}
