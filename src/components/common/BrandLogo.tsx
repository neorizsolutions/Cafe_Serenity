'use client';

import Image from 'next/image';
import responsiveImageLoader from '@/lib/brand-image-loader';
import useAheadImage from '@/lib/use-ahead-image';
import logo from '@/lib/logo-image.json';

/** Shared shop-board wordmark; no location subtitle or extra emblem. */
export default function BrandLogo({ className = '', eager = false }: { className?: string; eager?: boolean }) {
  const { image, ready } = useAheadImage(eager);
  return <span className={`brand-lockup ${className}`}><Image ref={image} loader={responsiveImageLoader} src="/images/cafe-serenity-shop-logo.png" alt="Café serenity" width={2172} height={724} sizes={eager ? '(max-width: 639px) 170px, 190px' : '(max-width: 639px) 210px, 220px'} loading={ready ? 'eager' : 'lazy'} placeholder={eager ? 'empty' : 'blur'} blurDataURL={logo.blurDataURL} className="brand-logo-image" />{!eager && <noscript><style>{'.brand-logo-image{background-image:none!important}'}</style></noscript>}</span>;
}
