// Which production files exist. The player only ever requests a file that is
// in this list, so a missing asset means "use the fallback", never a broken request.
// The list (asset-list.js) is rewritten by: node tools/refresh-assets.mjs

import { FILES } from './asset-list.js';

export const AUDIO_EXT = ['mp3', 'm4a', 'ogg', 'wav'];
export const IMAGE_EXT = ['webp', 'png', 'jpg', 'svg'];
export const VIDEO_EXT = ['mp4', 'webm'];

const have = new Set(FILES);

/** Full URL of the first existing file "base.ext", or null. */
export function findAsset(base, exts) {
  for (const ext of exts) {
    const path = `${base}.${ext}`;
    if (have.has(path)) return new URL(`../${path}`, import.meta.url).href;
  }
  return null;
}

export const assetCount = () => have.size;
