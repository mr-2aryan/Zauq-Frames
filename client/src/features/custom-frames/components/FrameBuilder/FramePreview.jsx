import { useId } from 'react';
import { ImageIcon } from '@/components/icons';
import { Badge } from '@/components/ui';
import { cn } from '@/utils/cn';
import { FINISHES, finishSuffix, formatOrientation, formatSizeLabel, matSuffix, mouldingScale } from '@/utils/frames';
import { getPreviewGeometry } from '../../utils/frameGeometry.js';
import styles from './FramePreview.module.css';

/**
 * Live, to-proportion preview of the frame.
 * Empty: a label that opens the file picker. With a photo: a draggable crop.
 *
 * @param {{
 *   size: { width: number, height: number },
 *   orientation: 'portrait' | 'landscape',
 *   finish?: string,
 *   style?: 'standard' | 'box',
 *   mat?: 'none' | 'white',
 *   photoUrl: string | null,
 *   crop: ReturnType<typeof import('../../hooks/useCropPosition.js').useCropPosition>,
 *   inputId: string,
 * }} props
 */
export function FramePreview({ size, orientation, finish = 'black', style = 'standard', mat = 'none', photoUrl, crop, inputId }) {
  const hintId = useId();
  const { width, aspectRatio } = getPreviewGeometry(size, orientation);
  const [across, down] = aspectRatio.split(' / ');
  // As wide as its size asks for, or as the room beside the steps allows (see the CSS).
  const frameStyle = { '--w': `${width}px`, '--ratio': across / down, aspectRatio, '--face': (FINISHES[finish] ?? FINISHES.black).face, '--edge': `${14 * mouldingScale(size, style)}px` };

  return (
    <div className={styles.stage}>
      <Badge className={styles.caption}>
        Live preview · {formatSizeLabel(size, { unit: true })} · {formatOrientation(orientation)}
        {finishSuffix(finish, style)}
        {matSuffix(mat)}
      </Badge>

      {photoUrl ? (
        <>
          <div
            role="group"
            aria-roledescription="adjustable photo"
            aria-label="Photo position in frame"
            aria-describedby={hintId}
            tabIndex={0}
            className={cn(styles.frame, styles.filled, mat === 'white' && styles.matted, style === 'box' && styles.boxed, crop.isDragging && styles.dragging)}
            style={frameStyle}
            {...crop.handlers}
          >
            <img
              src={photoUrl}
              alt="Your uploaded photo in the frame preview"
              draggable={false}
              className={styles.photo}
              style={{ objectPosition: `${crop.position.x}% ${crop.position.y}%` }}
            />
            {style === 'box' && <span className={styles.shade} aria-hidden="true" />}
          </div>
          <p id={hintId} className={styles.hint}>
            Drag the photo (or use the arrow keys) to adjust the crop
          </p>
        </>
      ) : (
        <label htmlFor={inputId} className={cn(styles.frame, styles.empty, mat === 'white' && styles.matted, style === 'box' && styles.boxed)} style={frameStyle}>
          <ImageIcon size={38} />
          <span className={styles.emptyTitle}>Your photo goes here</span>
          <span className={styles.emptyText}>Upload to see it framed</span>
          {style === 'box' && <span className={styles.shade} aria-hidden="true" />}
        </label>
      )}
    </div>
  );
}
