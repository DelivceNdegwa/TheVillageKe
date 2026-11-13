import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${site.url}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${site.url}/menu`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${site.url}/reserve`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${site.url}/review`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];
}
