// The virtual tour and the places you can ask to sit, as plain data.
// Everything here is a list of real photos with points marked on them (x and y as a
// percentage of the photo), so the dashboard planned for later can let the team upload
// their own photos or videos and place the points, with no change to the viewer.
// Area names and the plan are a guide drawn from the photos, not the house's table numbers.

import type { Part } from './hours';

export type Light = 'day' | 'evening';
export const lightOf = (p: Part): Light => (p === 'morning' || p === 'noon' ? 'day' : 'evening');

// What a guest can say they like; each place lists the ones it offers
export type Trait = 'indoors' | 'outdoors' | 'view' | 'private' | 'quiet' | 'lively' | 'group';
export const traitNames: Record<Trait, string> = { indoors: 'Indoors', outdoors: 'Outdoors', view: 'By the windows', private: 'Private', quiet: 'Quiet', lively: 'Lively', group: 'Room for a group' };

export type Photo = { src: string; light: Light; alt: string; part?: Part };

export type Zone = {
  id: string;
  name: string;
  short: string; // how it reads in a WhatsApp message
  blurb: string;
  words: string[]; // what a guest might type for it
  photos: Photo[];
  // a guide for recommending, from the photos; the team can correct these later
  traits: Trait[];
  party: [number, number];
  occasions: string[];
  // seen in guests' photos on Google Maps; our own photos of it are still to come
  awaiting?: boolean;
};

export type Spot =
  | { kind: 'seat'; x: number; y: number; zone: string }
  | { kind: 'go'; x: number; y: number; to: string; label: string }
  | { kind: 'note'; x: number; y: number; label: string; text: string };

// a flat photo, or a 360° panorama (pano), where x and y are positions on the unrolled image
export type Shot = { src: string; light: Light; alt: string; focus: number; spots: Spot[]; pano?: boolean; part?: Part; embed?: string };

export type Scene = {
  id: string;
  name: string;
  zone?: string;
  blurb: string;
  plan: { x: number; y: number; heading: number };
  shots: Shot[];
  sample?: string; // a stand-in photo for testing, with its credit; not The Village
  outside?: boolean; // not on the plan of the room
};

const p = (src: string, light: Light, alt: string): Photo => ({ src: `/img/${src}.webp`, light, alt });

