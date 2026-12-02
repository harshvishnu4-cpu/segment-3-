// DEVELOPMENT FALLBACK ART. These drawings stand in until the real corridor
// plate and character layers are supplied (see ASSETS.md). They follow the
// written description only: Ananya in a purple kurta, Meera in a green kurta
// with a long braid. They are not the approved character designs.

const INK = '#2b2230';

const door = (x, label) => `
  <g>
    <rect x="${x - 14}" y="316" width="248" height="444" fill="#b96a1f"/>
    <rect x="${x}" y="330" width="220" height="430" fill="#dc8a35" stroke="${INK}" stroke-width="4"/>
    <rect x="${x + 22}" y="356" width="176" height="150" rx="6" fill="#c97826" stroke="#9b5a17" stroke-width="3"/>
    <rect x="${x + 22}" y="536" width="176" height="196" rx="6" fill="#c97826" stroke="#9b5a17" stroke-width="3"/>
    <circle cx="${x + 190}" cy="548" r="9" fill="#f4d58a" stroke="${INK}" stroke-width="3"/>
    <rect x="${x + 20}" y="236" width="180" height="58" rx="10" fill="#17807a" stroke="${INK}" stroke-width="4"/>
    <text x="${x + 110}" y="276" text-anchor="middle" font-size="32" font-weight="800" fill="#fff">${label}</text>
  </g>`;

const windowAt = (x) => `
  <g>
    <rect x="${x}" y="230" width="340" height="300" rx="6" fill="#d9f0f4" stroke="#17807a" stroke-width="16"/>
    <path d="M${x + 170} 230v300M${x} 380h340" stroke="#17807a" stroke-width="10"/>
    <path d="M${x + 30} 500l90-230M${x + 210} 500l80-210" stroke="#fff" stroke-width="14" opacity=".55"/>
    <rect x="${x - 16}" y="528" width="372" height="18" rx="4" fill="#126a65"/>
    <path d="M${x + 20} 760L${x + 330} 760L${x + 520} 1080L${x + 120} 1080Z" fill="#fff6d8" opacity=".22"/>
  </g>`;

const plant = (x) => `
  <g>
    <path d="M${x} 720q-46-70-20-130q24 50 20 130zM${x} 720q40-90 76-96q-22 58-76 96zM${x} 720q-70-40-92-90q62 14 92 90z" fill="#3f9a5c" stroke="${INK}" stroke-width="3"/>
    <path d="M${x - 44} 716h88l-12 84h-64z" fill="#c9673a" stroke="${INK}" stroke-width="4"/>
  </g>`;

export function corridorSVG() {
  const tiles = [];
  for (let x = -400; x <= 3600; x += 200) tiles.push(`M${x} 760L${x - 260} 1080`);
  return `
<svg class="bg" viewBox="0 0 3200 1080" width="3200" height="1080" aria-hidden="true" font-family="Outfit Variable, system-ui, sans-serif">
  <rect width="3200" height="760" fill="#f7e9c9"/>
  <rect y="560" width="3200" height="200" fill="#efdcb2"/>
  <rect y="552" width="3200" height="10" fill="#17807a"/>
  <rect y="0" width="3200" height="60" fill="#ead6aa"/>
  <rect y="760" width="3200" height="320" fill="#a4b6c6"/>
  <path d="${tiles.join('')}M0 850h3200M0 960h3200" stroke="#8ea2b4" stroke-width="3" fill="none"/>
  <rect y="744" width="3200" height="18" fill="#c9b386"/>
  ${windowAt(520)}
  ${windowAt(2200)}
  ${door(180, 'ROOM 1')}
  ${door(1190, 'ROOM 2')}
  ${door(2760, 'ACCOUNTS')}
  <g>
    <rect x="1540" y="290" width="220" height="190" rx="8" fill="#b98a55" stroke="${INK}" stroke-width="4"/>
    <rect x="1560" y="310" width="76" height="92" fill="#fff" stroke="#ccc"/>
    <rect x="1650" y="316" width="90" height="56" fill="#fde8b0"/>
    <rect x="1650" y="386" width="90" height="74" fill="#d3eefa"/>
    <rect x="1560" y="414" width="76" height="46" fill="#c6f1d5"/>
    <text x="1650" y="276" text-anchor="middle" font-size="24" font-weight="700" fill="#7a6a4a">NOTICES</text>
  </g>
  <g>
    <path d="M1900 60v60M2100 60v60" stroke="${INK}" stroke-width="5"/>
    <rect x="1850" y="118" width="300" height="76" rx="12" fill="#17807a" stroke="${INK}" stroke-width="4"/>
    <text x="1985" y="168" text-anchor="middle" font-size="34" font-weight="800" fill="#fff">RECEPTION</text>
    <path d="M2096 156h34m-12-12l12 12l-12 12" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  ${plant(1010)}
  ${plant(2620)}
</svg>`;
}

