# The Village

Website for The Village, the rooftop restaurant on the third floor of Kilimani Mall, Tigoni Road, Nairobi.
Breakfast, brunch, dinner and everything in between.

Built with Next.js 16, three.js (React Three Fiber), GSAP and Lenis.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

Deploys to Vercel as a standard Next.js project; no environment variables are needed yet.

## What is on the page

- **Hero**: three film panels with "Welcome to The Village". Scrolling (or the "Our story" link) opens them like doors and the story writes itself in while the room behind changes, then stops at the story card. Any touch, click, scroll or key hands control back.
- **Story card**: their words, the facts, and a dining-room photo with points of light to explore.
- **Signature plates**: real dish photos with a three.js transition, description, price and Call to order.
- **A day at The Village**: a day you scroll through, with a sun and moon, a live clock, hour marks and a dish on the table at each hour (sideways on computers, top to bottom on phones).
- **The booths**: introduced by brass chain curtains (three.js) that open as you arrive.
- **Seen at The Village**: a curved, draggable wall of real Instagram posts, each linking to the post.
- **Menu page** (`/menu`): the full menu with search, course tabs, photos and Call to order.

## Content

- Menu and prices: `lib/menu.ts` (transcribed from their published menu)
- Contact, hours, address: `lib/site.ts`
- Instagram posts: `lib/instagram.ts`
- Photos: `public/img/` (from their Instagram)

## Hero videos

Add three short clips and the hero switches from photos to film automatically:

```bash
scripts/prepare-hero.sh <clip> <start-seconds> <1|2|3>   # 1 reception, 2 dining room, 3 booths
```

## Next phase

1. Dynamic content: menus, prices, dishes, hours and photos edited from a dashboard.
2. An automatic QR code for the menu.
3. Full SEO, with Instagram and other social handles managed in one place so any change applies across the site.
