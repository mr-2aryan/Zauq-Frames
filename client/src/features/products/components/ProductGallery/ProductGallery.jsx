import { useState } from 'react';
import { Img } from '@/components/ui';
import { cn } from '@/utils/cn';
import styles from './ProductGallery.module.css';

/**
 * Main image with selectable thumbnails.
 * @param {{ images: string[], name: string, orientation?: 'portrait' | 'landscape', badge?: string | null }} props
 */
export function ProductGallery({ images, name, orientation = 'portrait' }) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  return (
    <div className={cn(styles.gallery, orientation === 'landscape' && styles.landscape)}>
      <div className={styles.main}>
        <Img src={current} sizes="(max-width: 860px) 100vw, 650px" loading="eager" fetchPriority="high" alt={`${name} — image ${active + 1} of ${images.length}`} className={styles.image} />
      </div>
      {images.length > 1 && (
        <div className={styles.thumbs} role="group" aria-label="Product images">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              className={cn(styles.thumb, index === active && styles.thumbActive)}
              aria-label={`Show image ${index + 1}`}
              aria-pressed={index === active}
              onClick={() => setActive(index)}
            >
              <Img src={image} sizes="110px" alt="" className={styles.image} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
