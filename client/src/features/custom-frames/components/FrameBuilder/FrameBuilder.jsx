import { useEffect, useId, useState } from 'react';
import { FINISHES, formatSizeLabel } from '@/utils/frames';
import { clearHandedOffPhoto, onPhotoHandedOff, peekHandedOffPhoto } from '../../data/photoHandoff.js';
import { useAddCustomFrame } from '../../hooks/useAddCustomFrame.js';
import { useCropPosition } from '../../hooks/useCropPosition.js';
import { usePhotoFile } from '../../hooks/usePhotoFile.js';
import { BuilderStep } from './BuilderStep.jsx';
import { FinishPicker } from './FinishPicker.jsx';
import { FramePreview } from './FramePreview.jsx';
import { OrderSummary } from './OrderSummary.jsx';
import { MatToggle } from './MatToggle.jsx';
import { OrientationToggle } from './OrientationToggle.jsx';
import { PhotoDropzone } from './PhotoDropzone.jsx';
import { SizePicker } from './SizePicker.jsx';
import { StyleToggle } from './StyleToggle.jsx';
import styles from './FrameBuilder.module.css';

/** A size with a frame style's extra added, and its "before" price worked out the way the API does. */
const withExtra = (size, extra, percentOff) => {
  const salePrice = size.salePrice + extra;
  return { ...size, salePrice, price: percentOff > 0 ? Math.round((salePrice * 100) / (100 - percentOff)) : salePrice };
};

/**
 * Interactive custom-frame configurator: live preview on the left, the three
 * ordering steps on the right. On a computer it all fits on one screen, from
 * the photo to "Add to cart", so keep the steps compact.
 *
 * @param {{ catalog: import('@/services/framesApi').FrameCatalog }} props
 */
export function FrameBuilder({ catalog }) {
  const { sizes, currency, orientations, promotion } = catalog;
  const finishes = catalog.finishes ?? Object.keys(FINISHES);
  const styleOptions = catalog.styles ?? [{ id: 'standard', extra: 0 }];
  const inputId = useId();

  // A photo previewed on the home page arrives with its size and orientation.
  const [sizeId, setSizeId] = useState(() => {
    const handoff = peekHandedOffPhoto();
    return handoff && sizes.some((option) => option.id === handoff.sizeId) ? handoff.sizeId : sizes[0]?.id;
  });
  const [orientation, setOrientation] = useState(() => peekHandedOffPhoto()?.orientation ?? orientations[0] ?? 'portrait');
  const [pickedFinish, setFinish] = useState(finishes[0]);
  const [style, setStyle] = useState('standard');
  const [mat, setMat] = useState('none');
  const photo = usePhotoFile();
  const crop = useCropPosition(photo.previewUrl);
  const { addCustomFrame, isSubmitting, error: orderError, clearError } = useAddCustomFrame();

  const { select: selectPhoto } = photo;
  const { presetNextPosition } = crop;
  useEffect(() => {
    // A photo handed over while the builder is already on screen (the hero above it).
    const unsubscribe = onPhotoHandedOff((choice) => {
      if (choice.sizeId && sizes.some((option) => option.id === choice.sizeId)) setSizeId(choice.sizeId);
      if (choice.orientation) setOrientation(choice.orientation);
      if (choice.crop) presetNextPosition(choice.crop);
      selectPhoto(choice.file);
      clearHandedOffPhoto();
    });

    const handoff = peekHandedOffPhoto();
    if (!handoff) return unsubscribe;
    // Keep the photo exactly where it was placed on the home page.
    if (handoff.crop) presetNextPosition(handoff.crop);
    selectPhoto(handoff.file);
    // Cleared on the next tick, so React's development double-mount picks it up too.
    const timer = window.setTimeout(clearHandedOffPhoto, 0);
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [selectPhoto, presetNextPosition, sizes]);

  // A box frame costs the same amount more on any size, so the prices shown include it.
  const frameStyle = styleOptions.find((option) => option.id === style);
  const extra = frameStyle?.extra ?? 0;
  // Box frames come in black only; the colour picked before is kept for going back to a standard frame.
  const available = frameStyle?.finishes ?? finishes;
  const finish = available.includes(pickedFinish) ? pickedFinish : available[0];
  // Box frames start at 12 × 16: smaller sizes can't be picked, and the size picked before is kept too.
  const { minSize } = frameStyle ?? {};
  const isMade = (option) => !minSize || (option.width >= minSize.width && option.height >= minSize.height);
  const pricedSizes = sizes.map((option) => ({ ...(extra && isMade(option) ? withExtra(option, extra, promotion.percentOff) : option), unavailable: !isMade(option) }));
  const madeSizes = pricedSizes.filter((option) => !option.unavailable);
  const size = madeSizes.find((option) => option.id === sizeId) ?? madeSizes[0] ?? pricedSizes[0];

  const handleSelectPhoto = (file) => {
    if (photo.select(file)) clearError();
  };

  const handleAddToCart = () => addCustomFrame({ file: photo.file, size, orientation, finish, style, mat, crop: crop.position, currency });

  return (
    <div className={styles.workspace}>
      <FramePreview size={size} orientation={orientation} finish={finish} style={style} mat={mat} photoUrl={photo.previewUrl} crop={crop} inputId={inputId} />

      <div className={styles.controls}>
        <BuilderStep number={1} title="Upload your photo">
          <PhotoDropzone inputId={inputId} fileName={photo.file?.name} error={photo.error} onSelect={handleSelectPhoto} onRemove={photo.clear} />
        </BuilderStep>

        <BuilderStep number={2} title="Choose your size and frame" as="fieldset">
          <div className={styles.choices}>
            <SizePicker sizes={pricedSizes} note={minSize ? `Box frames start at ${formatSizeLabel(minSize)}` : undefined} selectedId={size.id} currency={currency} onSelect={setSizeId} />
            <FinishPicker options={finishes} available={available} value={finish} onChange={setFinish} />
            <div className={styles.trio}>
              <StyleToggle options={styleOptions} value={style} currency={currency} onChange={setStyle} />
              <OrientationToggle options={orientations} value={orientation} onChange={setOrientation} />
              <MatToggle options={catalog.mats ?? ['none', 'white']} value={mat} onChange={setMat} />
            </div>
          </div>
        </BuilderStep>

        <BuilderStep number={3} title="Add to cart">
          <OrderSummary
            size={size}
            currency={currency}
            finish={finish}
            style={style}
            mat={mat}
            percentOff={promotion.percentOff}
            isSubmitting={isSubmitting}
            error={orderError}
            onAddToCart={handleAddToCart}
          />
        </BuilderStep>

        <p className={styles.note}>We check every photo and contact you before printing if anything needs attention.</p>
      </div>
    </div>
  );
}
