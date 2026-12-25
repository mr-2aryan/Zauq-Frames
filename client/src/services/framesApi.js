import { apiRequest } from './apiClient.js';

/**
 * @typedef {{ id: string, width: number, height: number, price: number, salePrice: number, description: string }} FrameSize
 * @typedef {{
 *   currency: string, deliveryFee: number, finish: string, finishes?: string[], styles?: Array<{ id: string, extra: number, finishes?: string[], minSize?: { width: number, height: number } | null }>, orientations: string[], mats?: string[],
 *   promotion: { percentOff: number, label: string }, sizes: FrameSize[],
 * }} FrameCatalog
 */

/** @returns {Promise<FrameCatalog>} */
export const getFrameCatalog = ({ signal } = {}) => apiRequest('/frames/catalog', { signal });
