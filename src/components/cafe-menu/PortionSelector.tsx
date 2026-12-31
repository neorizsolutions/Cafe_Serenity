import styles from './MenuExplorer.module.css';

type Size = 'half' | 'full';

export default function PortionSelector({ name, portions, selected, onSelect }: {
  name: string; portions: Record<Size, number>; selected: Size; onSelect: (size: Size) => void;
}) {
  return <div className={styles.portions} role="group" aria-label={`Portion size for ${name}`}>
    {(['half', 'full'] as const).map(size =>
      <button key={size} type="button" aria-pressed={selected === size} onClick={() => onSelect(size)}>
        {size === 'half' ? 'Half' : 'Full'} ₹{portions[size]}
      </button>)}
  </div>;
}
