import { useId } from 'react';
import { Chip } from '@/components/ui';
import { formatSizeLabel } from '@/utils/frames';
import { formatPrice } from '@/utils/formatPrice';
import { cn } from '@/utils/cn';
import choice from './Choice.module.css';
import styles from './SizePicker.module.css';

/**
 * Grid of size tiles with prices. Sizes marked `unavailable` can't be picked; `note` says why.
 * @param {{ sizes: Array<import('@/services/framesApi').FrameSize & { unavailable?: boolean }>, note?: string, selectedId: string, currency: string, onSelect: (id: string) => void }} props
 */
export function SizePicker({ sizes, note, selectedId, currency, onSelect }) {
  const nameId = useId();
  return (
    <div className={choice.row}>
      <span id={nameId} className={choice.name}>
        Size <span>{note ?? 'inches'}</span>
      </span>
      <div role="group" aria-labelledby={nameId} className={cn(choice.options, styles.grid)}>
        {sizes.map((size) => (
          <Chip key={size.id} shape="tile" disabled={size.unavailable} selected={size.id === selectedId} onClick={() => onSelect(size.id)} className={cn(choice.option, styles.size)}>
            <span className={styles.label}>{formatSizeLabel(size)}</span>
            <span className={styles.price}>{formatPrice(size.salePrice, currency)}</span>
          </Chip>
        ))}
      </div>
    </div>
  );
}