export const zones: Zone[] = [
  {
    id: 'windows', name: 'By the windows', short: 'by the windows',
    blurb: 'Along the glass wall, in daylight through breakfast and lunch, and beside the lights of Kilimani after dark.',
    words: ['window', 'windows', 'view', 'glass', 'light', 'city', 'outside', 'sunset'],
    photos: [p('room-day', 'day', 'Tables along the window wall in daylight'), p('room-tables', 'day', 'A row of window tables at midday'), p('room-windows', 'evening', 'The window tables at dusk, lamps lit')],
    traits: ['indoors', 'view'], party: [1, 4], occasions: ['Date night', 'Breakfast or brunch', 'Anniversary', 'Just dining', 'Business'],
  },
  {
    id: 'centre', name: 'The centre floor', short: 'on the centre floor',
    blurb: 'In the middle of the room under the long lines of light, close to the buzz. Easy to put tables together for a group.',
    words: ['centre', 'center', 'middle', 'group', 'big table', 'together', 'floor', 'lively'],
    photos: [p('room-light', 'day', 'Square tables in the centre of the room'), p('room-evening', 'evening', 'The centre floor in the evening, warm light along the ceiling')],
    traits: ['indoors', 'lively', 'group'], party: [2, 14], occasions: ['A celebration', 'Birthday', 'Just dining', 'Breakfast or brunch'],
  },
  {
    id: 'fins', name: 'Behind the timber fins', short: 'behind the timber fins',
    blurb: 'Tables screened by tall walnut fins. More private, and still part of the room.',
    words: ['fins', 'timber', 'wood', 'screen', 'semi private', 'quiet', 'business', 'meeting'],
    photos: [p('room-fins', 'day', 'Guests at tables behind tall timber fins')],
    traits: ['indoors', 'quiet', 'private'], party: [2, 6], occasions: ['Business', 'Just dining', 'Date night'],
  },
  {
    id: 'booths', name: 'A brass booth', short: 'in one of the brass booths',
    blurb: 'Round booths wrapped in brass chain curtains: the most private seats in the house, for dates, celebrations and long dinners.',
    words: ['booth', 'booths', 'private', 'curtain', 'brass', 'date', 'romantic', 'celebration', 'birthday', 'anniversary', 'round'],
    photos: [p('booth-day', 'day', 'Two round booths with brass chain curtains'), p('booth-round', 'day', 'Inside a round booth, a table under pendant lights'), p('booths-chain', 'evening', 'Booths glowing behind their chain curtains')],
    traits: ['indoors', 'private', 'quiet'], party: [2, 6], occasions: ['Date night', 'Anniversary', 'Birthday', 'A celebration', 'Business'],
  },
  {
    id: 'lattice', name: 'The lattice corner', short: 'in the lattice corner',
    blurb: 'A calmer corner by the carved lattice wall and the white sculpted lanterns.',
    words: ['lattice', 'corner', 'calm', 'quiet', 'quieter', 'wall', 'lantern'],
    photos: [p('wall-lattice', 'day', 'Tables beside the carved lattice wall')],
    traits: ['indoors', 'quiet', 'group'], party: [2, 8], occasions: ['Just dining', 'Business', 'Breakfast or brunch'],
  },
  {
    id: 'private', name: 'The private dining room', short: 'in the private dining room',
    blurb: 'A room of its own with one long table under a globe chandelier, beside a window. For birthdays, family lunches and meetings.',
    words: ['private room', 'private dining', 'room', 'long table', 'family', 'meeting', 'party', 'group', 'big', 'celebration', 'corporate'],
    photos: [], awaiting: true,
    traits: ['indoors', 'private', 'quiet', 'group'], party: [6, 12], occasions: ['Birthday', 'A celebration', 'Business', 'Anniversary'],
  },
  {
    id: 'banquette', name: 'The banquette', short: 'on the banquette',
    blurb: 'A long green leather bench along the wall, under plaster artworks, with leather chairs opposite. Relaxed, and easy to join tables.',
    words: ['banquette', 'bench', 'sofa', 'wall', 'leather', 'casual', 'friends', 'group'],
    photos: [], awaiting: true,
    traits: ['indoors', 'lively', 'group'], party: [2, 10], occasions: ['Just dining', 'Breakfast or brunch', 'Birthday'],
  },
  {
    id: 'lounge', name: 'The window lounge', short: 'in the window lounge',
    blurb: 'Soft armchairs around small mosaic tables by the glass. Made for coffee, a slow chat or a quiet meeting.',
    words: ['lounge', 'armchair', 'sofa', 'coffee', 'chill', 'relax', 'comfy', 'soft'],
    photos: [], awaiting: true,
    traits: ['indoors', 'view', 'quiet'], party: [1, 4], occasions: ['Breakfast or brunch', 'Business', 'Date night', 'Just dining'],
  },
];

export const anywhere: Zone = {
  id: 'any', name: 'Wherever is best', short: 'wherever you think is best',
  blurb: 'Leave it to the host to give you the best table free at your time.',
  words: ['any', 'anywhere', 'no preference', 'best', 'surprise', 'host'],
  photos: [p('room-aisle', 'day', 'The length of the room from the entrance')],
  traits: [], party: [1, 40], occasions: [],
};

export const zoneById = (id?: string) => zones.find((z) => z.id === id) ?? (id === 'any' ? anywhere : undefined);

// photos of a place at the time you are coming: taken at that time of day if there are any,
// otherwise in the same light, otherwise whatever there is (and we say so)
export function pick<T extends { light: Light; part?: Part }>(list: T[], part: Part) {
  const at = list.filter((x) => x.part === part);
  if (at.length) return { list: at, exact: true };
  const lit = list.filter((x) => x.light === lightOf(part));
  return { list: lit.length ? lit : list, exact: lit.length > 0 };
}
export const photosFor = (z: Zone, part: Part) => { const r = pick(z.photos, part); return { photos: r.list, exact: r.exact && r.list.length > 0 }; };

// where guests' photos of the restaurant can be seen, on Google Maps
export const guestPhotos = 'https://www.google.com/maps/place/The+Village+Restaurant/@-1.2915602,36.7881199,17z/data=!4m8!3m7!1s0x182f11005e73a5df:0xeefc033e2cc76ff0!8m2!3d-1.2915602!4d36.7881199!10e5!16s%2Fg%2F11nhmbpynj';

