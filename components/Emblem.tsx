import { EMBLEM_PATH } from '@/lib/emblem';

// The Village knot, drawn from the restaurant's own logo
export function Emblem({ className, title }: { className?: string; title?: string }) {
  return (
    <svg className={className} viewBox="0 0 1000 1000" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <path d={EMBLEM_PATH} fill="currentColor" />
    </svg>
  );
}

// The wordmark: emblem plus "THE VILLAGE" in Roman capitals, like the sign at the door
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={['wordmark', className].filter(Boolean).join(' ')}>
      <Emblem className="wm-emblem" />
      <span className="wm-text"><small>The</small>Village</span>
    </span>
  );
}
