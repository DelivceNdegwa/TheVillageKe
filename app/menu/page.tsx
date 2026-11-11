import type { Metadata } from 'next';
import { MenuBrowser } from '@/components/MenuBrowser';
import { Reveal } from '@/components/Reveal';
import { menu } from '@/lib/menu';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Menu',
  description: 'All day breakfast, pancakes, the Somali kitchen, pasta, pizza, steaks, coffee and shakes at The Village, Kilimani Mall rooftop. Prices in Kenya shillings.',
  alternates: { canonical: '/menu' },
};

export default function MenuPage() {
  return (
    <>
      <Reveal />
      <section className="menu-hero" aria-labelledby="menu-title">
        <div className="wrap">
          <h1 id="menu-title" data-rise>The <em>menu</em></h1>
          <p data-rise="0.1">Here, food is more than a meal. Prices are in Kenya shillings. Ask our team about allergens, or call {site.phone}.</p>
        </div>
      </section>
      <MenuBrowser courses={menu} />
    </>
  );
}
