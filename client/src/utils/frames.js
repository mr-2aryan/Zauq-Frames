/**
 * `8 × 10` or, with `unit`, `8 × 10 in`.
 * @param {{ width: number, height: number }} size
 */
export function formatSizeLabel({ width, height }, { unit = false } = {}) {
  return `${width} × ${height}${unit ? ' in' : ''}`;
}

/**
 * A size as it hangs: landscape pieces are wider than tall (18 × 24 → 24 × 18).
 * @param {{ width: number, height: number }} size
 * @param {'portrait' | 'landscape'} [orientation]
 */
export const orientSize = (size, orientation = 'portrait') =>
  orientation === 'landscape' ? { ...size, width: size.height, height: size.width } : size;

/** Mat choices, as shown to customers. */
export const MAT_LABELS = Object.freeze({ none: 'No mat', white: 'White mat' });

/**
 * How much thicker the frame itself is than on the smaller sizes: big frames
 * carry a wider moulding (24 × 36 one and a half times, 36 × 48 twice). Box
 * frames are the same on every size.
 * @param {{ width: number, height: number }} size
 * @param {string} [style]
 */
export function mouldingScale({ width, height }, style = 'standard') {
  // A box frame has a slim face on every size; its depth does the work.
  if (style === 'box') return 0.55;
  const long = Math.max(width, height);
  if (long >= 48) return 2;
  return long >= 36 ? 1.5 : 1;
}

/** " · White mat" when a line has a mat, so it can follow a size and orientation. */
export const matSuffix = (mat) => (mat === 'white' ? ' · White mat' : '');

/**
 * Frame colours, by the name stored on an order. `face` is the moulding as it catches
 * the light (a CSS gradient from tokens.css), for swatches and previews.
 */
export const FINISHES = Object.freeze({
  black: { label: 'Black', face: 'var(--finish-black)', hint: 'A clean, modern edge that suits every photo.' },
  'dark brown': { label: 'Dark brown', face: 'var(--finish-brown)', hint: 'Warm and classic, lovely with family photos.' },
  'golden gloss': { label: 'Golden gloss', face: 'var(--finish-gold)', hint: 'A soft gold sheen for weddings and calligraphy.' },
});

/** "Dark brown frame" or "Dark brown box frame". */
export const frameName = (finish, style) => `${FINISHES[finish]?.label ?? finish.charAt(0).toUpperCase() + finish.slice(1)} ${style === 'box' ? 'box ' : ''}frame`;

/** " · Dark brown frame", so it can follow a size and orientation. */
export const finishSuffix = (finish, style) => (finish ? ` · ${frameName(finish, style)}` : '');

/** Frame styles, as shown to customers: the slim standard frame, or a deep box frame. */
export const STYLE_LABELS = Object.freeze({ standard: 'Standard', box: 'Box frame' });

/** `'portrait'` → `'Portrait'` */
export const formatOrientation = (orientation) => orientation.charAt(0).toUpperCase() + orientation.slice(1);

/** Size in centimetres, rounded: `20 × 25 cm`. */
export const formatSizeCm = ({ width, height }) => `${Math.round(width * 2.54)} × ${Math.round(height * 2.54)} cm`;
