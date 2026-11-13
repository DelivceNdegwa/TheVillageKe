import { site } from '@/lib/site';
import { waLink } from '@/lib/whatsapp';
import { Emblem } from './Emblem';
import { FootMark } from './FootMark';
import { Go } from './Veil';

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-grid">
        <div>
          <Emblem className="foot-knot" />
          <p className="foot-line">Here, food is more than a meal.<br />It is an experience meant to be shared.</p>
        </div>
        <div>
          <h2>Find us</h2>
          <p>{site.address}</p>
          <p><a href={site.maps} target="_blank" rel="noopener noreferrer">Open in Google Maps</a></p>
        </div>
        <div>
          <h2>Contact</h2>
          <p><a href={`tel:${site.tel}`}>Call {site.phone}</a></p>
          <p><a href={waLink()} target="_blank" rel="noopener noreferrer">WhatsApp us</a></p>
          <p>{site.hours}</p>
        </div>
        <div>
          <h2>Around</h2>
          <p><Go href="/reserve">Reserve a table</Go></p>
          <p><Go href="/menu">The menu</Go></p>
          <p><Go href="/review">Leave a review</Go></p>
          <p><a href={site.instagram} target="_blank" rel="noopener noreferrer">Instagram @thevillage.ke</a></p>
        </div>
      </div>
      <FootMark />
      <p className="wrap foot-note">&copy; {new Date().getFullYear()} The Village, Kilimani. Interiors by {site.designedBy}.</p>
    </footer>
  );
}
