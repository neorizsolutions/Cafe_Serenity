import type { ImageLoaderProps } from 'next/image';
import variants from './hero-images.json';

export default function heroImageLoader({ src, width }: ImageLoaderProps) {
  const sizes = variants[src as keyof typeof variants];
  return (sizes.find(size => size.width >= width) ?? sizes[sizes.length - 1]).url;
}
