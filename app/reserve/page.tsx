import type { Metadata } from 'next';
import { Arrow, Phone, Pin } from '@/components/Icons';
import { Emblem } from '@/components/Emblem';
import { OpenNow } from '@/components/reserve/OpenNow';
import { ReserveExperience, WaIcon } from '@/components/reserve/ReserveExperience';
import { Go } from '@/components/Veil';
import { site } from '@/lib/site';
import { waLink } from '@/lib/whatsapp';
import '../reserve.css';

export const metadata: Metadata = {
  title: 'Reserve a table',
  description: 'Walk the room, choose your table by the windows or in a brass booth, and send your reservation to The Village on WhatsApp. Kilimani Mall rooftop, Nairobi.',
  alternates: { canonical: '/reserve' },
};

export default function ReservePage() {
  return (
    <>
      <section className="rv-hero" aria-labelledby="rv-title">
        <div className="wrap rv-hero-grid">
          <div className="rv-hero-copy">
            <p className="rv-k">Kilimani Mall rooftop</p>
            <h1 id="rv-title">Your table, <em>morning</em> to night</h1>
            <p>Look around the room first, pick the place that feels right, and send us your reservation on WhatsApp in under a minute.</p>
            <div className="rv-hero-do">
              <a className="btn btn-brass" href="#book">Reserve now</a>
              <a className="btn btn-line" href="#tour">Take the tour</a>
            </div>
            <OpenNow />
          </div>
          <div className="rv-arch" aria-hidden="true">
            {/* the room as the day turns: daylight, then the lamps come on */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/room-day.webp" alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/room-windows.webp" alt="" />
          </div>
        </div>
      </section>

      <ReserveExperience />

      <section className="rv-know" aria-labelledby="know-title">
        <div className="wrap">
          <p className="rv-k">Good to know</p>
          <h2 id="know-title">Before you <em>come</em> up</h2>
          <div className="know">
            <article>
              <p className="know-n">01</p>
              <h3>Hours</h3>
              <p>{site.hours}.</p>
              <OpenNow />
            </article>
            <article>
              <p className="know-n">02</p>
              <h3>Finding us</h3>
              <p>{site.address}, opposite Yaya Centre and next to Naivas. Park at Naivas, come into the mall and take the lift to the third floor.</p>
              <a href={site.maps} target="_blank" rel="noopener noreferrer">Directions <Arrow size={14} /></a>
            </article>
            <article>
              <p className="know-n">03</p>
              <h3>Your reservation</h3>
              <p>It is confirmed once our team replies on WhatsApp. Running late or changing plans? Message the same chat.</p>
            </article>
            <article>
              <p className="know-n">04</p>
              <h3>The booths</h3>
              <p>The brass booths are the most asked for. Choose one in your request and tell us the occasion; we will confirm which is free.</p>
            </article>
            <article>
              <p className="know-n">05</p>
              <h3>What you eat</h3>
              <p>Note allergies or dietary needs in your request, and ask our team about allergens when you order.</p>
              <Go href="/menu">Browse the menu <Arrow size={14} /></Go>
            </article>
            <article>
              <p className="know-n">06</p>
              <h3>Price guide</h3>
              <p>{site.price}. Prices on the menu are in Kenya shillings.</p>
            </article>
            <article>
              <p className="know-n">07</p>
              <h3>Takeaway and delivery</h3>
              <p>Not staying? Order to take away or for delivery: call or WhatsApp {site.phone}.</p>
            </article>
            <article>
              <p className="know-n">08</p>
              <h3>What guests say</h3>
              <p>Rated {site.rating} on Google. Read the reviews, or tell us about your own visit.</p>
              <a href={site.maps} target="_blank" rel="noopener noreferrer">Google reviews <Arrow size={14} /></a>
            </article>
          </div>
        </div>
      </section>

      <section id="contact" className="rv-contact" aria-labelledby="contact-title">
        <div className="wrap rv-contact-grid">
          <div>
            <Emblem className="rv-contact-knot" />
            <h2 id="contact-title">Rather <em>talk</em> to us?</h2>
            <p>For bookings, celebrations, large groups or anything else, call or message the team.</p>
          </div>
          <ul className="rv-ways">
            <li><a href={`tel:${site.tel}`}><Phone /><span><small>Call</small>{site.phone}</span><Arrow size={18} /></a></li>
            <li><a href={waLink('Hello The Village, ')} target="_blank" rel="noopener noreferrer"><WaIcon /><span><small>WhatsApp</small>{site.phone}</span><Arrow size={18} /></a></li>
            <li><a href={site.maps} target="_blank" rel="noopener noreferrer"><Pin /><span><small>Find us</small>Kilimani Mall, 3rd floor</span><Arrow size={18} /></a></li>
            <li><Go href="/review"><Emblem /><span><small>Been here?</small>Leave a review</span><Arrow size={18} /></Go></li>
          </ul>
        </div>
      </section>
    </>
  );
}
