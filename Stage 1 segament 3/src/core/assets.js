// Local asset resolution (no CDN, no backend).
// Production files dropped into src/assets/art and src/assets/audio are
// picked up automatically at build time by filename. Anything missing falls
// back to a labelled placeholder (art) or the development voice (audio).

const artFiles = import.meta.glob('../assets/art/*.{png,webp,jpg,jpeg,svg,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const placeholderFiles = import.meta.glob('../assets/placeholders/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
});
const audioFiles = import.meta.glob('../assets/audio/*.{mp3,m4a,ogg,wav,webm}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const byName = (files) => {
  const map = {};
  for (const [path, url] of Object.entries(files)) {
    const name = path.split('/').pop().replace(/\.[^.]+$/, '');
    map[name] = url;
  }
  return map;
};

const art = byName(artFiles);
const placeholders = byName(placeholderFiles);

export const audioSources = byName(audioFiles);
export const cueSources = byName(import.meta.glob('../assets/audio/*.json', { eager:true, query:'?url', import:'default' }));

export function resolveArt(name) {
  if (art[name]) return { url: art[name], placeholder: false };
  return { url: placeholders[name] || '', placeholder: true };
}

export function missingArt(names) {
  return names.filter((n) => !art[n]);
}
