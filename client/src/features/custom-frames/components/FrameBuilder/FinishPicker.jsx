import { useId } from 'react';
import { Chip } from '@/components/ui';
import { cn } from '@/utils/cn';
import { FINISHES } from '@/utils/frames';
import choice from './Choice.module.css';
import styles from './FinishPicker.module.css';

/**
 * The frame's colour, each shown as a corner of the moulding. The price is the same for all.
 * Colours the chosen frame type isn't made in (not in `available`) can't be picked.
 * @param {{ options: string[], available?: string[], value: string, onChange: (value: string) => void }} props
 */
export function FinishPicker({ options, available = options, value, onChange }) {
  const nameId = useId();
  return (
    <div className={choice.row}>
      <span id={nameId} className={choice.name}>
        Frame colour {available.length < options.length && <span>Box frames come in black only</span>}
      </span>
      <div role="group" aria-labelledby={nameId} className={choice.options}>
        {options.map((option) => (
          <Chip key={option} shape="tile" disabled={!available.includes(option)} selected={option === value} onClick={() => onChange(option)} className={cn(choice.option, styles.option)}>
            <span className={styles.corner} style={{ '--face': FINISHES[option]?.face }} aria-hidden="true" />
            {FINISHES[option]?.label ?? option}
          </Chip>
        ))}
      </div>
    </div>
  );
}
