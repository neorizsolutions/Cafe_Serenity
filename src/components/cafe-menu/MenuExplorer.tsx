'use client';

import { useCallback, useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { askCafe } from '@/constants';
import { BREAKFAST_IDS, CAFE_ITEMS, CHAAYA, matchesDish } from '@/data/cafe-menu/items';
import { getMenuCollection } from '@/data/cafe-menu/collections';
import { recordVisitEvent } from '@/components/layout/VisitEvents';
import MenuCard from './MenuCard';
import MenuPhoto from './MenuPhoto';
import styles from './MenuExplorer.module.css';

const groups = [
  { id: 'breakfast', label: 'Breakfast', anchor: 'breakfast', hint: 'Try a glass of chaaya with your breakfast. Ask about today’s sides.' },
  { id: 'biriyani', label: 'Biriyani', anchor: 'category-biriyani', hint: 'Ask which of our eight regional styles are available for lunch today.' },
  { id: 'drinks', label: 'Drinks', anchor: 'drinks' },
  { id: 'savouries', label: 'Savouries', anchor: 'collection-savouries' },
  { id: 'sweets', label: 'Sweets', anchor: 'collection-sweets' },
] as const;
type Group = (typeof groups)[number]['id'] | 'all';
const filters = [{ id: 'all', label: 'All dishes' }, ...groups] as const;

export default function MenuExplorer() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Group>('all');
  // A guest can type into the server-rendered input before React attaches.
  const restoreSearch = useCallback((input: HTMLInputElement | null) => {
    if (input?.value) setQuery(input.value);
  }, []);
  const needle = query.trim();
  const results = groups.flatMap(group => {
    if (category !== 'all' && category !== group.id) return [];
    const meal = needle.toLowerCase() === group.label.toLowerCase();
    const drinks = group.id === 'drinks' && (meal || matchesDish(CHAAYA, needle));
    const dishes = CAFE_ITEMS.filter(item => {
      const breakfast = BREAKFAST_IDS.includes(item.id);
      const match = group.id === 'breakfast' ? breakfast :
        getMenuCollection(item) === group.id && (!breakfast || category === 'savouries' || meal);
      return match && (meal || matchesDish(item, needle));
    });
    return dishes.length || drinks ? [{ ...group, dishes, drinks }] : [];
  });
  const total = results.reduce((sum, group) => sum + group.dishes.length + Number(group.drinks), 0);
  useEffect(() => {
    if (total > 0 || !needle) return;
    const timer = setTimeout(() => recordVisitEvent('menu_no_results'), 700);
    return () => clearTimeout(timer);
  }, [total, needle]);

  function filter(id: Group) {
    setQuery('');
    setCategory(id);
    document.getElementById('menu-tools')?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  return <div className={styles.explorer}>
    <div id="menu-tools" tabIndex={-1} className={styles.tools}>
      <div className={styles.search}>
        <Search size={18} aria-hidden="true" />
        <input ref={restoreSearch} id="menu-search" type="search" aria-label="Search the menu" value={query}
          onChange={event => { setQuery(event.target.value); setCategory('all'); }}
          placeholder="Search in English or മലയാളം" autoComplete="off" />
        {query && <button type="button" onClick={() => { setQuery(''); document.getElementById('menu-search')?.focus(); }} aria-label="Clear menu search"><X size={20} /></button>}
      </div>
      <div className={styles.filters} role="group" aria-label="Filter menu category">
        {filters.map(option => <button key={option.id} type="button" aria-pressed={category === option.id}
          onClick={() => filter(option.id)}>{option.label}</button>)}
      </div>
    </div>
    <p className={styles.status} role="status">{needle || category !== 'all' ? `${total} ${total === 1 ? 'result' : 'results'}${needle ? ' for “' + needle + '”' : ''}` : ''}</p>
    {!total && <div className={styles.empty}>
      <h2>Looking for something else?</h2>
      <p>Try a shorter name, or check what’s available at the counter.</p>
      <button type="button" onClick={() => filter('all')}>Show the full menu</button>
      <a href={askCafe('Hi, could I check whether you serve ' + Array.from(needle).slice(0, 100).join('') + '?')}>Ask on WhatsApp ↗</a>
    </div>}
    {results.map((group, groupIndex) => <section key={group.id} id={group.anchor} className={styles.collection} aria-labelledby={group.id + '-heading'}>
      {group.id === 'savouries' && <span id="category-snacks" aria-hidden="true" className={styles.anchor} />}
      <h2 id={group.id + '-heading'}>{group.label}</h2>
      {'hint' in group && <p>{group.hint}</p>}
      <div className={styles.grid}>
        {group.drinks && <article id={CHAAYA.id} className={styles.dish}>
          <MenuPhoto item={CHAAYA} eager={groupIndex === 0} />
          <div className={styles.copy}>
            <div className={styles.title}><h3>{CHAAYA.name}</h3></div>
            <span lang="ml">{CHAAYA.malayalam}</span>
            <p>Tea by the glass. Pair it with Parippu Vada or a soft Kozhukatta.</p>
          </div>
          <div className={styles.choices}>
            <a href={askCafe('Hi, how much is a glass of chaaya today?')}>Ask for the price ↗</a>
          </div>
        </article>}
        {group.dishes.map((item, index) =>
          <MenuCard key={item.id} item={item} eager={groupIndex === 0 && index < 2} />)}
      </div>
      <a href="#menu-tools" className={styles.toTop}>Back to menu filters ↑</a>
    </section>)}
  </div>;
}
