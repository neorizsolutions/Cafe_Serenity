'use client';

import { useEffect, useRef, useState } from 'react';

// Share one observer per distance so homepage content does not race the hero.
const observers = new Map<number, IntersectionObserver>();
const waiting = new WeakMap<Element, () => void>();

export default function useAheadImage(immediate: boolean, distance = 2000) {
  const image = useRef<HTMLImageElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const target = image.current;
    if (!target || immediate) return;
    if (!('IntersectionObserver' in window)) {
      const frame = requestAnimationFrame(() => setNear(true));
      return () => cancelAnimationFrame(frame);
    }
    const observer: IntersectionObserver = observers.get(distance) ?? new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        waiting.get(entry.target)?.();
        waiting.delete(entry.target);
        observer?.unobserve(entry.target);
      }
    }, { rootMargin: distance + 'px 0px' });
    observers.set(distance, observer);
    waiting.set(target, () => setNear(true));
    observer.observe(target);
    return () => { waiting.delete(target); observer?.unobserve(target); };
  }, [immediate, distance]);

  return { image, ready: immediate || near };
}