// How well each place suits this booking, 1 to 5, with the reasons in plain words
export type Fit = { zone: Zone; score: number; reasons: string[] };
export function recommend(o: { guests: number; occasion?: string; prefs: Trait[] }): Fit[] {
  // points out of what this booking could possibly earn, so the knots tell places apart
  const wants = o.prefs.filter((t) => t !== 'indoors' && t !== 'outdoors');
  const max = 2 + (o.occasion && o.occasion !== 'Just dining' && o.occasion !== 'Something else' ? 1.5 : 0) + wants.length;
  return zones.map((z) => {
    let pts = 0;
    const reasons: string[] = [];
    if (o.guests >= z.party[0] && o.guests <= z.party[1]) { pts += 2; reasons.push(o.guests >= 6 ? `Room for ${o.guests}` : `Right for ${o.guests === 1 ? 'one' : o.guests}`); }
    if (o.occasion && z.occasions.includes(o.occasion)) { pts += 1.5; reasons.push(`Good for ${o.occasion === 'A celebration' ? 'a celebration' : o.occasion.toLowerCase()}`); }
    for (const t of wants) if (z.traits.includes(t)) { pts += 1; reasons.push(traitNames[t]); }
    return { zone: z, score: Math.max(1, Math.min(5, Math.round(1 + (4 * pts) / max))), reasons };
  }).sort((a, b) => b.score - a.score || b.reasons.length - a.reasons.length);
}

const s = (src: string, light: Light, alt: string, focus: number, spots: Spot[]): Shot => ({ src: `/img/${src}.webp`, light, alt, focus, spots });

