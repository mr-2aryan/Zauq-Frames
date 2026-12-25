import { useId } from 'react';
import { Chip } from '@/components/ui';
import { STYLE_LABELS } from '@/utils/frames';
import { formatPrice } from '@/utils/formatPrice';
import styles from './Choice.module.css';

/**
 * The slim standard frame, or a deep box frame for a fixed amount more on any size.
 * @param {{ options: Array<{ id: string, extra: number }>, value: string, currency: string, onChange: (value: string) => void }} props
 */
export function StyleToggle({ options, value, currency, onChange }) {
  const nameId = useId();
  const extra = Math.max(0, ...options.map((option) => option.extra));
  return (
    <div className={styles.row}>
      <span id={nameId} className={styles.name}>
        Frame type {extra > 0 && <span>Box +{formatPrice(extra, currency)}</span>}
      </span>
      <div role="group" aria-labelledby={nameId} className={styles.options}>
        {options.map(({ id }) => (
          <Chip key={id} shape="tile" selected={id === value} onClick={() => onChange(id)} className={styles.option}>
            {STYLE_LABELS[id] ?? id}
          </Chip>
        ))}
      </div>
    </div>
  );
}
