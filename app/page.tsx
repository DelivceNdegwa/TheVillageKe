import { Booths } from '@/components/Booths';
import { DayRail, type Moment } from '@/components/DayRail';
import { Emblem } from '@/components/Emblem';
import { HeroFilm } from '@/components/HeroFilm';
import { Arrow, Phone, Pin } from '@/components/Icons';
import { Reveal } from '@/components/Reveal';
import { SeenGallery } from '@/components/SeenGallery';
import { StoryRoom } from '@/components/StoryRoom';
import { StoryScene } from '@/components/StoryScene';
import { SignatureSection, type SigDish } from '@/components/SignatureSection';
import { getRatings } from '@/lib/reviews';
import { waLink } from '@/lib/whatsapp';
import { Go } from '@/components/Veil';
import { menu } from '@/lib/menu';
import { site } from '@/lib/site';

// Plates for the gathering table, looked up from the menu so names and prices always match it
const find = (name: string) => {
  for (const c of menu) for (const s of c.sections) for (const d of s.dishes) if (d.name === name) return { d, when: c.label };
  throw new Error(`Not on the menu: ${name}`);
};
const dish = (name: string, photo: string, script: string): SigDish => {
  const { d, when } = find(name);
  return { name: d.name, price: d.price, note: d.note, when, photo, script };
};
const signature: SigDish[] = [
  dish('Baris & Hilib', 'baris-hilib', 'from the Somali kitchen'),
  dish('Classic French Toast', 'french-toast', 'for slow mornings'),
  dish('Classic Pancakes', 'pancakes', 'brunch, properly'),
  dish('Steak & Eggs Breakfast', 'eggs-brioche', 'all day breakfast'),
  dish('Chicken BBQ Pizza', 'pizza', 'to share, or not'),
  dish('Chicken Alfredo', 'pasta', 'a classic, done well'),
  dish('Classic Cheese Burger', 'burger', 'with fries and a soft drink'),
];

const pick = (name: string) => { const { d } = find(name); return { name: d.name, price: d.price }; };
const moments: Moment[] = [
  { id: 'morning', hour: 7, pick: pick('Pistachio Croissant'), time: 'From 7am', title: 'Coffee, and a pastry on us', text: 'Every coffee comes with a complimentary pastry until 11am. Butter, chocolate, almond or pistachio croissants, with a flat white or a Somali chai.', photo: 'pastries', alt: 'Croissants and a latte with leaf art', tone: '#efe8da' },
  { id: 'brunch', hour: 10.5, pick: pick('Tiramisu Pancake'), time: 'Late morning', title: 'Brunch for the whole table', text: 'Tiramisu pancakes, pistachio kunafa French toast, shakshuka and steak and eggs. All day breakfast means nobody is ever too late.', photo: 'brunch-spread', alt: 'A brunch spread of pancakes, eggs, croissant sandwiches and salads', tone: '#e3d3b1' },
  { id: 'lunch', hour: 13, pick: pick('Baris & Hilib'), time: 'Midday', title: 'Long lunches and Friday rice', text: 'Business lunches by the windows, burgers that come with fries and a soft drink, and on Fridays a free fresh juice with Baris & Hilib or Biryani.', photo: 'flatlay-mains', alt: 'Grilled chicken, pasta and salad seen from above', tone: '#c9a46a' },
  { id: 'evening', hour: 19, pick: pick('Greek Style Lamb Chops'), time: 'Evening', title: 'Dinner above Kilimani', text: 'Rib eye and sirloin, lamb chops, sea bass and Moroccan fish tagine, with the city lights coming on outside the long windows.', photo: 'room-windows', alt: 'The dining room at dusk with warm lights along the windows', tone: '#3a4630' },
  { id: 'late', hour: 22.5, pick: pick('Karak Chai'), time: 'Late', title: 'One more round of chai', text: 'Karak chai, Lotus lattes and Dubai Craze shakes, a slice of Om Ali cake, and the booths that keep the conversation going.', photo: 'booths-chain', alt: 'Brass chain curtains glowing around the round booths', tone: '#232b1d' },
];


