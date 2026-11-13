// Opening hours, from the restaurant's Instagram: daily 6:30am to 11pm,
// Fridays and Saturdays 7:30am to 12:30am (the next morning).
// Times are minutes after midnight, Nairobi time (EAT, UTC+3, no daylight saving).

export type Window = { open: number; close: number };

export const windowFor = (day: number): Window => (day === 5 || day === 6 ? { open: 7 * 60 + 30, close: 24 * 60 + 30 } : { open: 6 * 60 + 30, close: 23 * 60 });

export const clock = (m: number) => {
  const mm = ((m % 1440) + 1440) % 1440;
  const h = Math.floor(mm / 60), min = mm % 60;
  const ap = h < 12 ? 'am' : 'pm';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${min ? `:${String(min).padStart(2, '0')}` : ''}${ap}`;
};

export type Part = 'morning' | 'noon' | 'evening' | 'night';
export const partOf = (m: number): Part => (m < 12 * 60 ? 'morning' : m < 17 * 60 ? 'noon' : m < 20 * 60 + 30 ? 'evening' : 'night');
export const partNames: Record<Part, string> = { morning: 'Morning', noon: 'Afternoon', evening: 'Evening', night: 'Late' };

// Table times for a day: every half hour from opening until an hour before closing
export const slotsFor = (day: number) => {
  const w = windowFor(day);
  const out: number[] = [];
  for (let m = w.open; m <= w.close - 60; m += 30) out.push(m);
  return out;
};

// Now in Nairobi, as a weekday and minutes after midnight
export const nairobiNow = (d = new Date()) => {
  const n = new Date(d.getTime() + 3 * 3600 * 1000);
  return { day: n.getUTCDay(), mins: n.getUTCHours() * 60 + n.getUTCMinutes(), date: n };
};

export const openStatus = (d = new Date()) => {
  const { day, mins } = nairobiNow(d);
  const today = windowFor(day);
  const yday = windowFor((day + 6) % 7);
  // last night's late hours run past midnight
  if (yday.close > 1440 && mins < yday.close - 1440) return { open: true, text: `Open now, until ${clock(yday.close)}` };
  if (mins >= today.open && mins < today.close) return { open: true, text: `Open now, until ${clock(today.close)}` };
  if (mins < today.open) return { open: false, text: `Closed now, opens at ${clock(today.open)}` };
  return { open: false, text: `Closed now, opens tomorrow at ${clock(windowFor((day + 1) % 7).open)}` };
};
