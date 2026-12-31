'use client';

import { useRef, useState, type PointerEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ReviewStars } from '@/components/common/ReviewElements';
import { REVIEWS } from '@/constants';
import { guestReviews } from '@/data/guest-reviews';
import styles from './Testimonials.module.css';

function scrollToPosition(track: HTMLOListElement, left: number) {
  track.scrollTo({
    left,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}

function nextPosition(track: HTMLOListElement, start: number, direction: number) {
  const [first, second] = track.children;
  if (!second) return 0;
  const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
  if (!step) return start;
  // The final snap can be a partial step. Allow one pixel for scroll rounding.
  const next = direction > 0 ? Math.floor((start + 1) / step) + 1 : Math.ceil((start - 1) / step) - 1;
  const nearest = Math.round(track.scrollLeft / step);
  return step * (direction > 0 ? Math.max(next, nearest) : Math.min(next, nearest));
}

export default function ReviewCarousel() {
  const track = useRef<HTMLOListElement>(null);
  const drag = useRef<{ id: number; x: number; left: number } | null>(null);
  const [grid, setGrid] = useState(false);

  // Touch and trackpads use native scrolling. Capture only mouse drags outside links.
  function beginDrag(event: PointerEvent<HTMLOListElement>) {
    if (grid || event.pointerType !== 'mouse' || event.button !== 0 || (event.target as Element).closest('a')) return;
    const el = event.currentTarget;
    drag.current = { id: event.pointerId, x: event.clientX, left: el.scrollLeft };
    el.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLOListElement>) {
    const start = drag.current;
    if (start?.id !== event.pointerId) return;
    const el = event.currentTarget;
    const distance = start.x - event.clientX;
    if (!el.dataset.dragging && Math.abs(distance) < 4) return;
    el.dataset.dragging = 'true';
    el.scrollLeft = start.left + distance;
  }

  function endDrag(event: PointerEvent<HTMLOListElement>) {
    const start = drag.current;
    if (start?.id !== event.pointerId) return;
    drag.current = null;
    const el = event.currentTarget;
    if (!el.dataset.dragging) return;
    const distance = el.scrollLeft - start.left;
    const target = Math.abs(distance) < 32 ? start.left : nextPosition(el, start.left, distance);
    delete el.dataset.dragging;
    scrollToPosition(el, target);
  }

  return (
    <div className={styles.carousel} data-grid={grid}>
      <button className={styles.switch} type="button" aria-controls="review-cards" aria-expanded={grid}
        onClick={({ currentTarget }) => {
          setGrid(value => !value);
          if (track.current) track.current.scrollLeft = 0;
          // Keep the toggle reachable when it moves above or below the reviews.
          requestAnimationFrame(() => currentTarget.scrollIntoView({ block: 'nearest', behavior: 'instant' }));
        }}>
        {grid ? 'Show fewer reviews' : 'View all reviews'}
      </button>
      <ol ref={track} id="review-cards" className={styles.track} tabIndex={grid ? undefined : 0}
        aria-label="Guest reviews and ratings on Google Maps"
        onPointerDown={beginDrag} onPointerMove={moveDrag} onLostPointerCapture={endDrag}
        onKeyDown={event => {
          if (grid || event.target !== event.currentTarget) return;
          const el = event.currentTarget;
          if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
          event.preventDefault();
          if (event.key === 'Home') scrollToPosition(el, 0);
          else if (event.key === 'End') scrollToPosition(el, el.scrollWidth);
          else scrollToPosition(el, nextPosition(el, el.scrollLeft, event.key === 'ArrowRight' ? 1 : -1));
        }}>
        {guestReviews.map(({ author, rating, excerpt, url }, index) => (
          <li key={index} className={styles.card}>
            <div className={styles.top}>
              <span aria-hidden="true">“</span>
              <ReviewStars rating={rating} className={styles.stars} />
            </div>
            <blockquote cite={url ?? REVIEWS}>{excerpt}</blockquote>
            <div className={styles.byline}>
              <strong>{author}</strong>
              {url && (
                <a href={url} data-review-source
                  aria-label={'Read ' + author + '’s full review on Google Maps'}>
                  <ArrowUpRight size={20} aria-hidden="true" />
                </a>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
