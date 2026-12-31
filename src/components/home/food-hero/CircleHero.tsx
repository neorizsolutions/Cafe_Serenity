'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { m as motion, useMotionValue, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { DIRECTIONS, HOURS } from '@/constants';
import heroImageLoader from '@/lib/hero-image-loader';
import MotionFeatures from '../MotionFeatures';
import styles from './CircleHero.module.css';
import { vadaPose } from './vadaMotion';
import TeaPour from './TeaPour';
import BiriyaniBuild from './BiriyaniBuild';
import { FOOD_TOUR_TIMES, FOOD_TOUR_VALUES } from './biriyaniMotion';

// Match the server markup during hydration before adding static scene controls.
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';
function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

const chapters = [
  { name: 'Vada', last: 'crunch.', line: 'Crisp medu vada for breakfast', target: .181 },
  { name: 'Chaaya', last: 'Serenity.', line: 'A glass of chaaya with a warm vada', target: .58 },
  { name: 'Biriyani', last: 'hunger.', line: 'Regional biriyani for lunch', target: .98 },
] as const;

function DispersingVada({ progress, index, onLoad }: { progress: MotionValue<number>; index: number; onLoad: () => void }) {
  const pose = useTransform(progress, p => vadaPose(p, index));
  const transform = useTransform(pose, p => `translate3d(${p.x}%, ${p.y}%, 0) rotate(${p.rotate}deg) scale(${p.scale})`);
  const opacity = useTransform(pose, p => p.opacity);
  return <motion.div data-vada={index} className={styles.vada} style={{ transform, opacity, zIndex: index === 2 ? 3 : index === 0 ? 2 : 1 }}>
    <Image loader={heroImageLoader} src="/images/motion-study/hero-circle-vada.webp" alt="" width={1254} height={1254}
      sizes="(max-width: 700px) min(39vw, 19svh), min(23vw, 32svh)" loading="eager" fetchPriority="high" onLoad={index === 0 ? onLoad : undefined} />
  </motion.div>;
}

export default function CircleHero({ forceReducedMotion = false }: { forceReducedMotion?: boolean }) {
  return <MotionFeatures><HeroScenes forceReducedMotion={forceReducedMotion} /></MotionFeatures>;
}

function HeroScenes({ forceReducedMotion }: { forceReducedMotion: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToMotion, () => window.matchMedia(reducedMotionQuery).matches, () => false,
  );
  const reduced = forceReducedMotion || prefersReducedMotion;
  const [active, setActive] = useState(0);
  const [loadedThrough, setLoadedThrough] = useState(0);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  const scrollProgress = useTransform(scrollYProgress, FOOD_TOUR_TIMES, FOOD_TOUR_VALUES);
  const still = useMotionValue<number>(chapters[0].target);
  const progress = reduced ? still : scrollProgress;

  useMotionValueEvent(progress, 'change', value => {
    const next = value < .32 ? 0 : value < .73 ? 1 : 2;
    if (next !== active) setActive(next);
    const upcoming = reduced ? next : value >= .30 ? 2 : value > .19 ? 1 : 0;
    if (upcoming > loadedThrough) setLoadedThrough(upcoming);
  });

  function prepareTea() {
    if (reduced) return;
    requestAnimationFrame(() => requestAnimationFrame(() => setLoadedThrough(level => Math.max(1, level))));
  }

  const tea = useTransform(progress, [.22, .4], [0, 1]);
  const rice = useTransform(progress, [.61, .79], [0, 1]);

  return <section data-food-hero className={`${styles.journey} ${reduced ? styles.reduced : ''}`} aria-labelledby="hero-heading">
    <div ref={track} className={styles.track} aria-hidden="true" />
    <div className={styles.stage}>
      <motion.div className={styles.teaBackground} style={{ opacity: tea }} />
      <motion.div className={styles.riceBackground} style={{ opacity: rice }} />
      <h1 id="hero-heading" className={styles.accessibleNote}>Café Serenity — Kerala breakfast, chaaya and biriyani in Kakkanad, Kochi</h1>
      <div className={styles.copy}>
        <h2>A little<br /><em>{chapters[active].last}</em></h2>
        <p className={styles.sceneLine}>{chapters[active].line}</p>
      </div>
      <div className={styles.visual} aria-hidden="true">
        {[0, 1, 2].map(index => <DispersingVada key={index} progress={progress} index={index} onLoad={prepareTea} />)}
        {loadedThrough >= 1 && (!reduced || active === 1) && <TeaPour progress={progress} reduced={reduced} />}
        {loadedThrough >= 2 && (!reduced || active === 2) && <BiriyaniBuild progress={progress} reduced={reduced} />}
      </div>
      <div className={styles.actions}>
        <div>
          <Link href="/cafe-menu" className={styles.primary}>View menu <ArrowUpRight size={18} aria-hidden="true" /></Link>
          <a href={DIRECTIONS} className={styles.directions}>Directions <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
        <p>{HOURS.label}</p>
      </div>
      {reduced && <nav className={styles.controls} aria-label="Food scenes">
        {chapters.map(({ name, target }, index) => (
          <button key={name} type="button" aria-label={name} aria-pressed={active === index} onClick={() => still.set(target)} />
        ))}
      </nav>}
      <p className={styles.accessibleNote}>Illustration of {chapters[active].name}.</p>
    </div>
  </section>;
}
