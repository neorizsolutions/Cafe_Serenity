import { MetadataRoute } from 'next';
import { BUSINESS_NAME } from '../constants';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BUSINESS_NAME,
    short_name: 'Serenity',
    description: 'Kerala breakfast, chaaya, snacks and regional biriyani in Kakkanad, Kochi.',
    start_url: '/',
    display: 'standalone',
    background_color: '#151713',
    theme_color: '#20211E',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
