import { blogService } from '../blog/blog.service.js';
import { framesService } from '../frames/frames.service.js';
import { listProductsQuerySchema } from '../products/products.schema.js';
import { productsService } from '../products/products.service.js';
import { reviewsService } from '../reviews/reviews.service.js';

/**
 * The first data a page asks for, sent inside the page itself. The shop then shows
 * its content as soon as it starts, instead of waiting for another round trip per
 * request (which is what a slow connection feels most).
 *
 * Keys are the API addresses exactly as the shop requests them (see
 * client/src/services/apiClient.js); one that doesn't match is simply requested as usual.
 */

/** Page sizes and defaults as in the shop: FeaturedProducts.jsx and ShopPage.jsx. */
const HOME_PICKS = { sort: 'random', limit: 8 };
const SHOP_PAGE_SIZE = 12;

const queryString = (params) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) query.set(key, String(value));
  });
  return query.toString();
};

async function products(params) {
  const query = queryString(params);
  const { collection, ...options } = listProductsQuerySchema.parse(Object.fromEntries(new URLSearchParams(query)));
  return [`/products?${query}`, await productsService.list({ collections: collection, ...options })];
}

/** @returns {Promise<Array<[string, unknown]>>} */
async function forPage(pathname, query) {
  if (pathname === '/') return [await products(HOME_PICKS)];

  const collection = pathname.match(/^\/collections\/([a-z0-9-]+)$/)?.[1];
  if (collection || pathname === '/shop') {
    const picked = collection ?? String(query.category ?? '').split(',').filter(Boolean).join(',');
    const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1);
    return [await products({ collection: picked, q: query.q, sort: query.sort ?? 'featured', limit: SHOP_PAGE_SIZE, page })];
  }

  const product = pathname.match(/^\/products\/([a-z0-9-]+)$/)?.[1];
  if (product) {
    return [
      [`/products/${product}`, await productsService.getBySlug(product)],
      [`/products/${product}/reviews`, await reviewsService.list(product)],
    ];
  }

  if (pathname === '/blog') return [['/blog', await blogService.list()]];
  const post = pathname.match(/^\/blog\/([a-z0-9-]+)$/)?.[1];
  if (post) return [[`/blog/${post}`, await blogService.getBySlug(post)]];
  return [];
}

/** A data block for the page (not a script: nothing in it runs). */
export async function pageDataHtml(pathname, query = {}) {
  const [catalog, collections, page] = await Promise.all([
    framesService.getCatalog(),
    productsService.listCollections(),
    // Whatever is wrong with the page's own request, the shop asks again and shows it properly.
    forPage(pathname, query).catch(() => []),
  ]);
  const data = Object.fromEntries([['/frames/catalog', catalog], ['/collections', collections], ...page]);
  return `<script type="application/json" id="page-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}
