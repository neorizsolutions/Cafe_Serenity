import Hero from '@/components/home/Hero';
import GuestReviews from '@/components/home/GuestReviews';
import EarlyMorningStory from '@/components/home/EarlyMorningStory';
import { getCafeSchema } from '@/utils/seo';
import { MealLinks, MenuOrientation, CounterStory, HomeVisit } from '@/components/home/RestaurantExtras';

export default function Page() {
  return (
    <>
      <Hero />
      <MealLinks />
      <EarlyMorningStory />
      <MenuOrientation />
      <CounterStory />
      <GuestReviews />
      <HomeVisit />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(getCafeSchema()).replace(/</g, '\\u003c') }} />
    </>
  );
}
