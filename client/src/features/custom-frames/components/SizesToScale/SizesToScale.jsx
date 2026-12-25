import { useId } from 'react';
import { Panel, Section, SectionHeader } from '@/components/ui';
import { useCatalog } from '@/context/catalog/useCatalog';
import { countWord } from '@/utils/countWord';
import { formatSizeLabel, mouldingScale } from '@/utils/frames';
import { formatPrice } from '@/utils/formatPrice';
import styles from './SizesToScale.module.css';

/** The narrowest column, in inches of the drawing: room for the text under a small frame. */
const MIN_COLUMN = 18;

/** Every frame size drawn at the same scale: side by side, or one under another on small screens. */
export function SizesToScale() {
  const headingId = useId();
  const { status, catalog } = useCatalog();
  if (status !== 'success') return null;
  const { sizes } = catalog;
  const scale = {
    // Every frame stands on the same line, however long its text below.
    '--tallest': Math.max(...sizes.map((size) => size.height)),
    '--widest': Math.max(...sizes.map((size) => size.width)),
    // One row for all of them: wider columns for the wider frames.
    '--columns': sizes.map((size) => `minmax(0, ${Math.max(size.width, MIN_COLUMN)}fr)`).join(' '),
  };

  return (
    <Section aria-labelledby={headingId}>
      <SectionHeader id={headingId} title={`${countWord(sizes.length, { capital: true })} sizes, to scale`} description="Every frame is cut to order. Here they are side by side, drawn to the same scale." />
      <Panel tone="surface" className={styles.panel}>
        <ul className={styles.sizes} style={scale}>
          {sizes.map((size, index) => (
            <li key={size.id} className={styles.size} data-reveal="fade-up" style={{ '--reveal-delay': `${index * 80}ms` }}>
              <div aria-hidden="true" className={styles.stand}>
                <div className={styles.swatch} style={{ '--w': size.width, '--h': size.height, '--edge': mouldingScale(size) }}></div>
              </div>
              <span className={styles.label}>{formatSizeLabel(size, { unit: true })}</span>
              <span className={styles.price}>
                <strong>{formatPrice(size.salePrice, catalog.currency)}</strong>
                {size.salePrice < size.price && <s>{formatPrice(size.price, catalog.currency)}</s>}
              </span>
              <p className={styles.use}>{size.description}</p>
            </li>
          ))}
        </ul>
      </Panel>
    </Section>
  );
}
