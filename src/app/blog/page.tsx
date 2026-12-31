import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, ChevronDown, CookingPot, Coffee, Sunrise, Utensils } from 'lucide-react';
import { DIRECTIONS, HOURS, askCafe } from '@/constants';
import { CAFE_ITEMS, menuPhoto } from '@/data/cafe-menu/items';
import { constructMetadata } from '@/utils/seo';
import styles from './FoodGuide.module.css';

export const metadata = constructMetadata({
  title: 'Food Guide for Breakfast, Biriyani & Chaaya',
  description: 'Plan a 5 am breakfast in Kakkanad, compare eight styles of biriyani and find a Kerala snack to go with your chaaya at Café Serenity.',
  path: '/blog',
});

const chapters = [
  { id: 'breakfast-guide', title: 'Breakfast', icon: Sunrise },
  { id: 'biriyani-guide', title: 'Biriyani', icon: CookingPot },
  { id: 'portion-guide', title: 'Half or Full', icon: Utensils },
  { id: 'sweet-and-savoury', title: 'Tea & snacks', icon: Coffee },
];

const biriyanis = CAFE_ITEMS.filter(item => item.category === 'biriyani');
const pairings = [
  {
    id: 'parippu-vada',
    note: <>For crunch between sips, try this lentil fritter. If you prefer flaky pastry, go for a <Link href="/cafe-menu#samosa">samosa</Link> or <Link href="/cafe-menu#egg-puffs">egg puffs</Link>.</>,
  },
  {
    id: 'pazham-pori',
    note: <>Break the golden batter in two for a bite of soft, ripe banana. Take a sip of chaaya while the edges are still crisp.</>,
  },
  {
    id: 'ela-ada',
    note: <>Peel back the banana leaf to find a soft, steamed rice parcel. For another sweet pairing, try <Link href="/cafe-menu#kozhukatta">kozhukatta</Link> or <Link href="/cafe-menu#kesari">kesari</Link>.</>,
  },
];