export const scenes: Scene[] = [
  {
    id: 'street', name: 'Kilimani Mall', outside: true,
    blurb: 'Kilimani Mall on Tigoni Road, opposite Yaya Centre. Park at Naivas, come in and take the lift to the third floor. This is Google’s own 360° view of the street.',
    plan: { x: 0, y: 0, heading: 0 },
    shots: [{ src: '', light: 'day', alt: 'Google Street View of Kilimani Mall from Tigoni Road', focus: 0.5, spots: [], embed: 'https://www.google.com/maps/embed?pb=!4v1763020000000!6m8!1m7!1sHDAdbBZb63OCq1t6lU57nA!2m2!1d-1.2911588!2d36.7880683!3f181.88!4f-3.31!5f0.7820865974627469' }],
  },
  {
    id: 'arrival', name: 'Arriving', blurb: 'Out of the lift and into the room: windows to the right, booths glowing at the far end.',
    plan: { x: 52, y: 128, heading: -25 },
    shots: [s('room-aisle', 'day', 'The length of the room from the entrance', 0.6, [
      { kind: 'seat', x: 50, y: 67, zone: 'centre' },
      { kind: 'go', x: 84, y: 52, to: 'windows', label: 'To the windows' },
      { kind: 'go', x: 7, y: 45, to: 'booths', label: 'To the booths' },
      { kind: 'go', x: 30, y: 58, to: 'street', label: 'Out to the street' },
    ])],
  },
  {
    id: 'windows', name: 'By the windows', zone: 'windows', blurb: zones[0].blurb,
    plan: { x: 175, y: 40, heading: 180 },
    shots: [
      s('room-day', 'day', 'Tables along the window wall in daylight', 0.58, [
        { kind: 'seat', x: 37, y: 62, zone: 'windows' },
        { kind: 'go', x: 54, y: 52, to: 'centre', label: 'Into the centre' },
      ]),
      s('room-tables', 'day', 'A row of window tables at midday', 0.5, [
        { kind: 'seat', x: 37, y: 56, zone: 'windows' },
        { kind: 'seat', x: 74, y: 45, zone: 'windows' },
        { kind: 'go', x: 88, y: 40, to: 'lattice', label: 'To the lattice corner' },
      ]),
      s('room-windows', 'evening', 'The window tables at dusk, lamps lit', 0.6, [
        { kind: 'seat', x: 57, y: 70, zone: 'windows' },
        { kind: 'seat', x: 18, y: 64, zone: 'windows' },
        { kind: 'go', x: 36, y: 52, to: 'centre', label: 'Into the centre' },
      ]),
    ],
  },
  {
    id: 'centre', name: 'The centre floor', zone: 'centre', blurb: zones[1].blurb,
    plan: { x: 160, y: 92, heading: 200 },
    shots: [
      s('room-light', 'day', 'Square tables in the centre of the room', 0.5, [
        { kind: 'seat', x: 53, y: 55, zone: 'centre' },
        { kind: 'seat', x: 45, y: 41, zone: 'centre' },
        { kind: 'go', x: 84, y: 34, to: 'windows', label: 'To the windows' },
      ]),
      s('room-evening', 'evening', 'The centre floor in the evening', 0.6, [
        { kind: 'seat', x: 33, y: 74, zone: 'centre' },
        { kind: 'seat', x: 52, y: 56, zone: 'windows' },
        { kind: 'go', x: 50, y: 38, to: 'fins', label: 'To the timber fins' },
      ]),
    ],
  },
  {
    id: 'fins', name: 'Behind the timber fins', zone: 'fins', blurb: zones[2].blurb,
    plan: { x: 108, y: 78, heading: 160 },
    shots: [s('room-fins', 'day', 'Guests at tables behind tall timber fins', 0.55, [
      { kind: 'seat', x: 15, y: 55, zone: 'fins' },
      { kind: 'seat', x: 66, y: 52, zone: 'fins' },
      { kind: 'go', x: 92, y: 42, to: 'centre', label: 'Back to the centre' },
    ])],
  },
  {
    id: 'booths', name: 'The brass booths', zone: 'booths', blurb: zones[3].blurb,
    plan: { x: 262, y: 100, heading: 0 },
    shots: [
      s('booth-day', 'day', 'Two round booths with brass chain curtains', 0.45, [
        { kind: 'seat', x: 22, y: 38, zone: 'booths' },
        { kind: 'seat', x: 55, y: 36, zone: 'booths' },
        { kind: 'go', x: 92, y: 46, to: 'centre', label: 'Back to the floor' },
      ]),
      s('booth-round', 'day', 'Inside a round booth', 0.55, [
        { kind: 'seat', x: 55, y: 60, zone: 'booths' },
      ]),
      s('booths-chain', 'evening', 'Booths glowing behind their chain curtains', 0.5, [
        { kind: 'seat', x: 55, y: 57, zone: 'booths' },
        { kind: 'seat', x: 16, y: 46, zone: 'booths' },
      ]),
    ],
  },
  {
    id: 'lattice', name: 'The lattice corner', zone: 'lattice', blurb: zones[4].blurb,
    plan: { x: 38, y: 92, heading: 90 },
    shots: [s('wall-lattice', 'day', 'Tables beside the carved lattice wall', 0.55, [
      { kind: 'seat', x: 26, y: 52, zone: 'lattice' },
      { kind: 'go', x: 50, y: 30, to: 'arrival', label: 'Back to the entrance' },
    ])],
  },
];

// A stand-in 360° photo to test the panorama viewer until The Village has its own.
// Remove this scene (and public/img/pano-sample.webp) when the real ones arrive.
scenes.push({
  id: 'sample360', name: '360° test view', blurb: 'A sample 360° photo of another restaurant, here only to test how a full panorama works in the tour. Drag in any direction.',
  sample: 'Sample 360° photo: “Bush Restaurant” by Greg Zaal, Poly Haven (CC0). Not The Village.',
  plan: { x: 300, y: 140, heading: 0 },
  shots: [{
    src: '/img/pano-sample.webp', light: 'day', alt: 'A 360° view of a sample restaurant, used for testing', focus: 0.5, pano: true, spots: [
      { kind: 'note', x: 38, y: 57, label: 'A table', text: 'In The Village’s own 360° photos, a brass ring here opens that table to reserve.' },
      { kind: 'note', x: 69, y: 54, label: 'A long table', text: 'Rings can be placed anywhere on the photo, for tables, booths or a view.' },
      { kind: 'go', x: 73, y: 49, to: 'arrival', label: 'Back to The Village' },
    ],
  }],
});

export const sceneById = (id: string) => scenes.find((sc) => sc.id === id) ?? scenes[0];
