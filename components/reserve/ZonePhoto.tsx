import { Emblem } from '../Emblem';

// A place's photo, or, while we wait for the restaurant's own, a quiet card saying so
export function ZonePhoto({ src, alt = '', className }: { src?: string; alt?: string; className?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={className} src={src} alt={alt} />;
  }
  return <span className={`zone-none ${className ?? ''}`} role="img" aria-label="Photo coming soon"><Emblem /><small>Photo coming soon</small></span>;
}
