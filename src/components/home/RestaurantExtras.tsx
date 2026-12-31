import Image from 'next/image';
import Link from 'next/link';
import heroImages from '@/lib/hero-images.json';
import { CAFE_ITEMS } from '@/data/cafe-menu/items';
import { ArrowUpRight, Clock3, Coffee, Mail, MapPin, MessageCircle, Phone, Plus, Sunrise, Utensils } from 'lucide-react';
import { CONTACT_DETAILS, DIRECTIONS, EMAIL_LINK, HOURS, PHONE_LINK } from '@/constants';
import { FAQS } from '@/data/faqs';
import FeaturedFoodCards from './FeaturedFoodCards';
import Storefront from './Storefront';
import styles from './RestaurantExtras.module.css';

const meals = [
  { label: 'Breakfast', detail: 'Idli & medu vada', anchor: 'breakfast', Icon: Sunrise },
  { label: 'Chaaya & snacks', detail: 'Tea and a bite', anchor: 'drinks', Icon: Coffee },
  { label: 'Biriyani lunch', detail: 'Half or Full', anchor: 'category-biriyani', Icon: Utensils },
];

export function MealLinks() {
  return <nav aria-label="Find a meal" className={styles.meals}>
    {meals.map(({ label, detail, anchor, Icon }) => (
      <Link key={anchor} href={'/cafe-menu#' + anchor}>
        <Icon size={28} strokeWidth={1.5} aria-hidden="true" />
        <span>{label}<small>{detail}</small></span>
        <ArrowUpRight size={18} aria-hidden="true" />
      </Link>
    ))}
  </nav>;
}

export function CounterStory() {
  return <section id="our-story" className={styles.counter} aria-labelledby="counter-title">
    <div className={styles.visitInner}>
      <div>
        <p className={styles.kicker}>Our story · Kakkanad</p>
        <h2 id="counter-title">Why we open <em>at 5 am.</em></h2>
        <p>If you’re heading out before sunrise, you shouldn’t have to leave hungry. We open early so there’s a place near Civil Station to stop for a good breakfast.</p>
        <p>Look for the gold sign. Come up to the counter for a soft idli, a crisp medu vada or just a glass of hot chaaya.</p>
        <div className={styles.storyLinks}>
          <Link href="/about" className={styles.textLink}>A day at Café Serenity <ArrowUpRight size={16} aria-hidden="true" /></Link>
          <Link href="/contact" className={styles.textLink}>Find our counter <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
      <Storefront />
    </div>
  </section>;
}

const teaSnacks = CAFE_ITEMS.filter(({ id }) => id === 'ulli-vada' || id === 'sukhiyan');

function ChaayaBreak() {
  return <div className={styles.teaBreak}>
    <Image src={heroImages['/images/motion-study/hero-sculpted-chaaya.webp'][1].url}
      width={560} height={592} unoptimized alt="Illustration of a glass of chaaya" />
    <div>
      <h3>What goes with chaaya?</h3>
      <p>Try the crisp onion edges of an Ulli Vada or the sweet green gram centre of a Sukhiyan.</p>
      <div className={styles.pairings}>
        {teaSnacks.map(({ id, name }) =>
          <Link key={id} href={'/cafe-menu#' + id}>{name} ↗</Link>)}
      </div>
      <Link href="/cafe-menu#drinks" className="brand-inline-link">Ask about chaaya ↗</Link>
    </div>
  </div>;
}

export function MenuOrientation() {
  return (
    <section className={styles.section} aria-labelledby="orientation-title">
      <div className={styles.headingRow}>
        <h2 id="orientation-title">Lunch & tea breaks</h2>
        <Link href="/cafe-menu" className="brand-inline-link">
          View full menu <span aria-hidden="true">↗</span>
        </Link>
      </div>
      <FeaturedFoodCards />
      <ChaayaBreak />
    </section>
  );
}

export function HomeVisit() {
  const { address, email, phone, whatsapp } = CONTACT_DETAILS;
  const visitQuestions = FAQS.filter(({ id }) => ['breakfast', 'lunch', 'pickup'].includes(id));

  return (
    <section id="location" className={styles.visit} aria-labelledby="visit-heading">
      <div className={styles.visitLayout}>
        <div className={styles.location}>
          <h2 id="visit-heading">Visit us in <em>{address.locality}</em></h2>
          <p><Clock3 aria-hidden="true" size={20} />{HOURS.label}</p>
          <address>
            <MapPin aria-hidden="true" size={20} />
            <span>{address.street}<br />{address.locality}, {address.city}, {address.state} {address.zipCode}</span>
          </address>
          <div className={styles.actions}>
            <a href={DIRECTIONS} className="brand-button">Get directions <ArrowUpRight size={18} aria-hidden="true" /></a>
            <Link href="/contact" className={styles.textLink}>Plan your visit <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>

        <div className={styles.questions}>
          <h3>Before you visit</h3>
          {visitQuestions.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}<Plus size={20} aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
          <Link href="/faq" className={styles.textLink}>View all FAQs <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>

        <div className={styles.contactRow}>
          <a href={PHONE_LINK}>
            <Phone aria-hidden="true" /><span><small>Call the café</small>{phone}</span>
          </a>
          <a href={whatsapp}>
            <MessageCircle aria-hidden="true" /><span><small>WhatsApp</small>Message us</span>
          </a>
          <a href={EMAIL_LINK}>
            <Mail aria-hidden="true" /><span><small>Email</small>{email}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
