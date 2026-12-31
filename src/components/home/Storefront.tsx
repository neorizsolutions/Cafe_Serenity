'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import styles from './Storefront.module.css';

export default function Storefront({ eager = false }: { eager?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const clip = video.current;
    if (!clip || !('IntersectionObserver' in window)) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let inRange = false;

    function syncPlayback() {
      if (!clip) return;
      if (!inRange || document.hidden || motion.matches) {
        clip.pause();
        return;
      }
      // Keep the movie out of the initial food hero requests.
      if (!clip.hasAttribute('src')) clip.src = '/images/story/kakkanad-dawn.mp4';
      clip.play().catch(() => {
        // Browsers can block autoplay. The painted storefront stays visible.
      });
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      // Once revealed, let the native loop run through scrolling and hovering.
      inRange = true;
      observer.disconnect();
      syncPlayback();
    });
    observer.observe(clip);
    motion.addEventListener('change', syncPlayback);
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', syncPlayback);
      document.removeEventListener('visibilitychange', syncPlayback);
      clip.pause();
    };
  }, []);

  return (
    <div className={styles.scene}>
      <Image src="/images/story/kakkanad-dawn.webp" width={864} height={1080}
        unoptimized loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'}
        alt="Illustration of Café Serenity at dawn in Kakkanad, with a gold sign over the open counter and steam rising from the tea boiler." />
      <video ref={video} width={720} height={900} autoPlay muted playsInline loop preload="none"
        aria-hidden="true" data-started={started}
        onPlaying={() => setStarted(true)} onError={() => setStarted(false)} />
    </div>
  );
}
