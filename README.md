# The Village

**Live site:** _add the Vercel link here after the first deploy_ (for example `https://thevillage-ke.vercel.app`)

Website for **The Village**, the rooftop restaurant on the third floor of Kilimani Mall, Tigoni Road, Nairobi.
Breakfast, brunch, dinner and everything in between.

Built with Next.js 16, three.js (React Three Fiber), GSAP and Lenis.

![Welcome to The Village](docs/screenshots/01-welcome.jpg)

## Tour of the site

| | |
|---|---|
| ![Story](docs/screenshots/02-story.jpg) | ![Explore the room](docs/screenshots/03-explore-the-room.jpg) |
| **Story.** The doors open and "In every village…" writes itself in while the room behind changes, then scrolls itself to the story card. | **Explore the room.** Points of light on the real dining-room photo open short notes. |
| ![Signature plates](docs/screenshots/04-signature-plates.jpg) | ![A day here](docs/screenshots/05-a-day-here.jpg) |
| **Signature plates.** Real dish photos with a three.js transition, price, description and Call to order. | **A day here.** Scroll through the day: sun and moon, live clock, hour marks, a dish on the table at each hour. |
| ![The booths](docs/screenshots/06-the-booths.jpg) | ![Seen at The Village](docs/screenshots/07-seen-at-the-village.jpg) |
| **The booths.** Brass chain curtains (three.js) open as you arrive and close if you scroll back. | **Seen at The Village.** A curved, draggable wall of real Instagram posts. |
| ![Visit and footer](docs/screenshots/08-visit-and-footer.jpg) | ![Menu](docs/screenshots/09-menu.jpg) |
| **Visit.** Address, hours, directions and booking. | **Menu.** The full menu with search, course tabs, dish photos and Call to order. |

### On phones

| | | |
|---|---|---|
| ![Phone welcome](docs/screenshots/10-phone-welcome.jpg) | ![Phone day](docs/screenshots/11-phone-day.jpg) | ![Phone gallery](docs/screenshots/12-phone-seen.jpg) |

## Running it locally

You need **Node.js 20 or newer** and npm.

```bash
git clone git@github.com:DelivceNdegwa/TheVillageKe.git
cd TheVillageKe
npm install
npm run dev
```

Open http://localhost:3000.

Other commands:

```bash
npm run build      # production build
npm start          # serve the production build on http://localhost:3000
npm run typecheck  # TypeScript check
```

No environment variables are needed yet.

## Deploying to Vercel

1. In Vercel, choose **Add New → Project** and import `DelivceNdegwa/TheVillageKe`.
2. Leave the defaults (Framework: Next.js, Build command `next build`, Output: automatic).
3. Deploy. Every push to `main` redeploys automatically.
4. In the project, open **Analytics** and **Speed Insights** and click **Enable** (the code is already in the site).
5. Put the live URL at the top of this README and in `lib/site.ts` (`url`), and add the custom domain (thevillage.ke) under **Settings → Domains** when ready.

## Where the content lives

| What | File |
|---|---|
| Menu and prices | `lib/menu.ts` |
| Phone, hours, address, Instagram link | `lib/site.ts` |
| Instagram posts on the gallery wall | `lib/instagram.ts` |
| Photos | `public/img/` |
| Logo / knot emblem | `lib/emblem.ts`, `public/brand/emblem.svg` |

## Hero videos

Add three short clips and the hero switches from photos to film automatically (needs `ffmpeg`):

```bash
scripts/prepare-hero.sh <clip> <start-seconds> <1|2|3>   # 1 dining room, 2 food, 3 guests
```

## Next phases

1. **Dynamic content:** menus, prices, dishes, hours and photos edited from a dashboard.
2. **Menu QR code** generated automatically and always pointing at the live menu.
3. **Full SEO,** with Instagram and other social handles managed in one place, so a change of handle applies everywhere on the site.
