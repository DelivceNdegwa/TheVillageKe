// What the loading screen says, for the page (and the part of it) you are going to
export const loadingLine = (href: string) => {
  const [p, hash = ''] = href.split('#');
  const path = p.split('?')[0] || '/';
  if (path.startsWith('/menu')) return 'Loading your menu experience';
  if (path.startsWith('/reserve')) return hash === 'tour' ? 'Loading your touring experience' : 'Loading your booking experience';
  if (path.startsWith('/review')) return 'We would love to hear from you';
  const parts: Record<string, string> = {
    visit: 'We are glad you are reaching out',
    story: 'Loading our story',
    table: 'Setting out our signature plates',
    day: 'Loading a day at The Village',
    seen: 'Loading reviews and posts',
  };
  return parts[hash] ?? 'Loading your experience';
};

// only the images on the first screen hold the page back; the rest load as you scroll
export const firstScreenImages = () => [...document.querySelectorAll<HTMLImageElement>('main img')]
  .filter((im) => { const r = im.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; })
  .slice(0, 8);
