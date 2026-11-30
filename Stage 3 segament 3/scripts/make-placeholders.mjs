// Generates the PLACEHOLDER illustration layers in src/assets/placeholders.
// These are simple stand-ins drawn in the activity palette. They are NOT the
// final artwork: supply the production layers listed in ASSETS.md instead.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), '../src/assets/placeholders');
mkdirSync(out, { recursive: true });
const save = (name, w, h, body) =>
  writeFileSync(
    join(out, `${name}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><!-- PLACEHOLDER: replace with production art (see ASSETS.md) -->${body}</svg>\n`,
  );

const SKIN = '#f6c19a';
const SKIN_D = '#e39a72';
const INK = '#3b2a26';

// ---------- characters (300 x 420, feet cropped at the bottom edge) ----------
function face({ look = 1, mouth = 'smile', moustache = false }) {
  const dx = look * 6;
  const m =
    mouth === 'worried'
      ? `<ellipse cx="${152 + dx}" cy="196" rx="9" ry="11" fill="#8a3b3b"/>`
      : `<path d="M${128 + dx} 186 Q${152 + dx} 214 ${176 + dx} 186 Z" fill="#8a3b3b"/><path d="M${134 + dx} 188 Q${152 + dx} 196 ${170 + dx} 188 Z" fill="#fff"/>`;
  const brows =
    mouth === 'worried'
      ? `<path d="M108 118 q16 -12 30 -2 M170 116 q14 -10 30 2" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`
      : `<path d="M108 116 q15 -9 30 0 M170 116 q15 -9 30 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  return `${brows}
  <ellipse cx="${124 + dx}" cy="150" rx="13" ry="16" fill="${INK}"/><circle cx="${128 + dx}" cy="144" r="5" fill="#fff"/>
  <ellipse cx="${184 + dx}" cy="150" rx="13" ry="16" fill="${INK}"/><circle cx="${188 + dx}" cy="144" r="5" fill="#fff"/>
  <circle cx="98" cy="178" r="12" fill="#f4a38c" opacity=".55"/><circle cx="208" cy="178" r="12" fill="#f4a38c" opacity=".55"/>
  <path d="M${150 + dx} 164 q8 8 0 12" stroke="${SKIN_D}" stroke-width="4" fill="none" stroke-linecap="round"/>
  ${moustache ? `<path d="M${118 + dx} 182 q18 -16 34 -2 q16 -14 34 2 q-18 12 -34 2 q-16 10 -34 -2Z" fill="${INK}"/>` : ''}
  ${moustache ? `<path d="M${136 + dx} 196 Q${152 + dx} 212 ${168 + dx} 196 Z" fill="#8a3b3b"/>` : m}`;
}

function girl({ hoodie = '#9b62c4', hoodieD = '#7d49a8', hair = '#5a3626', band = '#f7b731', look = 1, prop = 'none', mouth = 'smile', ponytail = false }) {
  const backpack =
    prop === 'backpack'
      ? `<rect x="52" y="262" width="196" height="150" rx="40" fill="#f2b632"/><rect x="52" y="262" width="196" height="150" rx="40" fill="none" stroke="#d99a1c" stroke-width="6"/>`
      : '';
  const straps = prop === 'backpack' ? `<rect x="96" y="262" width="16" height="120" rx="8" fill="#d99a1c"/><rect x="188" y="262" width="16" height="120" rx="8" fill="#d99a1c"/>` : '';
  const arms =
    prop === 'phone'
      ? `<path d="M222 316 Q262 300 232 214" stroke="${hoodie}" stroke-width="40" fill="none" stroke-linecap="round"/>
         <rect x="212" y="128" width="30" height="78" rx="9" fill="#4b3f8f" transform="rotate(8 227 167)"/>
         <circle cx="232" cy="204" r="19" fill="${SKIN}"/>
         <path d="M78 312 Q46 336 40 366" stroke="${hoodie}" stroke-width="40" fill="none" stroke-linecap="round"/><circle cx="36" cy="372" r="19" fill="${SKIN}"/>`
      : `<path d="M222 312 Q256 330 268 344" stroke="${hoodie}" stroke-width="40" fill="none" stroke-linecap="round"/><ellipse cx="278" cy="348" rx="22" ry="15" fill="${SKIN}" transform="rotate(-18 278 348)"/>
         <path d="M78 312 Q46 336 40 366" stroke="${hoodie}" stroke-width="40" fill="none" stroke-linecap="round"/><circle cx="36" cy="372" r="19" fill="${SKIN}"/>`;
  return `${backpack}
  ${ponytail ? `<ellipse cx="62" cy="190" rx="26" ry="62" fill="${hair}" transform="rotate(14 62 190)"/>` : ''}
  <path d="M48 150 Q48 44 150 44 Q252 44 252 150 L${ponytail ? '248 200' : '258 268'} Q150 ${ponytail ? 250 : 300} ${ponytail ? '52 200' : '42 268'} Z" fill="${hair}"/>
  <path d="M66 420 V318 Q66 262 150 262 Q234 262 234 318 V420 Z" fill="${hoodie}"/>
  <path d="M126 264 h48 v156 h-48 Z" fill="#fbeef2"/>
  <path d="M110 262 Q150 300 190 262 Q150 282 110 262Z" fill="${hoodieD}"/>
  <path d="M124 290 v52 M176 290 v52" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  ${straps}
  <rect x="132" y="226" width="36" height="46" rx="12" fill="${SKIN}"/>
  <circle cx="66" cy="160" r="16" fill="${SKIN}"/><circle cx="234" cy="160" r="16" fill="${SKIN}"/>
  <circle cx="150" cy="152" r="88" fill="${SKIN}"/>
  <path d="M60 150 Q56 60 150 58 Q244 60 240 150 Q224 96 176 84 Q150 126 96 124 Q72 124 60 150Z" fill="${hair}"/>
  <path d="M70 106 Q150 22 230 106" stroke="${band}" stroke-width="15" fill="none" stroke-linecap="round"/>
  ${face({ look, mouth })}
  ${arms}`;
}

function man({ shirt, shirtD, cap, capBand, apron = null, look = -1, bag = false, hat = 'peaked' }) {
  const capArt =
    hat === 'peaked'
      ? `<path d="M62 104 Q64 40 150 38 Q236 40 238 104 Z" fill="${cap}"/><rect x="60" y="92" width="180" height="20" rx="8" fill="${capBand}"/><path d="M40 112 Q96 96 168 112 Q104 132 40 112Z" fill="${cap}"/>`
      : `<path d="M64 108 Q60 34 150 34 Q240 34 236 108 Z" fill="${cap}"/><rect x="60" y="96" width="180" height="18" rx="9" fill="${capBand}"/>`;
  return `
  <path d="M52 420 V322 Q52 262 150 262 Q248 262 248 322 V420 Z" fill="${shirt}"/>
  <path d="M112 262 L150 300 L188 262 Q150 276 112 262Z" fill="${shirtD}"/>
  ${apron ? `<path d="M96 300 h108 v120 h-108 Z" fill="${apron}"/><path d="M96 300 L118 262 M204 300 L182 262" stroke="${apron}" stroke-width="12"/>` : `<path d="M150 300 v120" stroke="${shirtD}" stroke-width="4"/><circle cx="150" cy="326" r="4" fill="${shirtD}"/><circle cx="150" cy="362" r="4" fill="${shirtD}"/>`}
  ${bag ? `<path d="M212 268 L96 404" stroke="#4a3b36" stroke-width="12" stroke-linecap="round"/><rect x="60" y="372" width="76" height="48" rx="10" fill="#4a3b36"/>` : ''}
  <rect x="130" y="226" width="40" height="46" rx="12" fill="${SKIN_D}"/>
  <circle cx="64" cy="160" r="16" fill="${SKIN_D}"/><circle cx="236" cy="160" r="16" fill="${SKIN_D}"/>
  <circle cx="150" cy="152" r="88" fill="#eeb088"/>
  <path d="M62 150 Q62 110 76 100 L76 150Z M238 150 Q238 110 224 100 L224 150Z" fill="${INK}"/>
  ${capArt}
  ${face({ look, moustache: true })}
  <path d="M74 314 Q36 322 22 304" stroke="${shirt}" stroke-width="42" fill="none" stroke-linecap="round"/><ellipse cx="14" cy="298" rx="22" ry="15" fill="#eeb088" transform="rotate(24 14 298)"/>
  <path d="M226 314 Q256 344 250 380" stroke="${shirt}" stroke-width="42" fill="none" stroke-linecap="round"/><circle cx="248" cy="388" r="19" fill="#eeb088"/>`;
}

save('narrator', 300, 420, girl({ look: 1 }));
save('learner-bus', 300, 420, girl({ look: 1, prop: 'backpack' }));
save('learner-market', 300, 420, girl({ look: 1, prop: 'backpack' }));
save('learner-phone', 300, 420, girl({ look: 1, prop: 'phone', mouth: 'worried' }));
save('friend', 300, 420, girl({ hoodie: '#4f8fd6', hoodieD: '#3a71b3', hair: '#2e2230', band: '#ef7a9b', look: -1, prop: 'phone', ponytail: true }));
save('conductor', 300, 420, man({ shirt: '#a9b0ee', shirtD: '#8088d6', cap: '#343a78', capBand: '#f7b731', bag: true }));
save('shopkeeper', 300, 420, man({ shirt: '#f6ecd9', shirtD: '#dccdb0', cap: '#f3e6c8', capBand: '#e2d2ac', apron: '#8a5a3c', hat: 'round' }));

// ---------- backgrounds (1600 x 900) ----------
save(
  'bg-room',
  1600,
  900,
  `<rect width="1600" height="900" fill="#fbeee4"/>
  <rect x="0" y="0" width="1600" height="900" fill="#f9e6da" opacity=".5"/>
  <rect y="716" width="1600" height="44" fill="#efd3bd"/>
  <rect y="760" width="1600" height="140" fill="#d6b3ad"/>
  <rect x="0" y="392" width="156" height="34" rx="8" fill="#e9c08e"/>
  <path d="M14 392 L26 300 H118 L130 392Z" fill="#f4ece8"/>
  <g fill="#9cc47a"><ellipse cx="50" cy="232" rx="34" ry="72" transform="rotate(-24 50 232)"/><ellipse cx="96" cy="210" rx="34" ry="78" transform="rotate(10 96 210)"/><ellipse cx="18" cy="262" rx="28" ry="56" transform="rotate(-50 18 262)"/><ellipse cx="136" cy="250" rx="28" ry="58" transform="rotate(40 136 250)"/></g>
  <rect x="1410" y="86" width="230" height="250" rx="8" fill="#eecfa4"/>
  <rect x="1434" y="110" width="190" height="202" fill="#dcecf7"/>
  <circle cx="1548" cy="176" r="24" fill="#f9d976"/>
  <path d="M1434 312 V250 Q1500 196 1560 250 Q1600 230 1624 262 V312Z" fill="#b7d6a4"/>`,
);

const strap = (x) => `<path d="M${x} 0 v70" stroke="#f2b632" stroke-width="12"/><path d="M${x - 28} 128 L${x} 70 L${x + 28} 128 Z" fill="none" stroke="#f2b632" stroke-width="12" stroke-linejoin="round"/>`;
const rider = (x, y, s, c, hair) =>
  `<g transform="translate(${x} ${y}) scale(${s})" opacity=".8"><path d="M-70 260 V110 Q-70 60 0 60 Q70 60 70 110 V260Z" fill="${c}"/><circle cx="0" cy="0" r="52" fill="#e9b792"/><path d="M-52 0 Q-52 -58 0 -58 Q52 -58 52 0 Q20 -30 -52 0Z" fill="${hair}"/></g>`;
const seat = (x) => `<rect x="${x}" y="470" width="180" height="260" rx="34" fill="#5b7fd0"/><rect x="${x}" y="470" width="180" height="60" rx="30" fill="#7495de"/>`;
save(
  'bg-bus',
  1600,
  900,
  `<rect width="1600" height="900" fill="#c9c5e2"/>
  <rect y="0" width="1600" height="110" fill="#e4e1f2"/>
  <g>${[60, 430, 800].map((x) => `<rect x="${x}" y="130" width="330" height="330" rx="28" fill="#bfe3f7"/><path d="M${x} 380 q60 -70 120 -20 q70 -80 140 -10 q40 -30 70 0 V432 q0 28 -28 28 H${x + 28} q-28 0 -28 -28Z" fill="#a9cfa6"/><rect x="${x + 40}" y="250" width="60" height="150" fill="#d4d0ea" opacity=".7"/><rect x="${x + 200}" y="210" width="70" height="190" fill="#d4d0ea" opacity=".7"/><rect x="${x}" y="130" width="330" height="330" rx="28" fill="none" stroke="#8f8bb5" stroke-width="12"/>`).join('')}</g>
  <rect x="1200" y="60" width="400" height="760" fill="#b9b5d6"/>
  <rect x="1240" y="110" width="150" height="660" rx="16" fill="#bfe3f7" stroke="#f2b632" stroke-width="16"/>
  <rect x="1420" y="110" width="150" height="660" rx="16" fill="#bfe3f7" stroke="#f2b632" stroke-width="16"/>
  <rect y="64" width="1600" height="14" rx="7" fill="#f2b632"/>
  ${[250, 560, 870, 1120].map(strap).join('')}
  ${rider(420, 330, 1, '#e58a8a', '#5a3626')}${rider(640, 300, 1.05, '#5b7fd0', '#2e2230')}${rider(860, 330, 0.95, '#7fb08a', '#4a3b36')}${rider(1040, 310, 1, '#d9a35b', '#2e2230')}
  ${[40, 250, 520, 760, 980].map(seat).join('')}
  <rect x="1180" y="80" width="18" height="760" rx="9" fill="#f2b632"/>
  <rect y="730" width="1600" height="170" fill="#aaa5c9"/>
  <rect y="730" width="1600" height="14" fill="#8f8bb5"/>`,
);

const bunting = Array.from({ length: 16 }, (_, i) => {
  const x = 60 + i * 96;
  const y = 70 + Math.sin(i / 2.4) * 26;
  return `<path d="M${x} ${y} h56 l-28 52Z" fill="${['#f28b82', '#f7c948', '#7fb7e6', '#b796e0'][i % 4]}"/>`;
}).join('');
const crate = (x, c) => `<rect x="${x}" y="640" width="170" height="90" rx="10" fill="#c98f58"/><g fill="${c}">${[0, 1, 2, 3, 4].map((i) => `<circle cx="${x + 26 + i * 30}" cy="636" r="22"/>`).join('')}${[0, 1, 2, 3].map((i) => `<circle cx="${x + 40 + i * 30}" cy="610" r="22"/>`).join('')}</g>`;
save(
  'bg-market',
  1600,
  900,
  `<rect width="1600" height="900" fill="#cfeaf8"/>
  <ellipse cx="700" cy="150" rx="120" ry="36" fill="#fff" opacity=".8"/><ellipse cx="980" cy="230" rx="90" ry="28" fill="#fff" opacity=".7"/>
  <path d="M430 760 L690 380 H910 L1170 760Z" fill="#efe2d6"/>
  <rect x="600" y="300" width="130" height="150" fill="#f1d7c9"/><rect x="760" y="270" width="150" height="180" fill="#e9cdd6"/><rect x="930" y="320" width="110" height="130" fill="#f3e2b8"/>
  <path d="M590 300 h150 l-14 34 h-122Z" fill="#b796e0"/><path d="M750 270 h170 l-14 36 h-142Z" fill="#f7c948"/>
  <g opacity=".75">${[[720, '#7fb7e6'], [800, '#f28b82'], [870, '#7fb08a']].map(([x, c]) => `<rect x="${x}" y="470" width="40" height="80" rx="14" fill="${c}"/><circle cx="${x + 20}" cy="452" r="18" fill="#e9b792"/>`).join('')}</g>
  <rect x="0" y="230" width="330" height="530" fill="#f1d7c9"/>
  <path d="M0 200 H360 L330 300 H0Z" fill="#6f9be0"/>
  <rect x="20" y="330" width="120" height="110" rx="8" fill="#f3d68a"/><rect x="170" y="330" width="120" height="110" rx="8" fill="#f3d68a"/>
  <g>${[[40, '#f28bb0'], [110, '#fff3b0'], [180, '#f28bb0'], [250, '#fff'], [75, '#fff'], [215, '#f7c948']].map(([x, c], i) => `<path d="M${x} 700 v-${70 + (i % 3) * 20}" stroke="#7fb08a" stroke-width="8"/><circle cx="${x}" cy="${620 - (i % 3) * 20}" r="26" fill="${c}"/><circle cx="${x}" cy="${620 - (i % 3) * 20}" r="9" fill="#f2b632"/>`).join('')}<rect x="10" y="690" width="280" height="80" rx="10" fill="#9fb4c9"/></g>
  <rect x="1010" y="240" width="590" height="520" fill="#b98558"/>
  <rect x="1050" y="300" width="550" height="400" fill="#8a5a3c"/>
  <g>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${960 + i * 96} 110 h96 l-10 130 q-38 34 -76 0Z" fill="${i % 2 ? '#fdf3ea' : '#f28b82'}"/>`).join('')}</g>
  <rect x="940" y="700" width="660" height="200" fill="#c98f58"/><rect x="940" y="700" width="660" height="22" fill="#e0ad79"/>
  ${crate(960, '#e05252')}${crate(1150, '#f7c948')}${crate(1340, '#f29a3d')}
  ${bunting}
  <rect y="760" width="940" height="140" fill="#e9dcd2"/>`,
);
console.log('placeholders written to', out);
