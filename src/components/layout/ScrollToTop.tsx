'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const hero = document.querySelector('[data-food-hero]');
    const bounds = hero?.getBoundingClientRect();
    let heroVisible = Boolean(bounds && bounds.bottom > 0 && bounds.top < window.innerHeight);
    let frame = 0;
    const toggleVisibility = () => {
      setIsVisible(window.scrollY > 400 && !heroVisible);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; toggleVisibility(); });
    };
    const observer = hero && 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      schedule();
    }) : undefined;
    if (hero) observer?.observe(hero);

    toggleVisibility();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [pathname]);
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };

  if (!isVisible || pathname === '/cafe-menu') return null;

  return (
    <button
      onClick={scrollToTop}
      aria-label="Scroll to top of the page"
      suppressHydrationWarning
      className="site-scroll-top fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] right-[calc(1.5rem+env(safe-area-inset-right))] z-50 flex h-11 w-11 items-center justify-center rounded-full bg-background border border-border text-foreground hover:bg-secondary transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 motion-reduce:transition-none"
    >
      <svg className="h-5 w-5 stroke-current" fill="none" strokeWidth="2.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
      </svg>
    </button>
  );
}