export default function FoodGuide() {
  return (
    <div className={styles.guide}>
      <header className={styles.hero}>
        <Image className={styles.cover} src="/images/early-morning-5am.webp" width={1376} height={768}
          alt="" unoptimized loading="eager" fetchPriority="high" />
        <div className={styles.wrap}>
          <p className={styles.eyebrow}>From the counter</p>
          <h1>Food <em>Guide</em></h1>
          <p className={styles.lead}>What to try at Café Serenity, from a 5 am breakfast in Kakkanad to a plate of biriyani for lunch.</p>
        </div>
      </header>

      <nav aria-label="Food guide sections" className={styles.chapters}>
        <div className={styles.wrap}>
          {chapters.map(({ id, title, icon: Icon }) => (
            <a href={'#' + id} key={id}>
              <Icon className={styles.icon} size={25} strokeWidth={1.6} aria-hidden="true" />
              {title}
              <ArrowDown className={styles.down} size={17} aria-hidden="true" />
            </a>
          ))}
        </div>
      </nav>

      <div className={styles.wrap}>
        <section id="breakfast-guide" className={styles.story} aria-labelledby="breakfast-title">
          <Image className={styles.breakfast} src="/images/morning-idli-vada.webp" width={1200} height={896}
            alt="Idli and medu vada on a banana leaf with chutney and sambar" unoptimized />
          <div>
            <p className={styles.eyebrow}>Breakfast</p>
            <h2 id="breakfast-title">Idli, vada <em>or both?</em></h2>
            <p>We open at 5 am because people heading to an early shift in Kakkanad need a good breakfast, too.</p>
            <p>Start with two soft, steamed <Link href="/cafe-menu#idli">idlis</Link>, or swap one for a crisp <Link href="/cafe-menu#vada">medu vada</Link>. Ask about the day’s sides. If there’s sambar, let a piece of idli soak it up and save the crunchy edge of the vada for your <Link href="/cafe-menu#chaaya">chaaya</Link>.</p>
            <Link href="/cafe-menu#breakfast" className={styles.link}>See the breakfast menu <ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </section>

        <section id="biriyani-guide" className={styles.lunch} aria-labelledby="biriyani-title">
          <div className={styles.story}>
            <div>
              <p className={styles.eyebrow}>Lunch</p>
              <h2 id="biriyani-title">Which <em>biriyani?</em></h2>
              <p>For a taste of northern Kerala, start with <Link href="/cafe-menu#malabar-biriyani">Malabar</Link> or <Link href="/cafe-menu#kozhikode-biriyani">Kozhikode</Link>. For bolder flavours, look for <Link href="/cafe-menu#chettinad-biriyani">Chettinad</Link> or <Link href="/cafe-menu#thalappakatti-biriyani">Thalappakatti</Link>. The lunch selection changes from day to day.</p>
              <div id="portion-guide" className={styles.portions}>
                <h3>Half or Full?</h3>
                <p>Pick Half for a lighter lunch or to leave room for a snack. Go for Full if biriyani is your whole meal.</p>
              </div>
              <a href={askCafe('Hi, which biriyanis are available for lunch today?')} className={styles.link}>
                Ask what’s cooking today <ArrowUpRight aria-hidden="true" />
              </a>
            </div>
            <Image className={styles.plate} src="/images/menu-hd/malabar-biriyani.webp"
              alt="A plate of Malabar biriyani" width={1261} height={1247}
              sizes="(max-width: 760px) 78vw, (max-width: 1200px) 40vw, 480px" />
          </div>
          <details className={styles.varieties}>
            <summary>Compare all eight biriyani styles <ChevronDown size={22} aria-hidden="true" /></summary>
            <dl>
              {biriyanis.map(dish => (
                <div key={dish.id}>
                  <dt><Link href={'/cafe-menu#' + dish.id}>{dish.name} <ArrowUpRight size={18} aria-hidden="true" /></Link></dt>
                  <dd>{dish.description}</dd>
                </div>
              ))}
            </dl>
            <Link href="/cafe-menu#category-biriyani" className={styles.link}>Browse the biriyani menu <ArrowUpRight aria-hidden="true" /></Link>
          </details>
        </section>

        <section id="sweet-and-savoury" className={styles.tea} aria-labelledby="snack-title">
          <p className={styles.eyebrow}>Tea break</p>
          <h2 id="snack-title">What goes with <em>chaaya?</em></h2>
          <div className={styles.pairings}>
            {pairings.map(({ id, note }) => {
              const dish = CAFE_ITEMS.find(item => item.id === id);
              return dish && (
                <article key={id}>
                  <Link href={'/cafe-menu#' + id} className={styles.snack}>
                    <Image src={menuPhoto(id).preview} alt="" width={1024} height={1024} unoptimized />
                    <h3>{dish.name} <ArrowUpRight aria-hidden="true" /></h3>
                    <span lang="ml">{dish.malayalam}</span>
                  </Link>
                  <p>{note}</p>
                </article>
              );
            })}
          </div>
          <div className={styles.actions}>
            <Link href="/cafe-menu#collection-savouries" className={styles.link}>All savouries <ArrowUpRight aria-hidden="true" /></Link>
            <Link href="/cafe-menu#collection-sweets" className={styles.link}>All sweets <ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </section>
      </div>

      <section className={styles.visit} aria-labelledby="visit-title">
        <div className={styles.wrap}>
          <div>
            <h2 id="visit-title">See you in <em>Kakkanad.</em></h2>
            <p>Open {HOURS.label}</p>
          </div>
          <div className={styles.actions}>
            <a href={DIRECTIONS} className="brand-button">Get directions <ArrowUpRight size={18} aria-hidden="true" /></a>
            <Link href="/contact" className={styles.link}>Contact the café <ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
