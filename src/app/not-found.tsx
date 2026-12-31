import Image from 'next/image';
import Link from 'next/link';

export default function NotFound() {
  return <section className="cafe-not-found" aria-labelledby="not-found-heading"><div className="mx-auto w-full max-w-7xl px-6 lg:px-8">
    <div className="not-found-layout">
      <div className="not-found-copy"><p className="not-found-status">404 · Page not found</p><h1 id="not-found-heading">This page isn’t<br /><span>on the menu.</span></h1><p className="not-found-description">Looks like you’ve taken a little detour. There’s still plenty of good food to discover at Café Serenity.</p><div className="not-found-actions"><Link href="/cafe-menu" className="not-found-primary">Explore our menu <span aria-hidden="true">↗</span></Link><Link href="/" className="not-found-home">Back to home <span aria-hidden="true">→</span></Link></div><p className="not-found-help">Looking for something specific? <Link href="/contact">Talk to our café team.</Link></p></div>
      <div className="not-found-art"><div className="not-found-food"><Image src="/images/page-not-found.svg" alt="404 page not found illustration with a browser window and magnifying glass" fill sizes="(max-width: 768px) 90vw, 45vw" className="object-contain" /></div></div>
    </div>
  </div></section>;
}
