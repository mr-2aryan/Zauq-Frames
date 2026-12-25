import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import sharp from 'sharp';
import { env, SERVER_ROOT } from '../../config/env.js';

/**
 * Small copies of the shop's pictures: /img/<width>/images/… and /img/<width>/media/….
 *
 * Each is made the first time it is asked for (WebP, never larger than the original)
 * and kept in server/.cache/img, so a phone downloads a 30 KB picture instead of the
 * 250 KB original. The cache can be deleted at any time; it fills up again.
 */

/** The only widths served, so the cache can't be filled with every possible size. Mirrored in client/src/utils/images.js. */
export const IMAGE_WIDTHS = Object.freeze([160, 320, 480, 640, 900, 1200, 1600]);
const WIDTHS = new Set(IMAGE_WIDTHS.map(String));
const CACHE_DIR = path.join(SERVER_ROOT, '.cache', 'img');
const TYPES = /\.(jpe?g|png|webp)$/i;

/** Where the originals are, and how long a browser may keep the copies. Uploaded files never change under the same name. */
const SOURCES = {
  images: { folders: [path.resolve(env.clientDistDir, '..', 'public', 'images'), path.join(env.clientDistDir, 'images')], cache: 'public, max-age=604800, stale-while-revalidate=2592000' },
  media: { folders: [path.join(env.storageDir, 'public')], cache: 'public, max-age=31536000, immutable' },
};

/** The original on disk (only inside its own folder), with its size and date. */
async function findOriginal({ folders }, name) {
  for (const folder of folders) {
    const file = path.resolve(folder, name);
    if (!file.startsWith(folder + path.sep)) return null;
    const stat = await fs.stat(file).catch(() => null);
    if (stat?.isFile()) return { file, version: `${stat.size}-${Math.round(stat.mtimeMs)}` };
  }
  return null;
}

/** Two at a time: a page of new pictures must not hold up the rest of the site. */
const MAX_AT_ONCE = 2;
let running = 0;
const queue = [];
async function inTurn(job) {
  if (running >= MAX_AT_ONCE) await new Promise((resolve) => queue.push(resolve));
  else running += 1;
  try {
    return await job();
  } finally {
    const next = queue.shift();
    // The place passes straight to the next in line, or is given back.
    if (next) next();
    else running -= 1;
  }
}

/** Copies being made right now, so two visitors asking for the same one share the work. */
const making = new Map();

function makeCopy(original, width, target) {
  if (!making.has(target)) {
    const job = inTurn(async () => {
      const data = await sharp(original).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: width <= 480 ? 76 : 80 }).toBuffer();
      // Written beside it first, so a half-written file is never served. No cache (a full disk) is not a reason to fail.
      const part = `${target}.${process.pid}.part`;
      await fs
        .mkdir(path.dirname(target), { recursive: true })
        .then(() => fs.writeFile(part, data))
        .then(() => fs.rename(part, target))
        .catch(() => {});
      return data;
    }).finally(() => making.delete(target));
    making.set(target, job);
  }
  return making.get(target);
}

const targetFor = (address, version, width) => path.join(CACHE_DIR, String(width), `${createHash('sha1').update(address).digest('hex')}-${version}.webp`);

/** The widths most screens ask for (tiles, thumbnails, product pages), made ahead of time. */
const USUAL_WIDTHS = [160, 480, 640, 900];

/**
 * Makes the usual copies of the shop's own pictures ahead of time, one after another, so
 * nobody waits for them after an update. Those already made are skipped: a restart costs nothing.
 */
export async function prepareImages() {
  const { folders } = SOURCES.images;
  for (const folder of folders) {
    const files = await fs.readdir(folder, { recursive: true }).catch(() => null);
    if (!files) continue;
    for (const name of files.map((entry) => entry.split(path.sep).join('/')).filter((entry) => TYPES.test(entry))) {
      const original = await findOriginal(SOURCES.images, name);
      if (!original) continue;
      for (const width of USUAL_WIDTHS) {
        const target = targetFor(`images/${name}`, original.version, width);
        if (await fs.stat(target).catch(() => null)) continue;
        await makeCopy(original.file, width, target).catch(() => {});
        // A pause between pictures leaves the processor to the visitors.
        await new Promise((resolve) => setTimeout(resolve, 40));
      }
    }
    return;
  }
}

export const imagesRouter = Router();

imagesRouter.get('/:width/:source/*name', async (req, res, next) => {
  const { width, source, name } = req.params;
  const from = Object.hasOwn(SOURCES, source) ? SOURCES[source] : null;
  const file = name.join('/');
  if (!WIDTHS.has(width) || !from || !TYPES.test(file)) return next();

  const original = await findOriginal(from, file);
  if (!original) return next();

  const target = targetFor(`${source}/${file}`, original.version, width);
  try {
    const data = (await fs.readFile(target).catch(() => null)) ?? (await makeCopy(original.file, Number(width), target));
    return res.type('webp').set('Cache-Control', from.cache).send(data);
  } catch {
    // Not readable as a picture: send the original's own address instead.
    return res.redirect(302, `/${source}/${name.map(encodeURIComponent).join('/')}`);
  }
});
