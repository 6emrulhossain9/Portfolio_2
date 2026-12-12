import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.APP_URL || 'https://6emrulhossain9.vercel.app';
  return [
    {
      url: base,
      lastModified: new Date('2026-12-12'),
      changeFrequency: 'monthly',
      priority: 1,
    },
  ];
}