export const FIGURES = {
  ananya: { kurta: '#7b4bb3', kurtaDark: '#643a98', legs: '#3d5d9c', legsDark: '#33508a', shoes: '#f3efe6', skin: '#c88c64', hair: '#241a1c', style: 'ananya' },
  meera: { kurta: '#2f9e62', kurtaDark: '#237f4d', legs: '#f4ecd8', legsDark: '#e6dcc2', shoes: '#b8793e', skin: '#bd805a', hair: '#1d1516', style: 'meera' },
};

/** A simple layered figure, drawn facing right, feet at the bottom centre. */
export function figureSVG(who) {
  const c = FIGURES[who];
  const st = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`;
  const hairBack =
    c.style === 'ananya'
      ? `<circle cx="96" cy="120" r="21" fill="${c.hair}" ${st}/>`
      : `<g fill="${c.hair}" ${st}>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<ellipse cx="${104 + i * 1.5}" cy="${176 + i * 28}" rx="${15 - i}" ry="17"/>`).join('')}<rect x="104" y="366" width="18" height="10" rx="4" fill="#e8c547"/></g>`;
  const extras =
    c.style === 'ananya'
      ? `<path d="M120 206L198 392" stroke="#efe3c4" stroke-width="8" stroke-linecap="round"/>
         <rect x="180" y="384" width="52" height="46" rx="9" fill="#f3e8cb" ${st}/>
         <rect x="128" y="248" width="64" height="80" rx="5" fill="#dcefff" fill-opacity=".8" stroke="#6b8fb5" stroke-width="3"/>
         <path d="M118 218Q100 296 152 302" stroke="${c.kurtaDark}" stroke-width="24" stroke-linecap="round" fill="none"/>
         <circle cx="156" cy="302" r="13" fill="${c.skin}" ${st}/>`
      : `<path d="M124 206L104 384" stroke="#c9793d" stroke-width="8" stroke-linecap="round"/>
         <rect x="70" y="378" width="62" height="64" rx="10" fill="#d98b4a" ${st}/>
         <rect x="150" y="300" width="40" height="52" rx="4" fill="#e8c547" ${st} transform="rotate(-8 170 326)"/>
         <path d="M120 218Q108 300 160 322" stroke="${c.kurtaDark}" stroke-width="24" stroke-linecap="round" fill="none"/>
         <circle cx="164" cy="324" r="13" fill="${c.skin}" ${st}/>`;
  return `
<svg class="fig__art" viewBox="0 0 300 560" width="300" height="560" aria-hidden="true">
  <ellipse cx="150" cy="552" rx="80" ry="9" fill="rgba(30,40,60,.2)"/>
  <g class="f-body">
    <g class="f-leg f-leg--b"><rect x="124" y="396" width="27" height="146" rx="11" fill="${c.legsDark}" ${st}/><ellipse cx="144" cy="544" rx="25" ry="10" fill="${c.shoes}" ${st}/></g>
    <g class="f-leg f-leg--f"><rect x="150" y="396" width="27" height="146" rx="11" fill="${c.legs}" ${st}/><ellipse cx="170" cy="544" rx="25" ry="10" fill="${c.shoes}" ${st}/></g>
    <rect x="140" y="170" width="22" height="34" fill="${c.skin}" ${st}/>
    <path d="M106 208Q150 186 194 208L206 426Q150 440 94 426Z" fill="${c.kurta}" ${st}/>
    <path d="M136 198Q150 220 166 198" fill="${c.skin}" ${st}/>
    ${extras}
    <g class="f-head">
      ${hairBack}
      <ellipse cx="142" cy="122" rx="52" ry="56" fill="${c.hair}" ${st}/>
      <ellipse cx="153" cy="132" rx="44" ry="50" fill="${c.skin}" ${st}/>
      <path d="M108 124Q110 70 156 72Q196 76 198 120Q176 92 150 96Q124 98 108 124Z" fill="${c.hair}"/>
      <g class="f-eyes" fill="${INK}"><ellipse cx="162" cy="131" rx="5" ry="7"/><ellipse cx="184" cy="131" rx="5" ry="7"/></g>
      <path class="f-brows" d="M154 116q8-5 15 0M178 116q8-5 14 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M176 140q6 7 0 11" stroke="#8a5a40" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path class="f-mouth f-mouth--rest" d="M164 161q10 4 20 0" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path class="f-mouth f-mouth--smile" d="M160 157q14 14 28 0" stroke="${INK}" stroke-width="3.5" fill="#fff" stroke-linecap="round"/>
      <ellipse class="f-mouth f-mouth--open" cx="174" cy="163" rx="9" ry="7" fill="#7a2f2f" stroke="${INK}" stroke-width="3"/>
    </g>
    <g class="f-arm"><rect x="176" y="204" width="25" height="94" rx="12" fill="${c.kurta}" ${st}/><rect x="179" y="284" width="20" height="72" rx="10" fill="${c.skin}" ${st}/><circle cx="189" cy="360" r="13" fill="${c.skin}" ${st}/></g>
  </g>
</svg>`;
}
