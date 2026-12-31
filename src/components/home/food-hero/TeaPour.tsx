'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import heroImageLoader from '@/lib/hero-image-loader';
import posters from '@/lib/hero-posters.json';
import useSceneReady from './useSceneReady';
import { m as motion, useTransform, type MotionValue } from 'framer-motion';
import { teaPourPose } from './teaMotion';
import styles from './CircleHero.module.css';

type PourFrame = ReturnType<typeof teaPourPose> & { progress: number };

// Only draw the centre half of the stage. The outer glass and steam are separate layers.
function PourSurface({ pose }: { pose: MotionValue<PourFrame> }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    // Map the shared 100 × 100 stage to a 50 × 102 crop, including the top of the stream.
    ctx.setTransform(8, 0, 0, 8, -200, 16);
    let painted = false;

    const paint = ({ progress, surfaceY: y, surfaceWidth, stream, ripple }: PourFrame) => {
      if (painted) ctx.clearRect(25, -2, 50, 102);
      painted = stream > 0;
      if (!painted) return;

      ctx.globalAlpha = stream;
      ctx.fillStyle = '#c98c4c';
      ctx.strokeStyle = '#f4d49d';
      ctx.lineWidth = .32;
      ctx.beginPath();
      ctx.ellipse(50, y, surfaceWidth / 2, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = ripple;
      ctx.beginPath();
      ctx.ellipse(50, y, 4.2, .8, 0, 0, Math.PI * 2);
      ctx.stroke();

      const sway = Math.sin(progress * 155) * .22;
      ctx.globalAlpha = stream;
      // Use solid colours to avoid a first-frame gradient shader stall on the pour.
      ctx.fillStyle = '#d89a56';
      ctx.beginPath();
      ctx.moveTo(53, -2);
      ctx.bezierCurveTo(50.8, 5, 48.8 + sway, 15, 48.9 + sway, 25);
      ctx.quadraticCurveTo(49.1, (25 + y) / 2, 48.4, y);
      ctx.quadraticCurveTo(50, y + 1.1, 51.6, y);
      ctx.quadraticCurveTo(50.8, (25 + y) / 2, 51.1 + sway, 25);
      ctx.bezierCurveTo(51.3 + sway, 14, 54, 5, 53, -2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#f0be80';
      ctx.lineWidth = .42;
      ctx.beginPath();
      ctx.moveTo(52.5, 2);
      ctx.bezierCurveTo(51.7, 7, 49.7 + sway, 16, 49.8, 25);
      ctx.lineTo(49.8, y);
      ctx.stroke();
    };

    paint(pose.get());
    return pose.on('change', paint);
  }, [pose]);

  return <canvas ref={canvas} width={400} height={816} className={styles.pourSurface} aria-hidden="true" />;
}

export default function TeaPour({ progress, reduced }: { progress: MotionValue<number>; reduced: boolean }) {
  const { ready, onLoad } = useSceneReady(2);
  const pour = useTransform(progress, p => Math.min(.715, Math.max(.37, p)));
  const pose = useTransform(pour, p => ({ ...teaPourPose(p), progress: p }));
  const x = useTransform(progress, [0, .27, .37, .61, .78, 1], ['75%', '75%', '0%', '0%', '-80%', '-80%']);
  const y = useTransform(progress, [0, .27, .37, .61, .78, 1], ['20%', '20%', '0%', '0%', '-18%', '-18%']);
  const rotate = useTransform(progress, [0, .27, .37, .61, .78, 1], [5, 5, 0, 0, -6, -6]);
  const opacity = useTransform(progress, [0, .27, .37, .63, .78, 1], [0, 0, 1, 1, 0, 0]);
  const clipPath = useTransform(pose, p => `inset(${p.revealTop}% 0 0 0)`);
  const emptyOpacity = useTransform(progress, [0, .54, .57, 1], [.7, .7, 0, 0]);
  const fullOpacity = useTransform(progress, [.545, .565], [0, 1]);
  const steamOpacity = useTransform(pose, p => reduced ? 0 : p.steam);
  const steamY = useTransform(progress, [.55, .67], [5, -8]);
  return <motion.div className={styles.teaScene} data-tea-pour style={{ x, y, rotate, opacity }}>
    {!ready && <div className={styles.teaPoster} style={{ backgroundImage: 'url(' + posters.tea + ')' }} />}
    <div style={{ visibility: ready ? 'visible' : 'hidden' }}>
      <div className={styles.glassArtwork}>
        <motion.div className={styles.liquidLayer} style={{ opacity: emptyOpacity }}><Image loader={heroImageLoader} onLoad={onLoad} className={styles.emptyGlass} src="/images/motion-study/hero-chaaya-empty.webp" alt="" width={1118} height={1407} sizes="(max-width:700px) 65vw, 38vw" loading="eager" fetchPriority="auto" /></motion.div>
        <motion.div className={styles.liquidLayer} style={{ clipPath }}><Image loader={heroImageLoader} onLoad={onLoad} src="/images/motion-study/hero-sculpted-chaaya.webp" alt="" width={1220} height={1289} sizes="(max-width:700px) 65vw, 38vw" loading="eager" fetchPriority="auto" /></motion.div>
        <motion.div className={styles.liquidLayer} style={{ opacity: fullOpacity }}><Image loader={heroImageLoader} onLoad={onLoad} src="/images/motion-study/hero-sculpted-chaaya.webp" alt="" width={1220} height={1289} sizes="(max-width:700px) 65vw, 38vw" loading="eager" fetchPriority="auto" /></motion.div>
      </div>
      {ready && !reduced && <PourSurface pose={pose} />}
      <motion.div className={styles.teaVapour} style={{ opacity: steamOpacity, y: steamY }}>
        <svg viewBox="0 0 100 100" fill="none" stroke="#fff2d4" strokeWidth=".6" strokeLinecap="round" aria-hidden="true">
          <path d="M43 29 C38 24 47 21 43 16 M50 27 C45 22 54 19 50 12 M57 29 C52 25 61 22 57 17" />
        </svg>
      </motion.div>
    </div>
  </motion.div>;
}
