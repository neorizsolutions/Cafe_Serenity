'use client';

import { useEffect, useState, type RefObject } from 'react';
import type { GuestReview } from '@/data/guest-reviews';

export function ReviewStars({ rating, className }: Pick<GuestReview, 'rating'> & { className: string }) {
  return (
    <span className={className} role="img" aria-label={rating + ' out of 5 stars'}>
      {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
    </span>
  );
}

export function useReviewVisibility(ref: RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, [ref]);
  return visible;
}
