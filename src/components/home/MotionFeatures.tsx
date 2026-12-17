'use client';

import { LazyMotion, domMin } from 'framer-motion';
import type { ReactNode } from 'react';

// Scroll-linked styles need the renderer, not hover/tap/focus gesture listeners.
// Keep animation support for the existing motion values and reduced-motion scenes.
export default function MotionFeatures({ children }: { children: ReactNode }) {
  return <LazyMotion features={domMin} strict>{children}</LazyMotion>;
}
