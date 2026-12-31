import { readFile } from 'node:fs/promises';
import { createElement as el } from 'react';
import { ImageResponse } from 'next/og';
import { HOURS } from '@/constants';

const pages: Record<string, [string, string]> = {
  home: ['Kerala breakfast, chaaya & biriyani', '#244b39'],
  'cafe-menu': ['Explore our menu', '#993e28'],
  about: ['Our Kakkanad counter', '#593425'],
  blog: ['A guide to our food', '#993e28'],
  testimonials: ['Our food. Your words.', '#193c30'],
  faq: ['Before you visit', '#244b39'],
  contact: ['Find us near Civil Station', '#593425'],
};

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(pages).map(page => ({ page }));

export async function GET(_request: Request, { params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const [title, background] = pages[page];
  const logo = await readFile('public/images/cafe-serenity-shop-logo.png');
  return new ImageResponse(
    el('div', { style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      width: '100%', height: '100%', padding: '56px 86px 74px', color: '#fff2d4', background } },
      el('img', { src: 'data:image/png;base64,' + logo.toString('base64'), width: 354, height: 118, alt: 'Café Serenity' }),
      el('div', { style: { fontSize: 96, letterSpacing: -4, lineHeight: 1.08 } }, title),
      el('div', { style: { fontSize: 36, color: '#ffdc85' } }, 'Kakkanad, Kochi   ·   ' + HOURS.label)
    ), { width: 1200, height: 630 }
  );
}
