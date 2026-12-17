'use client';

import { useEffect, useRef, useState } from 'react';

// Share one advance observer across food artwork and the footer wordmark.
let observer: IntersectionObserver | undefined;
const waiting = new WeakMap<Element, () => void>();

export default function useAheadImage(immediate: boolean) {
  const image = useRef<HTMLImageElement>(null);
  const [near, setNear] = useState(false);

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

  return { image, ready: immediate || near };
}
