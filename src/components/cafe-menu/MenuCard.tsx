import MenuPhoto from './MenuPhoto';
import type { CafeMenuItem } from '@/types';
import styles from './MenuExplorer.module.css';

export default function MenuCard({ item, eager = false }: { item: CafeMenuItem; eager?: boolean }) {
  return <article id={item.id} className={styles.dish}>
    <MenuPhoto item={item} eager={eager} />
    <div className={styles.copy}>
      <div className={styles.title}>
        <h3>{item.name}</h3>
        {!item.portions && <strong>₹{item.price} <small>each</small></strong>}
      </div>
      <span lang="ml">{item.malayalam}</span>
      <p>{item.description}</p>
      {item.portions && (
        <dl className={styles.portions}>
          <div><dt>Half</dt><dd><strong>₹{item.portions.half}</strong></dd></div>
          <div><dt>Full</dt><dd><strong>₹{item.portions.full}</strong></dd></div>
        </dl>
      )}
    </div>
  </article>;
}
