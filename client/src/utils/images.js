/**
 * Small copies of the shop's pictures. The server makes them on request at
 * /img/<width>/images/… and /img/<width>/media/… (server/src/modules/images).
 */

/** The widths the server makes. */
const WIDTHS = [160, 320, 480, 640, 900, 1200, 1600];
const RESIZABLE = /^\/(images|media)\/.+\.(jpe?g|png|webp)$/i;

export const isResizable = (src) => typeof src === 'string' && RESIZABLE.test(src);

/** One copy at a set width; anything that can't be resized keeps its own address. */
export const imageUrl = (src, width) => (isResizable(src) ? `/img/${width}${src}` : src);

/** Every width, for the browser to pick from. */
export const imageSet = (src) => WIDTHS.map((width) => `/img/${width}${src} ${width}w`).join(', ');
