import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { REVIEWS } from '@/constants';
import { constructMetadata } from '@/utils/seo';
import ReviewCarousel from './ReviewCarousel';
import styles from './Testimonials.module.css';

export const metadata = constructMetadata({
  title: 'Guest Reviews in Kakkanad',
  description: 'Read guest reviews and ratings for Café Serenity in Kakkanad, from early morning chaaya and breakfast to biriyani at lunch.',
  path: '/testimonials',
});

export default function TestimonialsPage() {
  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <Image src="/images/cafe-serenity-shop-logo.png" alt="" className={styles.watermark}
          width={2172} height={724} sizes="(max-width: 44rem) 96vw, (max-width: 86rem) 84vw, 1152px" loading="eager" />
        <h1>Our food.<br /><em>Your words.</em></h1>
      </header>
      <section className={styles.stories} aria-labelledby="guest-reviews">
        <div className={styles.intro}>
          <h2 id="guest-reviews">Reviews from<br /><em>Kakkanad</em></h2>
          <div>
            <p>From early morning chaaya to biriyani at lunch, here’s what guests say about their visits to our counter.</p>
            <a href={REVIEWS}>Read on Google Maps <ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
        </div>
        <ReviewCarousel />
      </section>
      <section className={styles.thanks} aria-labelledby="thank-you">
        <div className={styles.postcard}>
          <div className={styles.note}>
            <p lang="ml">നന്ദി</p>
            <h2 id="thank-you">Thank <em>you.</em></h2>
            <p>We’re glad you stopped by our little counter and took the time to tell us about it. See you for chaaya.</p>
            <p className={styles.signature}>The Café Serenity team</p>
          </div>
          <picture>
            <source
              srcSet="/images/story/kakkanad-thanks-768.webp 768w, /images/story/kakkanad-thanks.webp 1536w"
              sizes="(max-width: 840px) 88vw, (max-width: 1400px) 51vw, 705px"
            />
            <Image src="/images/story/kakkanad-thanks.webp" width={1536} height={1024}
              alt="Watercolour of guests sharing chaaya outside Café Serenity in Kakkanad."
              unoptimized loading="lazy" />
          </picture>
        </div>
      </section>
    </div>
  );
}
