'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ReviewStars, useReviewVisibility } from '@/components/common/ReviewElements';
import { REVIEWS } from '@/constants';
import { guestReviews } from '@/data/guest-reviews';
import styles from './GuestReviews.module.css';

// Each lane repeats once for a continuous loop. CSS interleaves the lanes in
// the original order on narrow screens. The full page has an accessible list.
const lanes = [0, 1].map(side => (
  <div className={styles.lane} key={side}>
    {[...guestReviews, ...guestReviews].map(({ author, rating, excerpt, url }, index) =>
      index % 2 === side && (
        <div className={styles.entry} key={index} style={{ order: index }}
          data-inset={(index % guestReviews.length) % 4 >= 2}>
          <figure className={styles.card}>
            <ReviewStars className={styles.stars} rating={rating} />
            <blockquote cite={url ?? REVIEWS}>“{excerpt}”</blockquote>
            <figcaption>{author}</figcaption>
          </figure>
        </div>
      )
    )}
  </div>
));

export default function GuestReviews() {
  const wall = useRef<HTMLDivElement>(null);
  const visible = useReviewVisibility(wall);

  return (
    <section id="reviews" className={styles.section} aria-labelledby="reviews-heading">
      <div className={styles.layout}>
        <div className={styles.intro}>
          <h2 id="reviews-heading">What our <em>guests say.</em></h2>
          <Link href="/testimonials" className={styles.all}>
            View all {guestReviews.length} reviews
            <span className={styles.circle}><ArrowRight size={19} aria-hidden="true" /></span>
          </Link>
        </div>

        <div ref={wall} className={styles.viewport} aria-hidden="true" data-moving={visible}>
          <div className={styles.wall}>{lanes}</div>
        </div>
      </div>
    </section>
  );
}
