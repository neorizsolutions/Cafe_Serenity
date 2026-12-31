import { MetadataRoute } from 'next';
import { SEO_DEFAULTS } from '../constants';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SEO_DEFAULTS.baseUrl;
  
  // Actual routes in the workspace src/app directory
  const actualRoutes = [
    '',
    '/about',
    '/cafe-menu',
    '/contact',
    '/blog',
    '/testimonials',
    '/faq',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));
  
  return actualRoutes;
}
