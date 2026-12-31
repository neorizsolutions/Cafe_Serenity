'use client';

import { useState } from 'react';
import MenuPhoto from './MenuPhoto';
import PortionSelector from './PortionSelector';
import { getMenuCollection } from '@/data/cafe-menu/collections';
import { askCafe } from '@/constants';
import type { CafeMenuItem } from '@/types';
import styles from './MenuExplorer.module.css';

export default function MenuCard({ item, eager = false }: { item: CafeMenuItem; eager?: boolean }) {
  const [selected, setSelected] = useState<'half' | 'full'>('half');
  const portion = item.portions ? (selected === 'half' ? 'Half ' : 'Full ') : '';
  const enquiry = askCafe(`Hi, is ${portion}${item.name} available today?`);

  return <article id={item.id} className={styles.dish} data-collection={getMenuCollection(item)}>
    <MenuPhoto item={item} eager={eager} />
    <div className={styles.copy}>
      <div className={styles.title}>
        <h3>{item.name}</h3>
        {!item.portions && <strong>₹{item.price} <small>each</small></strong>}
      </div>
      <span lang="ml">{item.malayalam}</span>
      <p>{item.description}</p>
    </div>
    <div className={styles.choices}>
      {item.portions && <PortionSelector name={item.name} portions={item.portions} selected={selected} onSelect={setSelected} />}
      <a href={enquiry} aria-label={`Ask on WhatsApp about ${portion}${item.name}`}>Ask on WhatsApp <span aria-hidden="true">↗</span></a>
    </div>
  </article>;
}