export default async function Home() {
  const ratings = await getRatings();
  return (
    <>
      <Reveal />
      <HeroFilm />

      <DayRail moments={moments} />

      <section id="about" className="story card" data-card data-size="l" data-room="room-aisle" data-place="The dining room" aria-labelledby="story-title">
        <div className="story-grid">
          <div className="story-copy">
            <h2 id="story-title" data-rise>Where good taste meets good <em>energy</em>.</h2>
            <p className="story-lead story-lead-m" data-words>In every <em>village</em>, there is a place where people come <em>together</em>, where laughter is shared, conversations flow, and meals bring everyone <em>closer</em>.</p>
            <p data-rise>The Village was created to capture that spirit of community and belonging. Inspired by Somali heritage and the timeless beauty of gathering around a table, we have designed a space where tradition meets contemporary dining.</p>
            <dl className="story-facts" data-rise>
              <div><dt>Opened</dt><dd>May 2026</dd></div>
              <div><dt>Interiors</dt><dd>{site.designedBy}</dd></div>
              <div><dt>Where</dt><dd>Kilimani Mall rooftop</dd></div>
            </dl>
          </div>
          <div className="story-photos">
            <StoryRoom />
            <figure className="story-photo sp-2" data-drift="-0.4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/room-fins.webp" alt="Guests at tables between the timber fins" loading="lazy" />
            </figure>
            <figure className="story-photo sp-3" data-drift="0.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/wall-lattice.webp" alt="A plastered column carved with the knot pattern, beside white lattice lanterns" loading="lazy" />
            </figure>
          </div>
        </div>
      </section>

      <SignatureSection dishes={signature} />

      <StoryScene />

      <SeenGallery ratings={ratings} />


      <Booths />

      <section className="kitchen card-m" data-card data-size="m" data-room="room-fins" data-place="The Somali kitchen" aria-labelledby="kitchen-title">
        <div className="wrap kitchen-grid">
          <figure className="kitchen-photo" data-rise>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/baris-hilib.webp" alt="Baris & Hilib: goat on spiced rice with three sauces" loading="lazy" />
          </figure>
          <div className="kitchen-copy">
            <Emblem className="kitchen-knot" />
            <h2 id="kitchen-title" data-rise>The Somali <em>kitchen</em></h2>
            <p data-rise="0.1">The heart of the menu. Goat on fragrant rice, suqaar for breakfast with malawax, chapati or canjeero, biryani, and Somali chai to finish.</p>
            <ul className="kitchen-list">
              {['Baris & Hilib', 'Baris & Roasted Chicken', 'Baris & Suqaar', 'Biryani', 'Beef Suqaar', 'Liver Suqaar'].map((n) => {
                const { d } = find(n);
                return (
                  <li key={n} data-rise>
                    <span>{d.name}</span>
                    <i aria-hidden="true" />
                    <b>KES {typeof d.price === 'number' ? d.price.toLocaleString('en-KE') : d.price}</b>
                  </li>
                );
              })}
            </ul>
            <p className="kitchen-friday" data-rise><strong>Friday special.</strong> Order Baris & Hilib or Biryani and get a fresh juice of your choice, free.</p>
          </div>
        </div>
      </section>

      <section className="res-band" aria-labelledby="res-band-title">
        <div className="wrap res-band-in">
          <div>
            <p className="res-band-k">Your table is waiting</p>
            <h2 id="res-band-title" data-rise>Make a <em>reservation</em></h2>
            <p data-rise="0.1">Choose your day, your time and where you would like to sit: by the windows, in a brass booth or the private room. It takes a minute, and we confirm on WhatsApp.</p>
          </div>
          <div className="res-band-do" data-rise="0.15">
            <Go className="btn btn-brass" href="/reserve">Make a reservation</Go>
            <a className="btn btn-line" href={`tel:${site.tel}`}>Call {site.phone}</a>
          </div>
        </div>
      </section>


      <section id="visit" className="visit" data-room="room-day" data-place="Third floor, Kilimani Mall" aria-labelledby="visit-title">
        <div className="wrap visit-grid">
          <div>
            <h2 id="visit-title" data-rise>Contact <em>us</em></h2>
            <p className="visit-lead" data-rise="0.1">Call or message us, or come up to the rooftop: third floor, Kilimani Mall. {site.hours}.</p>
          </div>
          <ul className="visit-list">
            <li data-rise><Pin /><div><b>Kilimani Mall, 3rd floor (F31)</b><span>Tigoni Road, Kilimani, Nairobi</span><a href={site.maps} target="_blank" rel="noopener noreferrer">Directions <Arrow size={16} /></a></div></li>
            <li data-rise="0.1"><Phone /><div><b>Call or WhatsApp</b><span>{site.phone}, for bookings, celebrations and orders</span><a href={`tel:${site.tel}`}>Call {site.phone} <Arrow size={16} /></a><a href={waLink('Hello The Village, ')} target="_blank" rel="noopener noreferrer">WhatsApp us <Arrow size={16} /></a></div></li>
            <li data-rise="0.15"><Emblem className="visit-knot" /><div><b>Make a reservation</b><span>Walk the room, choose your table, send it on WhatsApp</span><Go href="/reserve">Reserve <Arrow size={16} /></Go></div></li>
            <li data-rise="0.2"><Emblem className="visit-knot" /><div><b>Browse before you come</b><span>Breakfast, Somali kitchen, mains and coffee</span><Go href="/menu">Open the menu <Arrow size={16} /></Go></div></li>
          </ul>
        </div>
      </section>
    </>
  );
}
