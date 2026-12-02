// Inline SVG icons (decorative: every control has its own text label).
const svg = (body, vb = '0 0 24 24') =>
  `<svg class="icon" viewBox="${vb}" aria-hidden="true" focusable="false">${body}</svg>`;
const S = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';

export const icons = {
  replay: svg(`<path ${S} d="M19 12a7 7 0 1 1-2.6-5.4"/><path fill="currentColor" d="M20.5 3.2v6h-6z"/>`),
  speaker: svg(`<path fill="currentColor" d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z"/><path ${S} d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/>`),
  mic: svg(`<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path ${S} d="M5.8 11.5a6.2 6.2 0 0 0 12.4 0M12 17.8V21M8.8 21h6.4"/>`),
  stop: svg(`<rect x="6.5" y="6.5" width="11" height="11" rx="2.5" fill="currentColor"/>`),
  play: svg(`<path fill="currentColor" d="M8 5.2v13.6a1 1 0 0 0 1.5.9l11-6.8a1 1 0 0 0 0-1.8l-11-6.8A1 1 0 0 0 8 5.2z"/>`),
  check: svg(`<circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M6.8 12.4l3.4 3.4 7-7.4" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`),
  info: svg(`<circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M12 10.5v7" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><circle cx="12" cy="6.8" r="1.7" fill="#fff"/>`),
  question: svg(`<path ${S} stroke-width="3.2" d="M8 9a4 4 0 1 1 6.2 3.3c-1.3.9-2.2 1.6-2.2 3.2"/><circle cx="12" cy="20" r="1.9" fill="currentColor"/>`),
  shrug: svg(`<circle cx="12" cy="6.5" r="3.6" fill="currentColor"/><path ${S} d="M2.5 10.5c1.5 2.6 3.6 3.4 5.5 3.5h8c1.900-.1 4-.9 5.500-3.5"/><path fill="currentColor" d="M8 12.500h8V21H8z"/>`),
  back: svg(`<path ${S} d="M14.5 5.5L8 12l6.5 6.500"/>`),
  chat: svg(`<path fill="currentColor" d="M5 4h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-6.200L8 20.800V17H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/>`),
  menu: svg(`<path ${S} stroke-width="3" d="M4.5 6.5h15M4.5 12h15M4.5 17.500h15"/>`),
  transcript: svg(`<rect x="3" y="5" width="18" height="14" rx="3" ${S}/><path ${S} d="M7 10.500h6M7 14h10"/>`),
  signal: svg(`<rect x="3" y="15" width="3.600" height="5" rx="1" fill="#e5484d"/><rect x="8.200" y="12" width="3.600" height="8" rx="1" fill="currentColor" opacity=".35"/><rect x="13.400" y="8.500" width="3.600" height="11.500" rx="1" fill="currentColor" opacity=".35"/><rect x="18.600" y="5" width="3.600" height="15" rx="1" fill="currentColor" opacity=".35"/>`, '0 0 25 24'),
};
