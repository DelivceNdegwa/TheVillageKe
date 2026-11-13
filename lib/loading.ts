// What the loading screen says, for the page you are going to
export const loadingLine = (href: string) => {
  const path = href.split('#')[0].split('?')[0] || '/';
  if (path.startsWith('/menu')) return 'Loading your menu experience';
  if (path.startsWith('/reserve')) return href.includes('#tour') ? 'Loading your touring experience' : 'Loading your booking experience';
  if (path.startsWith('/review')) return 'Loading your review';
  return 'Loading your experience';
};

// only the images on the first screen hold the page back; the rest load as you scroll
export const firstScreenImages = () => [...document.querySelectorAll<HTMLImageElement>('main img')]
  .filter((im) => { const r = im.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; })
  .slice(0, 8);
