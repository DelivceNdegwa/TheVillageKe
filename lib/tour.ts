// The virtual tour and the places you can ask to sit, as plain data.
// Everything here is a list of real photos with points marked on them (x and y as a
// percentage of the photo), so the dashboard planned for later can let the team upload
// their own photos or videos and place the points, with no change to the viewer.
// Area names and the plan are a guide drawn from the photos, not the house's table numbers.

export type Light = 'day' | 'evening';

export type Photo = { src: string; light: Light; alt: string };

export type Zone = {
  id: string;
  name: string;
  short: string; // how it reads in a WhatsApp message
  blurb: string;
  words: string[]; // what a guest might type for it
  photos: Photo[];
};

export type Spot =
  | { kind: 'seat'; x: number; y: number; zone: string }
  | { kind: 'go'; x: number; y: number; to: string; label: string };

export type Shot = { src: string; light: Light; alt: string; focus: number; spots: Spot[] };

export type Scene = {
  id: string;
  name: string;
  zone?: string;
  blurb: string;
  plan: { x: number; y: number; heading: number };
  shots: Shot[];
};

const p = (src: string, light: Light, alt: string): Photo => ({ src: `/img/${src}.webp`, light, alt });

export const zones: Zone[] = [
  {
    id: 'windows', name: 'By the windows', short: 'by the windows',
    blurb: 'Along the glass wall, in daylight through breakfast and lunch, and beside the lights of Kilimani after dark.',
    words: ['window', 'windows', 'view', 'glass', 'light', 'city', 'outside', 'sunset'],
    photos: [p('room-day', 'day', 'Tables along the window wall in daylight'), p('room-tables', 'day', 'A row of window tables at midday'), p('room-windows', 'evening', 'The window tables at dusk, lamps lit')],
  },
  {
    id: 'centre', name: 'The centre floor', short: 'on the centre floor',
    blurb: 'In the middle of the room under the long lines of light, close to the buzz. Easy to put tables together for a group.',
    words: ['centre', 'center', 'middle', 'group', 'big table', 'together', 'floor', 'lively'],
    photos: [p('room-light', 'day', 'Square tables in the centre of the room'), p('room-evening', 'evening', 'The centre floor in the evening, warm light along the ceiling')],
  },
  {
    id: 'fins', name: 'Behind the timber fins', short: 'behind the timber fins',
    blurb: 'Tables screened by tall walnut fins. More private, and still part of the room.',
    words: ['fins', 'timber', 'wood', 'screen', 'semi private', 'quiet', 'business', 'meeting'],
    photos: [p('room-fins', 'day', 'Guests at tables behind tall timber fins')],
  },
  {
    id: 'booths', name: 'A brass booth', short: 'in one of the brass booths',
    blurb: 'Round booths wrapped in brass chain curtains: the most private seats in the house, for dates, celebrations and long dinners.',
    words: ['booth', 'booths', 'private', 'curtain', 'brass', 'date', 'romantic', 'celebration', 'birthday', 'anniversary', 'round'],
    photos: [p('booth-day', 'day', 'Two round booths with brass chain curtains'), p('booth-round', 'day', 'Inside a round booth, a table under pendant lights'), p('booths-chain', 'evening', 'Booths glowing behind their chain curtains')],
  },
  {
    id: 'lattice', name: 'The lattice corner', short: 'in the lattice corner',
    blurb: 'A calmer corner by the carved lattice wall and the white sculpted lanterns.',
    words: ['lattice', 'corner', 'calm', 'quiet', 'quieter', 'wall', 'lantern'],
    photos: [p('wall-lattice', 'day', 'Tables beside the carved lattice wall')],
  },
];

export const anywhere: Zone = {
  id: 'any', name: 'Wherever is best', short: 'wherever you think is best',
  blurb: 'Leave it to the host to give you the best table free at your time.',
  words: ['any', 'anywhere', 'no preference', 'best', 'surprise', 'host'],
  photos: [p('room-aisle', 'day', 'The length of the room from the entrance')],
};

export const zoneById = (id?: string) => zones.find((z) => z.id === id) ?? (id === 'any' ? anywhere : undefined);

// photos of a place in the light of the time you are coming; if there is none yet, the other light
export const photosFor = (z: Zone, light: Light) => {
  const match = z.photos.filter((ph) => ph.light === light);
  return { photos: match.length ? match : z.photos, exact: match.length > 0 };
};

const s = (src: string, light: Light, alt: string, focus: number, spots: Spot[]): Shot => ({ src: `/img/${src}.webp`, light, alt, focus, spots });

export const scenes: Scene[] = [
  {
    id: 'arrival', name: 'Arriving', blurb: 'Out of the lift and into the room: windows to the right, booths glowing at the far end.',
    plan: { x: 52, y: 128, heading: -25 },
    shots: [s('room-aisle', 'day', 'The length of the room from the entrance', 0.6, [
      { kind: 'seat', x: 50, y: 67, zone: 'centre' },
      { kind: 'go', x: 84, y: 52, to: 'windows', label: 'To the windows' },
      { kind: 'go', x: 7, y: 45, to: 'booths', label: 'To the booths' },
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

export const sceneById = (id: string) => scenes.find((sc) => sc.id === id) ?? scenes[0];
