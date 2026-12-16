'use client';

import { useEffect, useRef, useState } from 'react';
import Image, { type ImageProps } from 'next/image';
import responsiveImageLoader, { imagePlaceholder } from '@/lib/responsive-image-loader';

// One observer for the entire page. Native lazy loading remains the no-JS fallback.
let observer: IntersectionObserver | undefined;
const waiting = new WeakMap<Element, () => void>();
const emptyImage = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/%3E';

export default function AheadImage(props: ImageProps) {
  const image = useRef<HTMLImageElement>(null);
  const [near, setNear] = useState(false);
  const immediate = props.loading === 'eager' || props.preload;

  useEffect(() => {
    const target = image.current;
    if (!target || immediate || !('IntersectionObserver' in window)) return;
    observer ??= new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        waiting.get(entry.target)?.();
        waiting.delete(entry.target);
        observer?.unobserve(entry.target);
      }
    }, { rootMargin: '2000px 0px' });
    waiting.set(target, () => setNear(true));
    observer.observe(target);
    return () => { waiting.delete(target); observer?.unobserve(target); };
  }, [immediate]);

  const ready = immediate || near;
  return <>
    <Image {...props} alt={props.alt} placeholder={ready ? 'blur' : 'empty'} blurDataURL={ready ? imagePlaceholder(String(props.src)) : undefined} data-ahead-pending={ready ? undefined : true} src={ready ? props.src : emptyImage} loader={ready ? responsiveImageLoader : undefined} ref={image} loading={ready ? 'eager' : 'lazy'} />
    {!immediate && <noscript><style>{'[data-ahead-pending]{display:none!important}'}</style><Image {...props} alt={props.alt} loader={responsiveImageLoader} loading="lazy" /></noscript>}
  </>;
}
