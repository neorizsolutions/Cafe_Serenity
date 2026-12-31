'use client';

import { useEffect } from 'react';
import { DIRECTIONS, REVIEWS } from '@/constants';

type EventName = 'menu_visit' | 'call' | 'email' | 'directions' | 'whatsapp' | 'google_reviews' | 'menu_no_results';
type AnalyticsWindow = Window & { dataLayer?: { push: (data: Record<string, string>) => void } };

// An optional analytics consumer can subscribe without receiving query text or phone numbers.
export function recordVisitEvent(event: EventName) {
  const win = window as AnalyticsWindow;
  // Only emit known public routes. An unknown URL can contain personal text.
  if (/^\/(?:about|cafe-menu|contact|blog|testimonials|faq)?$/.test(location.pathname)) {
    win.dataLayer?.push({ event, page_path: location.pathname });
  }
}

export default function VisitEvents() {
  useEffect(() => {
    function handleLink(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (!link) return;
      if (link.href === DIRECTIONS) recordVisitEvent('directions');
      else if (link.href === REVIEWS || link.hasAttribute('data-review-source')) recordVisitEvent('google_reviews');
      else if (link.protocol === 'tel:') recordVisitEvent('call');
      else if (link.protocol === 'mailto:') recordVisitEvent('email');
      else if (link.hostname === 'wa.me') recordVisitEvent('whatsapp');
      else if (link.pathname === '/cafe-menu' && location.pathname !== link.pathname) recordVisitEvent('menu_visit');
    }
    document.addEventListener('click', handleLink, true);
    return () => document.removeEventListener('click', handleLink, true);
  }, []);
  return null;
}
