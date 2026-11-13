import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata, Viewport } from 'next';
import { Allura, Cinzel, Cormorant_Garamond, Poppins } from 'next/font/google';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Intro } from '@/components/Intro';
import { SmoothScroll } from '@/components/SmoothScroll';
import { Stage } from '@/components/Stage';
import { Veil } from '@/components/Veil';
import { site } from '@/lib/site';
import './globals.css';

// The type of The Village's own posters: classical serif capitals (Cormorant Garamond),
// a flowing script for the flourish words (Allura), a clean geometric sans for small
// print (Poppins, as on their printed menu), and Roman capitals for the wordmark (Cinzel)
const display = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], variable: '--font-display' });
const script = Allura({ subsets: ['latin'], weight: '400', variable: '--font-script' });
const body = Poppins({ subsets: ['latin'], weight: ['300', '400', '500', '600'], variable: '--font-body' });
const mark = Cinzel({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mark' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'The Village | Rooftop restaurant in Kilimani, Nairobi', template: '%s | The Village' },
  description: 'Breakfast, brunch, dinner and everything in between, on the rooftop of Kilimani Mall. Somali heritage meets contemporary dining.',
  openGraph: { type: 'website', siteName: site.name, locale: 'en_KE', images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'The Village dining room at dusk, Kilimani Mall rooftop' }] },
  twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = { themeColor: '#3a4630' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const restaurant = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: site.name,
    url: site.url,
    telephone: site.tel,
    servesCuisine: ['Somali', 'Breakfast', 'Mediterranean', 'International'],
    priceRange: 'KES 1,000–2,000',
    image: `${site.url}/og.jpg`,
    address: { '@type': 'PostalAddress', streetAddress: 'Kilimani Mall (F31), Tigoni Road, 3rd floor', addressLocality: 'Nairobi', addressRegion: 'Nairobi', addressCountry: 'KE' },
    geo: { '@type': 'GeoCoordinates', latitude: -1.2915602, longitude: 36.7881199 },
    hasMap: site.maps,
    hasMenu: `${site.url}/menu`,
    acceptsReservations: `${site.url}/reserve`,
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '06:30', closes: '23:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Friday', 'Saturday'], opens: '07:30', closes: '00:30' },
    ],
    sameAs: [site.instagram],
  };
  return (
    <html lang="en-KE" className={`${display.variable} ${script.variable} ${body.variable} ${mark.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Intro />
        <Stage />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Veil />
        <SmoothScroll />
        <Analytics />
        <SpeedInsights />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurant) }} />
      </body>
    </html>
  );
}
