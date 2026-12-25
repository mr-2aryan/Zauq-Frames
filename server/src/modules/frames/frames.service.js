import { DEFAULT_FRAME_SETTINGS } from '../../db/seed.js';
import { settingsService } from '../settings/settings.service.js';
import { BOX_FRAME_EXTRA, BOX_FRAME_FINISHES, BOX_FRAME_MIN, FINISHES, FRAME_STYLES, MATS, ORIENTATIONS } from './frames.catalog.js';

/**
 * Frame sizes and prices, from the database (settings key 'frames', edited in the
 * admin). Kept in memory between changes; `invalidate()` after saving new settings.
 */
let cached = null;

async function settings() {
  cached ??= await settingsService.get('frames', DEFAULT_FRAME_SETTINGS);
  return cached;
}

/** List price that the promotion brings down to `salePrice`, in whole rupees. */
const listPriceFor = (salePrice, percentOff) => (percentOff > 0 ? Math.round((salePrice * 100) / (100 - percentOff)) : salePrice);

/** A size with its list `price` (struck through) and `salePrice` (what customers pay). */
const withPrices = (size, percentOff) => ({ ...size, price: listPriceFor(size.salePrice, percentOff) });

/** What a frame style adds to what customers pay, on any size. */
const styleExtra = (style, { boxFrameExtra = BOX_FRAME_EXTRA }) => (style === 'box' ? boxFrameExtra : 0);

export const framesService = {
  async getCatalog() {
    const stored = await settings();
    const { currency, deliveryFee, finish, promotion, sizes } = stored;
    return {
      currency,
      deliveryFee,
      finish,
      finishes: FINISHES,
      styles: FRAME_STYLES.map((id) => ({ id, extra: styleExtra(id, stored), finishes: id === 'box' ? BOX_FRAME_FINISHES : FINISHES, minSize: id === 'box' ? BOX_FRAME_MIN : null })),
      orientations: ORIENTATIONS,
      mats: MATS,
      promotion,
      sizes: sizes.map((size) => withPrices(size, promotion.percentOff)),
    };
  },

  /** A size with its prices, for the frame style chosen. */
  async findSizeById(id, style = 'standard') {
    const stored = await settings();
    const size = stored.sizes.find((option) => option.id === id);
    return size ? withPrices({ ...size, salePrice: size.salePrice + styleExtra(style, stored) }, stored.promotion.percentOff) : null;
  },

  /** The stored settings as they are (for the admin). */
  async getSettings() {
    return { boxFrameExtra: BOX_FRAME_EXTRA, ...structuredClone(await settings()) };
  },

  async saveSettings(next) {
    cached = await settingsService.set('frames', next);
    return structuredClone(cached);
  },

  invalidate() {
    cached = null;
  },
};
