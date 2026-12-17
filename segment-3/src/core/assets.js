// Local media, found by filename (no CDN, no backend, no build tool).
// The lists of files live in manifest.js; run `node tools/refresh-file-lists.mjs`
// after adding, removing or renaming a picture or an audio file.
import { FILES, urls } from './manifest.js';

const art = urls('art', 'art/');
const placeholders = urls('placeholders', 'placeholders/');

export const audioSources = urls('audio', 'audio/');
// the talking scene videos: { clip id: URL } (their sound is the line)
export const videoSources = urls('video', 'video/');
export const cueSources = urls('cues', 'audio/');

export function resolveArt(name) {
  if (art[name]) return { url: art[name], placeholder: false };
  return { url: placeholders[name] || '', placeholder: true };
}

export function missingArt(names) {
  return names.filter((n) => !art[n]);
}
export { FILES };
