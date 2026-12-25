import { Badge, Button, Price } from '@/components/ui';
import { frameName } from '@/utils/frames';
import styles from './OrderSummary.module.css';

/**
 * Price and "Add to cart" for the configured custom frame.
 * @param {{ size: import('@/services/framesApi').FrameSize, currency: string, finish: string, style?: string, mat?: string, percentOff: number, isSubmitting: boolean, error?: string, onAddToCart: () => void }} props
 */
export function OrderSummary({ size, currency, finish, style, mat = 'none', percentOff, isSubmitting, error, onAddToCart }) {
  return (
    <>
      <div className={styles.box}>
        <div className={styles.price}>
          <Price amount={size.salePrice} listAmount={size.price} currency={currency} size="lg" />
          {percentOff > 0 && <Badge tone="sale">Save {percentOff}%</Badge>}
        </div>
        <Button size="lg" onClick={onAddToCart} disabled={isSubmitting} aria-busy={isSubmitting} className={styles.button}>
          {isSubmitting ? 'Uploading photo…' : 'Add to cart'}
        </Button>
        <span className={styles.meta}>
          Includes a {frameName(finish, style).toLowerCase()}{mat === 'white' ? ' and a white mat' : ''} · ready to hang
        </span>
      </div>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </>
  );
}
