'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import BrandLogo from '@/components/common/BrandLogo';
import { NAVIGATION_LINKS, CONTACT_DETAILS, BUSINESS_NAME, DIRECTIONS } from '@/constants';

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
      if (event.key !== 'Tab') return;
      const last = menu.current?.querySelector<HTMLAnchorElement>('a:last-child');
      if (!last || !toggle.current) return;
      if (event.shiftKey && document.activeElement === toggle.current) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        toggle.current.focus();
      }
    };
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === 0) setOpen(false);
    });
    if (toggle.current) observer.observe(toggle.current);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
      observer.disconnect();
    };
  }, [open]);
  return <header className="brand-header">
    <div className="brand-header-inner"><Link href="/" aria-label={`${BUSINESS_NAME} home`} onClick={() => setOpen(false)} className="brand-home"><BrandLogo eager /></Link>
      <nav className="brand-desktop-nav" aria-label="Main navigation">{NAVIGATION_LINKS.map(link => <Link key={link.href} href={link.href} aria-current={pathname === link.href ? 'page' : undefined}>{link.label}</Link>)}</nav>
      <a href={CONTACT_DETAILS.whatsapp} target="_blank" rel="noopener noreferrer" className="brand-nav-cta">WhatsApp <span aria-hidden="true">↗</span></a>
      <Link href="/cafe-menu" className="quick-menu" onClick={() => setOpen(false)}>Menu</Link>
      <button ref={toggle} className="brand-menu-toggle" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open} aria-controls={open ? 'mobile-navigation' : undefined} onClick={() => setOpen(value => !value)}><span aria-hidden="true">{open ? '✕' : '☰'}</span></button>
    </div>
    {open && <><button type="button" className="brand-menu-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} tabIndex={-1} /><nav ref={menu} id="mobile-navigation" className="brand-mobile-nav" aria-label="Mobile navigation">{NAVIGATION_LINKS.map(link => <Link key={link.href} href={link.href} aria-current={pathname === link.href ? 'page' : undefined} onClick={() => setOpen(false)}>{link.label}<span aria-hidden="true">↗</span></Link>)}<a href={DIRECTIONS} onClick={() => setOpen(false)}>Directions <span aria-hidden="true">↗</span></a><a href={CONTACT_DETAILS.whatsapp} target="_blank" rel="noopener noreferrer" className="brand-mobile-cta" onClick={() => setOpen(false)}>WhatsApp the café <span aria-hidden="true">↗</span></a></nav></>}
  </header>;
}
