import { site } from './site';

// Google rating and reviews, from the official Places API, refreshed once a day.
// Set GOOGLE_PLACES_KEY and GOOGLE_PLACE_ID (in Vercel's environment settings, never in
// the code) to turn it on. Without them the site shows the rating checked by hand.
// Google's terms: show reviews as given, with the author's name and a link back to Google.

export type GReview = { author: string; authorUrl?: string; photo?: string; rating: number; text: string; when: string; url?: string };
export type Ratings = { rating: number; count?: number; url: string; reviews: GReview[]; live: boolean };

const fallback: Ratings = { rating: Number(site.rating), url: site.maps, reviews: [], live: false };

type Api = {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: { rating: number; relativePublishTimeDescription?: string; text?: { text: string }; originalText?: { text: string }; googleMapsUri?: string; authorAttribution?: { displayName: string; uri?: string; photoUri?: string } }[];
};

export async function getRatings(): Promise<Ratings> {
  const key = process.env.GOOGLE_PLACES_KEY, id = process.env.GOOGLE_PLACE_ID;
  if (!key || !id) return fallback;
  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}`, {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri,reviews' },
      next: { revalidate: 86400 },
    });
    if (!res.ok) return fallback;
    const d = (await res.json()) as Api;
    return {
      rating: d.rating ?? fallback.rating,
      count: d.userRatingCount,
      url: d.googleMapsUri ?? site.maps,
      live: true,
      reviews: (d.reviews ?? [])
        .filter((r) => (r.text?.text ?? r.originalText?.text)?.trim())
        .map((r) => ({
          author: r.authorAttribution?.displayName ?? 'A Google user',
          authorUrl: r.authorAttribution?.uri,
          photo: r.authorAttribution?.photoUri,
          rating: r.rating,
          text: (r.text?.text ?? r.originalText?.text ?? '').trim(),
          when: r.relativePublishTimeDescription ?? '',
          url: r.googleMapsUri,
        })),
    };
  } catch {
    return fallback;
  }
}
