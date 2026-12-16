import Image from 'next/image';
import responsiveImageLoader from '@/lib/brand-image-loader';

/** Shared shop-board wordmark; no location subtitle or extra emblem. */
export default function BrandLogo({ className = '', eager = false }: { className?: string; eager?: boolean }) {
  return <span className={`brand-lockup ${className}`}><Image loader={responsiveImageLoader} src="/images/cafe-serenity-shop-logo.png" alt="Café serenity" width={2172} height={724} sizes={eager ? '(max-width: 639px) 170px, 190px' : '(max-width: 639px) 210px, 220px'} loading={eager ? 'eager' : 'lazy'} className="brand-logo-image" /></span>;
}
