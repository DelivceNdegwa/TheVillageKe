import type { Metadata } from 'next';
import { ReviewFlow } from '@/components/reserve/ReviewFlow';
import '../reserve.css';

export const metadata: Metadata = {
  title: 'Leave a review',
  description: 'Tell The Village how your visit went: the food, the service and the room. Send it to the team on WhatsApp and share it on Google.',
  alternates: { canonical: '/review' },
};

export default function ReviewPage() {
  return (
    <>
      <section className="rv-hero rv-hero-short" aria-labelledby="rw-title">
        <div className="wrap">
          <p className="rv-k">After your visit</p>
          <h1 id="rw-title">How was <em>your</em> time with us?</h1>
          <p>Three taps and a few words. It goes straight to the team, and to Google if you like.</p>
        </div>
      </section>
      <section className="rv-book" aria-label="Your review">
        <div className="wrap"><ReviewFlow /></div>
      </section>
    </>
  );
}
