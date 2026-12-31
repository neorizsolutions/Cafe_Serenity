import Link from 'next/link';
import { CONTACT_DETAILS, HOURS } from '@/constants';
import Storefront from './Storefront';
import styles from './AboutSection.module.css';

export default function AboutSection() {
  const { address, whatsapp } = CONTACT_DETAILS;

  return (
    <div id="about-serenity" className={styles.about}>
      <header className={styles.intro}>
        <div>
          <p className={styles.kicker}>About Café Serenity</p>
          <h1>Kakkanad, <em>5 am.</em></h1>
          <p>Where do you go for a good breakfast when it’s still dark outside?</p>
          <p>That’s the question behind our little café. We open at five every morning for anyone who’s up early and hungry. You’ll find us under the gold sign near Civil Station.</p>
          <Link href="/contact" className={styles.link}>Find the café ↗</Link>
        </div>
        <Storefront eager />
      </header>

      <section className={styles.morning} aria-labelledby="about-morning">
        <div>
          <h2 id="about-morning">A few minutes at the counter</h2>
          <p>Some mornings there’s time for breakfast before your shift. Other mornings it’s just a hot glass of chaaya. We’re a small place, so you may find yourself eating standing up. If you’re in a hurry, ask us to pack yours.</p>
        </div>
        <div className={styles.breakfastFeature}>
          <h3>One idli, one vada</h3>
          <p>Break through the crisp edge of a medu vada, then tear off a piece of soft, steamed idli. Ask us about the day’s chutney and sambar.</p>
          <Link href="/cafe-menu#breakfast" className={styles.link}>
            Browse breakfast favourites <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section className={styles.food} aria-labelledby="about-food">
        <h2 id="about-food">Back for lunch</h2>
        <div className={styles.chapters}>
          <div>
            <h3>Which biriyani today?</h3>
            <p>It’s worth asking at the counter. Our menu covers eight regional styles, from Kozhikode to Chettinad. The selection changes by day, and you can choose a Half or a Full portion.</p>
            <Link href="/cafe-menu#category-biriyani" className={styles.link}>Explore the biriyani menu <span aria-hidden="true">↗</span></Link>
          </div>
          <div>
            <h3>One more chaaya</h3>
            <p>If you’re stopping in for tea before we close, try the crunch of a parippu vada or the soft banana inside a pazham pori.</p>
            <Link href="/blog#sweet-and-savoury" className={styles.link}>Read the Food Guide <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>

      <section className={styles.visit} aria-labelledby="about-visit-title">
        <h2 id="about-visit-title">Find us in Kakkanad</h2>
        <address>
          {address.street}<br />
          {address.locality}, {address.city}, {address.state} {address.zipCode}
        </address>
        <p>Open {HOURS.label}. Message us to check today’s selection.</p>
        <div className={styles.actions}>
          <Link href="/contact" className={styles.link}>Plan your visit <span aria-hidden="true">↗</span></Link>
          <a href={whatsapp} className={styles.link}>Message on WhatsApp <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </div>
  );
}
