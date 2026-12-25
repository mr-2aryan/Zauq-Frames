import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../../config/env.js';

/**
 * Each page of the shop has its own small script and stylesheet. Naming them in the
 * page lets the browser fetch them together with the main ones, instead of finding out
 * about them only once the main script runs. The names come from the build's manifest.
 */

/** Which page component shows an address (client/src/app/router.jsx). Others load theirs as usual. */
const PAGES = [
  [/^\/$/, 'HomePage'],
  [/^\/(shop|collections\/[^/]+)$/, 'ShopPage'],
  [/^\/products\/[^/]+$/, 'ProductPage'],
  [/^\/custom-frames$/, 'CustomFramesPage'],
  [/^\/sizes$/, 'SizesPage'],
  [/^\/blog$/, 'BlogPage'],
  [/^\/blog\/[^/]+$/, 'BlogPostPage'],
  [/^\/cart$/, 'CartPage'],
  [/^\/checkout$/, 'CheckoutPage'],
  [/^\/about$/, 'AboutPage'],
  [/^\/contact$/, 'ContactPage'],
  [/^\/help$/, 'FaqPage'],
];

/** Read once; a deploy restarts the server. No manifest (an older build) = nothing to add. */
let manifest = null;
const readManifest = async () => (manifest ??= JSON.parse(await fs.readFile(path.join(env.clientDistDir, '.vite', 'manifest.json'), 'utf8').catch(() => '{}')));

/** A page's own files and those it shares with others, in the order they must load; the main bundle is in the page already. */
function collect(files, key, found = { js: new Set(), css: new Set() }, seen = new Set()) {
  const chunk = files[key];
  if (!chunk || chunk.isEntry || seen.has(key)) return found;
  seen.add(key);
  (chunk.imports ?? []).forEach((name) => collect(files, name, found, seen));
  found.js.add(chunk.file);
  (chunk.css ?? []).forEach((name) => found.css.add(name));
  return found;
}

/** @returns {Promise<{ head: string, styles: string }>} */
export async function pageAssets(pathname) {
  const page = PAGES.find(([pattern]) => pattern.test(pathname))?.[1];
  if (!page) return { head: '', styles: '' };
  const { js, css } = collect(await readManifest(), `src/pages/${page}.jsx`);
  return {
    head: [...js].map((file) => `<link rel="modulepreload" crossorigin href="/${file}">`).join(''),
    styles: [...css].map((file) => `<link rel="stylesheet" crossorigin href="/${file}">`).join(''),
  };
}
