import Link from 'next/link';
import MenuExplorer from '@/components/cafe-menu/MenuExplorer';
import { CONTACT_DETAILS } from '@/constants';
import { constructMetadata } from '@/utils/seo';
import styles from './CafeMenu.module.css';

export const metadata = constructMetadata({
  title: 'Breakfast, Biriyani & Snacks Menu',
  description: 'Browse breakfast, regional biriyani, chaaya and Kerala snacks in Kakkanad. Search the menu in English or Malayalam.',
  path: '/cafe-menu',
});

export default function CafeMenuPage() {
  return (
    <div className={styles.menu}>
      <header className={styles.intro}>
        <h1>Our menu</h1>
      </header>

      <MenuExplorer />

      <section className={styles.help} aria-labelledby="menu-help-title">
        <h2 id="menu-help-title">Have a question about a dish?</h2>
        <p>Ask the café about today’s availability, ingredients, or allergens.</p>
        <div className={styles.actions}>
          <a href={CONTACT_DETAILS.whatsapp} className={styles.link}>Ask on WhatsApp <span aria-hidden="true">↗</span></a>
          <Link href="/blog" className={styles.link}>Read the Food Guide <span aria-hidden="true">↗</span></Link>
          <Link href="/faq" className={styles.link}>Read the FAQs <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
    </div>
  );
}
