'use client';

import type { ImageLoaderProps } from 'next/image';
import logo from './logo-image.json';

// Keep the food manifest and preview data out of About, Contact, Guide and FAQ.
export default function brandImageLoader({ width }: ImageLoaderProps) {
  const size = logo.widths.find(size => size >= width) ?? logo.width;
  return `${logo.directory}/${size}.webp`;
}
