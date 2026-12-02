// Lists every media file under assets/ into src/asset-list.js.
// Run it after adding, renaming or removing an asset:  node tools/refresh-assets.mjs
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// node tools/refresh-assets.mjs            lists segment-7/assets
// node tools/refresh-assets.mjs stage-2    lists segment-7/stage-2/assets
const root = join(dirname(fileURLToPath(import.meta.url)), '..', process.argv[2] || '.');
const MEDIA = /\.(mp3|m4a|ogg|wav|webp|png|jpe?g|svg|mp4|webm)$/i;
const SKIP = new Set(['fonts']);

function walk(dir, out = []) {
  for (const name of readdirSync(join(root, dir)).sort()) {
    if (name.startsWith('.') || SKIP.has(name)) continue;
    const rel = `${dir}/${name}`;
    if (statSync(join(root, rel)).isDirectory()) walk(rel, out);
    else if (MEDIA.test(name)) out.push(rel);
  }
  return out;
}

const files = walk('assets');
const body = files.length ? `[\n${files.map((f) => `  ${JSON.stringify(f)},`).join('\n')}\n]` : '[]';
writeFileSync(
  join(root, 'src/asset-list.js'),
  `// Written by tools/refresh-assets.mjs. Do not edit by hand.\nexport const FILES = ${body};\n`,
);
console.log(`${files.length} asset file(s) listed in src/asset-list.js`);
files.forEach((f) => console.log('  ' + f));
