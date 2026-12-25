import { useState } from 'react';
import { imageSet, imageUrl, isResizable } from '@/utils/images';

/**
 * A picture, downloaded at about the size it is shown. Give `sizes` as for an
 * `<img>`: how wide it appears, e.g. `(max-width: 640px) 50vw, 320px`.
 *
 * Loads when it comes near the screen; pass `loading="eager"` for pictures at the top
 * of a page. If the small copies can't be had, the original is shown. Addresses that
 * aren't the shop's own pictures (a photo just uploaded) are used as they are.
 *
 * @param {{ src: string, sizes: string, alt: string } & import('react').ImgHTMLAttributes<HTMLImageElement>} props
 */
export function Img({ src, sizes, alt, onError, ...rest }) {
  const [failed, setFailed] = useState(null);
  const small = isResizable(src) && failed !== src;

  // `src` comes last: a browser starts loading the moment it is set, whatever follows.
  return (
    <img
      alt={alt}
      loading="lazy"
      decoding="async"
      {...rest}
      onError={small ? () => setFailed(src) : onError}
      sizes={small ? sizes : undefined}
      srcSet={small ? imageSet(src) : undefined}
      src={small ? imageUrl(src, 640) : src}
    />
  );
}
