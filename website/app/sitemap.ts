import type { MetadataRoute } from 'next';
import { BRAND } from '@/lib/constants';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ['', '/features', '/demo', '/about', '/faq', '/download'];
  return routes.map((route) => ({
    url: `${BRAND.domain}${route || '/'}`,
    lastModified: new Date('2026-12-05'),
    changeFrequency: route === '/demo' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : route === '/demo' || route === '/download' ? 0.9 : 0.8,
  }));
}
