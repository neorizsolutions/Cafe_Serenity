'use client';

import Image from 'next/image';
import heroImageLoader from '@/lib/hero-image-loader';
import posters from '@/lib/hero-posters.json';
import useSceneReady from './useSceneReady';
import { m as motion, useTransform, type MotionValue } from 'framer-motion';
import { biriyaniPose, type BiriyaniIngredient } from './biriyaniMotion';
import styles from './CircleHero.module.css';

function Ingredient({ progress, kind, index = 0, onLoad }: { progress: MotionValue<number>; kind: BiriyaniIngredient; index?: number; onLoad: React.ReactEventHandler<HTMLImageElement> }) {
  const src = kind === 'rice' ? '/images/motion-study/biriyani-layer-masala-rice.webp' : kind === 'chicken' ? '/images/motion-study/biriyani-layer-dum-chicken.webp' : index === 0 ? '/images/motion-study/biriyani-side-pickle.webp' : '/images/motion-study/biriyani-side-raita.webp';
  const pose = useTransform(progress, p => biriyaniPose(p, kind, index));
  const transform = useTransform(pose, p => `translate3d(${p.x}%, ${p.y}%, 0) rotate(${p.rotate}deg) scale(${p.scale})`);
  const opacity = useTransform(pose, p => p.opacity);
  return <motion.div data-biriyani-ingredient={`${kind}-${index}`} className={`${styles.biriyaniLayer} ${styles[kind]}`} style={{ transform, opacity }}>
    <Image loader={heroImageLoader} onLoad={onLoad} src={src} alt="" width={1254} height={1254} sizes={kind === 'rice' ? '(max-width:700px) min(68vw, 37svh), (max-width:1023px) 38vw, min(40vw, 57.4svh)' : kind === 'chicken' ? '(max-width:700px) min(32vw, 17.5svh), (max-width:1023px) 18vw, min(19vw, 27svh)' : '(max-width:700px) min(23.4vw, 12.74svh), (max-width:1023px) 13vw, min(13.78vw, 19.76svh)'} loading="eager" fetchPriority="auto" />
  </motion.div>;
}

export default function BiriyaniBuild({ progress, reduced }: { progress: MotionValue<number>; reduced: boolean }) {
  const { ready, onLoad } = useSceneReady(5);
  const x = useTransform(progress, [0, .65, .75, 1], ['70%', '70%', '0%', '0%']);
  const y = useTransform(progress, [0, .65, .75, 1], ['20%', '20%', '0%', '0%']);
  const rotate = useTransform(progress, [0, .65, .76, 1], [-18, -18, 0, 0]);
  const scale = useTransform(progress, [0, .65, .76, 1], [.8, .8, 1, 1]);
  const opacity = useTransform(progress, [0, .66, .74, 1], [0, 0, 1, 1]);
  const steamOpacity = useTransform(progress, [.95, .98, 1], [0, reduced ? 0 : .3, reduced ? 0 : .3]);
  const steamY = useTransform(progress, [.95, 1], [8, -8]);
  return <motion.div className={styles.biriyaniBuild} data-biriyani-build style={{ x, y, rotate, scale, opacity }}>
    {!ready && <div className={styles.biriyaniPoster} style={{ backgroundImage: 'url(' + posters.biriyani + ')' }} />}
    <div style={{ visibility: ready ? 'visible' : 'hidden' }}>
      <div className={styles.biriyaniMain}>
        <div className={styles.biriyaniLayer}><Image loader={heroImageLoader} onLoad={onLoad} src="/images/motion-study/biriyani-layer-bowl.webp" alt="" width={1254} height={1254} sizes="(max-width:700px) 85vw, 53vw" loading="eager" fetchPriority="auto" /></div>
        <Ingredient onLoad={onLoad} kind="rice" progress={progress} />
        {[0, 1].map(index => <Ingredient onLoad={onLoad} key={`chicken-${index}`} kind="chicken" index={index} progress={progress} />)}
      </div>
      {[0, 1].map(index => <Ingredient onLoad={onLoad} key={`sides-${index}`} kind="sides" index={index} progress={progress} />)}
      <motion.svg className={styles.biriyaniVapour} viewBox="0 0 100 100" fill="none" style={{ opacity: steamOpacity, y: steamY }} aria-hidden="true"><path d="M43 31 C38 25 47 22 43 16 M52 28 C47 22 56 19 52 12 M61 33 C56 27 65 24 61 18" stroke="#fff2d4" strokeWidth="1" strokeLinecap="round" /></motion.svg>
    </div>
  </motion.div>;
}
