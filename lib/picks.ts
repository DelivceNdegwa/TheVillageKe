import { type Part } from './hours';
import { menu } from './menu';

// Dishes and drinks we suggest during booking. For now a hand-picked list from the menu
// with what each suits; once guest reviews and orders are saved, "most loved" and real
// ratings replace the guesswork, and the team sets the day's special from the dashboard.
export type Pick = {
  name: string;
  kind: 'dish' | 'drink' | 'sweet';
  photo?: string;
  parts: Part[];
  occasions?: string[];
  share?: boolean; // made for a table to share
  meatFree?: boolean;
  line: string;
};

export const picks: Pick[] = [
  { name: 'Baris & Hilib', kind: 'dish', photo: 'baris-hilib', parts: ['noon', 'evening'], occasions: ['Just dining', 'Business', 'A celebration'], line: 'Goat on traditional rice, from the Somali kitchen' },
  { name: 'Biryani', kind: 'dish', parts: ['noon', 'evening'], occasions: ['Just dining', 'Business'], line: 'With goat or chicken, to your choice' },
  { name: 'Classic French Toast', kind: 'dish', photo: 'french-toast', parts: ['morning', 'noon'], occasions: ['Breakfast or brunch', 'Date night'], meatFree: true, line: 'Brioche, berries, maple and edible flowers' },
  { name: 'Classic Pancakes', kind: 'dish', photo: 'pancakes', parts: ['morning', 'noon'], occasions: ['Breakfast or brunch', 'Birthday'], meatFree: true, line: 'Fluffy stacks with fruit and maple syrup' },
  { name: 'Steak & Eggs Breakfast', kind: 'dish', photo: 'eggs-brioche', parts: ['morning', 'noon'], occasions: ['Business', 'Breakfast or brunch'], line: 'Beef fillet, eggs and sourdough, all day' },
  { name: 'Meat Platter', kind: 'dish', photo: 'feast', parts: ['evening', 'night'], occasions: ['Birthday', 'A celebration'], share: true, line: 'Wings, skewers and lamb chops for the table' },
  { name: 'Chicken BBQ Pizza', kind: 'dish', photo: 'pizza', parts: ['noon', 'evening', 'night'], occasions: ['Birthday', 'Just dining'], share: true, line: 'Easy to share, good for groups' },
  { name: 'Chicken Alfredo', kind: 'dish', photo: 'pasta', parts: ['noon', 'evening', 'night'], occasions: ['Date night', 'Anniversary'], line: 'Linguini in a creamy mushroom sauce' },
  { name: 'Classic Cheese Burger', kind: 'dish', photo: 'burger', parts: ['noon', 'evening', 'night'], occasions: ['Just dining'], line: 'Comes with fries and a soft drink' },
  { name: 'Somali Chai', kind: 'drink', parts: ['morning', 'noon', 'evening', 'night'], meatFree: true, line: 'Spiced tea, the Somali way' },
  { name: 'Spanish Latte', kind: 'drink', photo: 'latte', parts: ['morning', 'noon'], meatFree: true, line: 'Sweet, creamy espresso' },
  { name: 'Fancy Mojito', kind: 'drink', parts: ['noon', 'evening', 'night'], occasions: ['Birthday', 'A celebration', 'Date night'], meatFree: true, line: 'A mocktail for the occasion' },
  { name: 'Pistachio Shake', kind: 'drink', parts: ['noon', 'evening', 'night'], occasions: ['Birthday', 'Date night'], meatFree: true, line: 'Thick, nutty and cold' },
  { name: 'Kunafeh Cake', kind: 'sweet', parts: ['noon', 'evening', 'night'], occasions: ['Birthday', 'Anniversary', 'A celebration'], meatFree: true, line: 'To end on something sweet' },
  { name: 'Blueberry Cheesecake', kind: 'sweet', parts: ['noon', 'evening', 'night'], occasions: ['Birthday', 'Date night'], meatFree: true, line: 'Rich, with blueberry on top' },
];

// The day's offer. Fridays are from the restaurant's own posts; other days come later from the dashboard.
export const specialFor = (weekday: number) => (weekday === 5
  ? { title: 'Friday special', text: 'Order Baris & Hilib or Biryani and get a fresh juice of your choice, free.', dishes: ['Baris & Hilib', 'Biryani'] }
  : undefined);

export const priceOf = (name: string) => {
  for (const c of menu) for (const s of c.sections) for (const d of s.dishes) if (d.name === name) return d.price;
  return undefined;
};

// every dish and drink on the menu, for "something else"
export const allDishes = menu.flatMap((c) => c.sections.flatMap((s) => s.dishes.map((d) => ({ name: d.name, section: s.title, price: d.price, note: d.note, photo: d.photo }))));

export function suggest(o: { part: Part; occasion?: string; guests: number; meatFree: boolean; special?: string[] }) {
  // five knots = as good a match as there is for this visit
  const scored = picks
    .filter((p) => !o.meatFree || p.meatFree)
    .map((p) => {
      let pts = 0;
      const why: string[] = [];
      if (p.parts.includes(o.part)) { pts += 2; why.push(`Good in the ${o.part === 'noon' ? 'afternoon' : o.part === 'night' ? 'late evening' : o.part}`); }
      if (o.occasion && p.occasions?.includes(o.occasion)) { pts += 1.5; why.push(`For ${o.occasion === 'A celebration' ? 'a celebration' : o.occasion.toLowerCase()}`); }
      if (p.share && o.guests >= 4) { pts += 1; why.push('Made to share'); }
      if (o.special?.includes(p.name)) { pts += 1; why.push('On today’s offer'); }
      return { pick: p, pts, why };
    });
  const max = Math.max(1, ...scored.map((x) => x.pts));
  return scored
    .map(({ pick, pts, why }) => ({ pick, why, score: Math.max(1, Math.min(5, Math.round(1 + (4 * pts) / max))) }))
    .sort((a, b) => b.score - a.score);
}
