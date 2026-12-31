import Link from 'next/link';
import { ArrowUpRight, Mail, MessageCircle, Phone } from 'lucide-react';
import BrandLogo from '@/components/common/BrandLogo';
import { CONTACT_DETAILS, BUSINESS_NAME, HOURS, DIRECTIONS, EMAIL_LINK, REVIEWS, PHONE_LINK } from '@/constants';
import styles from './Footer.module.css';

const links = [
  ['Home', '/'],
  ['Our menu', '/cafe-menu'],
  ['About us', '/about'],
  ['Food guide', '/blog'],
  ['Guest reviews', '/testimonials'],
  ['Contact', '/contact'],
  ['FAQs', '/faq'],
];

export default function Footer() {
  const { address, email, phone, whatsapp } = CONTACT_DETAILS;

  return (
    <footer className={styles.footer} aria-label="Site footer">
      <div className={styles.inner}>
        <div className={styles.invitation}>
          <h2>A good meal. <em>A little serenity.</em></h2>
          <Link href="/cafe-menu" className="brand-button">
            Find your favourite <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <div className={styles.columns}>
          <div className={styles.brand}>
            <Link href="/" aria-label={BUSINESS_NAME + ' home'} className="footer-logo"><BrandLogo /></Link>
            <p>Kerala breakfast, chaaya and regional biriyani near Civil Station, Kakkanad.</p>
            <a className={styles.external} href={REVIEWS}>
              Read Google reviews <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>

          <nav aria-label="Footer navigation">
            <h3>Explore</h3>
            <div className={styles.links}>
              {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
            </div>
          </nav>

          <div className={styles.visit}>
            <h3>Visit us</h3>
            <p>{HOURS.label}</p>
            <address>
              {address.street}<br />
              {address.locality}, {address.city}, {address.state} {address.zipCode}
            </address>
            <a className={styles.external} href={DIRECTIONS} target="_blank" rel="noopener noreferrer">
              Get directions <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>

          <div className={styles.contact}>
            <h3>Get in touch</h3>
            <a href={PHONE_LINK}><Phone aria-hidden="true" />{phone}</a>
            <a href={EMAIL_LINK}><Mail aria-hidden="true" />{email}</a>
            <a href={whatsapp}><MessageCircle aria-hidden="true" />WhatsApp</a>
          </div>
        </div>
        <p className={styles.copyright}>© {new Date().getFullYear()} {BUSINESS_NAME}. All rights reserved.</p>
      </div>
    </footer>
  );
}
