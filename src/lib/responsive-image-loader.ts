'use client';

import type { ImageLoaderProps } from 'next/image';
import manifest from './responsive-image-delivery.json';

export function imagePlaceholder(src: string) {
  return manifest[src.split('?')[0] as keyof typeof manifest].blurDataURL;
}

export default function responsiveImageLoader({ src, width }: ImageLoaderProps) {
  const asset = manifest[src.split('?')[0] as keyof typeof manifest];
  if (!asset) throw new Error(`Generate responsive variants for ${src} before using this loader.`);
  const size = asset.widths.find(size => size >= width) ?? asset.widths[asset.widths.length - 1];
  return `${asset.directory}/${size}.webp`;
}
