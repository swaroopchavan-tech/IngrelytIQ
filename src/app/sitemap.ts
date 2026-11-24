import type { MetadataRoute } from 'next';

const siteUrl = 'https://ingrelytiq.netlify.app';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl,
      changeFrequency: 'weekly',
      priority: 1,
    },
  ];
}
