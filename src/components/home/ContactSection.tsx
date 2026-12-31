import Link from 'next/link';
import { ArrowUpRight, Clock3, Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import { askCafe, CONTACT_DETAILS, DIRECTIONS, EMAIL_LINK, FULL_ADDRESS, HOURS, PHONE_LINK, REVIEWS } from '@/constants';
import Storefront from './Storefront';
import styles from './ContactSection.module.css';

export default function ContactSection({ standalone = false }: { standalone?: boolean }) {
  const Heading = standalone ? 'h1' : 'h2';
  const Subheading = standalone ? 'h2' : 'h3';
  return (
    <section id="location" className={styles.contact} aria-labelledby="contact-heading">
      <div className={styles.intro}>
        <div>
          <Heading id="contact-heading">Visit us in<br /><em>Kakkanad.</em></Heading>
          <p className={styles.hours}><Clock3 size={20} aria-hidden="true" />{HOURS.label}</p>
          <address>{FULL_ADDRESS}</address>
          <a className="brand-button" href={DIRECTIONS}>Get directions <ArrowUpRight size={18} aria-hidden="true" /></a>
          <div className={styles.details}>
            <a href={PHONE_LINK}>
              <Phone aria-hidden="true" /><span>Call the café<strong>{CONTACT_DETAILS.phone}</strong></span>
            </a>
            <a href={askCafe('Hi, could I check what’s available at the café today?')}>
              <MessageCircle aria-hidden="true" /><span>Ask about today’s menu<strong>Chat on WhatsApp ↗</strong></span>
            </a>
            <a href={EMAIL_LINK}>
              <Mail aria-hidden="true" /><span>Email the café<strong className={styles.email}>{CONTACT_DETAILS.email}</strong></span>
            </a>
          </div>
        </div>
        <figure className={styles.front}>
          <Storefront eager />
          <figcaption><MapPin size={18} aria-hidden="true" />Look for the gold Café Serenity sign in Kunnumpuram.</figcaption>
        </figure>
      </div>
      <div className={styles.info}>
        <div>
          <Subheading>At the counter</Subheading>
          <p>Space is limited and you may need to stand to eat. If you need seating, step-free access or nearby parking, please call before you set out.</p>
          <a href={REVIEWS} className="brand-inline-link">Read reviews on Google ↗</a>
        </div>
        <div>
          <Subheading>Taking food away?</Subheading>
          <p>Ask at the counter or message us to check the selection, packing and pickup time. Wait for the team to confirm before you travel.</p>
          <Link href="/cafe-menu" className="brand-inline-link">View menu ↗</Link>
        </div>
      </div>
    </section>
  );
}
