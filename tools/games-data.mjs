// Game catalogue for klenzer.online/games and the per-game pages.
// Edit this file, then run: node tools/games-build.mjs .
export const SITE = 'https://klenzer.online';
export const PUBLISHER = 'Sunny Vashisht';

const T = { 2: ['#e8ecff', '#20284d'], 4: ['#d3dbff', '#20284d'], 8: ['#ffb86b', '#2b1700'], 16: ['#ff9a5a', '#2b1000'], 32: ['#ff7a59', '#fff'], 64: ['#ff5d6c', '#fff'], 128: ['#c77dff', '#fff'], 256: ['#a96bff', '#fff'], 512: ['#8b6bff', '#fff'], 1024: ['#5b8cff', '#fff'], 2048: ['#22d3ee', '#06222b'] };
export const TILE_CSS = Object.entries(T).map(([v, [bg, fg]]) => `.tile[data-v="${v}"]>div{background:${bg};color:${fg}}`).join('') + `.tile[data-v="big"]>div{background:#0f172a;color:#22d3ee;font-size:calc(var(--ts) * .3)}`;

const sv = (p, inner, defs = '') => `<svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${inner}</svg>`;
const grad = (id, a, b, x2 = 1, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

const art = {
  '2048-game': (p) => {
    const vals = [[2, 4, 8, 16], [32, 64, 128, 256], [512, 1024, 2048, 4]];
    let t = '';
    vals.forEach((row, r) => row.forEach((v, c) => {
      const [bg, fg] = T[v], x = 60 + c * 70, y = 22 + r * 70;
      t += `<rect x="${x}" y="${y}" width="62" height="62" rx="12" fill="${bg}"/><text x="${x + 31}" y="${y + 40}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="${v > 999 ? 20 : 24}" fill="${fg}">${v}</text>`;
    }));
    return sv(p, `<rect width="400" height="250" fill="url(#${p}g)"/><rect x="50" y="12" width="300" height="226" rx="18" fill="rgba(10,14,40,.45)"/>${t}`, grad(p + 'g', '#5b3df5', '#0ea5e9'));
  },
  'snake-game': (p) => {
    let g = ''; for (let i = 0; i < 20; i++) for (let j = 0; j < 13; j++) if ((i + j) % 2) g += `<rect x="${i * 20}" y="${j * 20 - 5}" width="20" height="20" fill="rgba(255,255,255,.05)"/>`;
    return sv(p, `<rect width="400" height="250" fill="url(#${p}g)"/>${g}
      <path d="M70 190 H190 a34 34 0 0 0 0 -68 H110 a28 28 0 0 1 0 -56 H260" fill="none" stroke="url(#${p}s)" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="262" cy="66" r="19" fill="#4ade80"/><circle cx="268" cy="59" r="5.5" fill="#fff"/><circle cx="268" cy="74" r="5.5" fill="#fff"/><circle cx="270" cy="59" r="2.6" fill="#0b1d12"/><circle cx="270" cy="74" r="2.6" fill="#0b1d12"/>
      <path d="M280 66 l22 -7 m-22 7 l22 7" stroke="#fb7185" stroke-width="3" stroke-linecap="round"/>
      <circle cx="335" cy="190" r="17" fill="#fb7185"/><path d="M335 174 q4 -12 14 -12" stroke="#a3e635" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="344" cy="166" rx="9" ry="5" fill="#34d399" transform="rotate(-20 344 166)"/>`,
      grad(p + 'g', '#064e3b', '#052e1c') + `<linearGradient id="${p}s" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#15803d"/><stop offset="1" stop-color="#4ade80"/></linearGradient>`);
  },
  'wordgrid-game': (p) => {
    const rows = [['G', 'R', 'A', 'P', 'E', 'xxyxg'], ['F', 'L', 'I', 'N', 'T', 'xyxgx'], ['W', 'O', 'R', 'D', 'S', 'ggggg']];
    const C = { x: '#3a4270', y: '#e0a526', g: '#22b573' }; let t = '';
    rows.forEach((row, r) => [...row[5]].forEach((k, c) => {
      const x = 62 + c * 56, y = 36 + r * 62;
      t += `<rect x="${x}" y="${y}" width="50" height="50" rx="9" fill="${C[k]}"/><text x="${x + 25}" y="${y + 35}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="27" fill="#fff">${row[c]}</text>`;
    }));
    return sv(p, `<rect width="400" height="250" fill="url(#${p}g)"/>${t}`, grad(p + 'g', '#1e1b4b', '#4338ca'));
  },
  'block-drop-game': (p) => {
    const col = { I: '#22d3ee', O: '#fbbf24', T: '#a78bfa', S: '#34d399', Z: '#fb7185', J: '#60a5fa', L: '#fb923c' };
    const cells = [[0, 8, 'J'], [1, 8, 'J'], [2, 8, 'J'], [2, 7, 'J'], [3, 8, 'I'], [4, 8, 'I'], [5, 8, 'I'], [6, 8, 'I'], [7, 8, 'S'], [8, 8, 'S'], [8, 7, 'S'], [9, 7, 'S'], [9, 8, 'Z'], [10, 8, 'Z'], [10, 7, 'Z'], [11, 7, 'Z'], [11, 8, 'O'], [12, 8, 'O'], [11, 6, 'O'], [12, 6, 'O'], [11, 7, 'O'], [12, 7, 'O'], [0, 7, 'L'], [1, 7, 'L'], [1, 6, 'L'], [3, 7, 'T'], [4, 7, 'T'], [5, 7, 'T'], [4, 6, 'T'], [6, 7, 'O'], [7, 7, 'O'], [6, 6, 'O'], [7, 6, 'O'], [13, 8, 'I']];
    const s = 28, ox = 18, oy = 6; let b = '';
    const blk = (x, y, c, a = 1) => `<g opacity="${a}"><rect x="${x}" y="${y}" width="${s - 2}" height="${s - 2}" rx="4" fill="${c}"/><rect x="${x}" y="${y}" width="${s - 2}" height="6" rx="3" fill="#fff" opacity=".3"/></g>`;
    cells.forEach(([c, r, k]) => { b += blk(ox + c * s, oy + r * s, col[k]); });
    [[5, 0], [4, 1], [5, 1], [6, 1]].forEach(([c, r]) => { b += blk(ox + c * s, oy + r * s, col.T); });
    [[5, 5], [4, 6], [5, 6], [6, 6]].forEach(() => {});
    return sv(p, `<rect width="400" height="250" fill="url(#${p}g)"/><rect x="${ox - 4}" y="2" width="${14 * s + 6}" height="246" rx="8" fill="rgba(5,8,25,.55)"/>${b}`, grad(p + 'g', '#2b1058', '#0b1a4a'));
  },
  'minesweeper-game': (p) => {
    const g = [['1', '1', '', '', '1', 'c', 'c', 'c'], ['c', '2', '1', '1', '2', 'c', 'c', 'c'], ['c', 'f', 'c', '1', 'f', 'c', 'c', 'c'], ['1', '2', '2', '2', '1', '1', 'c', 'c'], ['', '', '', '', '', '1', 'c', 'c']];
    const NC = { 1: '#60a5fa', 2: '#4ade80', 3: '#fb7185' }; let t = '';
    g.forEach((row, r) => row.forEach((k, c) => {
      const x = 50 + c * 37, y = 30 + r * 37, closed = k === 'c' || k === 'f';
      t += `<rect x="${x}" y="${y}" width="34" height="34" rx="6" fill="${closed ? '#4f63c9' : '#cfd7ff'}"/>`;
      if (closed) t += `<rect x="${x}" y="${y}" width="34" height="9" rx="4" fill="#fff" opacity=".22"/>`;
      if (k === 'f') t += `<path d="M${x + 12} ${y + 26} V${y + 8} L${x + 26} ${y + 14} L${x + 12} ${y + 20}" fill="#fb7185" stroke="#fb7185" stroke-width="2.5" stroke-linejoin="round"/>`;
      else if (/\d/.test(k)) t += `<text x="${x + 17}" y="${y + 25}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="20" fill="${NC[k] === '#60a5fa' ? '#2563eb' : NC[k] === '#4ade80' ? '#15803d' : '#e11d48'}">${k}</text>`;
    }));
    t += `<circle cx="127" cy="137" r="13" fill="#111827"/><path d="M127 118 v38 M108 137 h38 M114 124 l26 26 M140 124 l-26 26" stroke="#111827" stroke-width="3" stroke-linecap="round"/><circle cx="122" cy="132" r="4" fill="#fff" opacity=".7"/>`;
    return sv(p, `<rect width="400" height="250" fill="url(#${p}g)"/>${t}`, grad(p + 'g', '#1e3a8a', '#0e7490'));
  },
  'chess-game': (p) => {
    let sq = ''; for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) sq += `<rect x="${i * 34 - 4}" y="${j * 34 - 8}" width="34" height="34" fill="rgba(60,20,0,.28)"/>`;
    return sv(p, `<rect width="400" height="250" fill="url(#${p}g)"/>${sq}<ellipse cx="200" cy="205" rx="78" ry="12" fill="rgba(0,0,0,.28)"/><text x="200" y="198" text-anchor="middle" font-family="'Segoe UI Symbol','Apple Symbols','Noto Sans Symbols 2',serif" font-size="205" fill="#fff8e7" stroke="#5b2a0c" stroke-width="3">♞︎</text>`, grad(p + 'g', '#ffc247', '#a8481a'));
  },
  'ludo-game': (p) => {
    const q = (x, y, c) => `<rect x="${x}" y="${y}" width="86" height="86" rx="14" fill="${c}"/><circle cx="${x + 28}" cy="${y + 28}" r="12" fill="#fff" opacity=".9"/><circle cx="${x + 58}" cy="${y + 28}" r="12" fill="#fff" opacity=".9"/><circle cx="${x + 28}" cy="${y + 58}" r="12" fill="#fff" opacity=".9"/><circle cx="${x + 58}" cy="${y + 58}" r="12" fill="#fff" opacity=".9"/>`;
    const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#111"/>`;
    return sv(p, `<rect width="400" height="250" fill="url(#${p}g)"/>${q(60, 20, '#ef4444')}${q(154, 20, '#22c55e')}${q(60, 114, '#3b82f6')}${q(154, 114, '#facc15')}
      <path d="M270 200 q40 -60 -10 -90 q-45 -30 -8 -70" fill="none" stroke="#a3e635" stroke-width="16" stroke-linecap="round"/><circle cx="252" cy="40" r="12" fill="#a3e635"/><circle cx="249" cy="37" r="3" fill="#111"/><circle cx="256" cy="37" r="3" fill="#111"/>
      <g transform="rotate(12 320 150)"><rect x="278" y="108" width="84" height="84" rx="16" fill="#fff"/>${dot(300, 130)}${dot(340, 130)}${dot(320, 150)}${dot(300, 170)}${dot(340, 170)}</g>`, grad(p + 'g', '#0f2a22', '#17604a'));
  },
  'twist-21-game': (p) => {
    const card = (x, y, rot, bg, fg, a, b) => `<g transform="rotate(${rot} ${x + 45} ${y + 65})"><rect x="${x}" y="${y}" width="90" height="130" rx="12" fill="${bg}" stroke="rgba(0,0,0,.15)"/><text x="${x + 12}" y="${y + 30}" font-family="Georgia,serif" font-weight="700" font-size="24" fill="${fg}">${a}</text><text x="${x + 45}" y="${y + 90}" text-anchor="middle" font-family="Georgia,serif" font-size="52" fill="${fg}">${b}</text></g>`;
    return sv(p, `<rect width="400" height="250" fill="url(#${p}g)"/><text x="316" y="150" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="92" fill="#fff" opacity=".95">21</text>
      ${card(40, 60, -14, '#fff', '#111', 'A', '♠︎')}${card(100, 48, -2, '#fff', '#dc2626', 'K', '♥︎')}${card(162, 62, 12, '#2563eb', '#fff', '+2', '⦾︎')}`, grad(p + 'g', '#ff6a45', '#5b1230'));
  },
  '2-patti-game': (p) => {
    const card = (x, y, rot, fg, a, b) => `<g transform="rotate(${rot} ${x + 45} ${y + 65})"><rect x="${x}" y="${y}" width="90" height="130" rx="12" fill="#fffdf5" stroke="rgba(0,0,0,.18)"/><text x="${x + 12}" y="${y + 30}" font-family="Georgia,serif" font-weight="700" font-size="24" fill="${fg}">${a}</text><text x="${x + 45}" y="${y + 90}" text-anchor="middle" font-family="Georgia,serif" font-size="52" fill="${fg}">${b}</text></g>`;
    const chip = (x, y, c) => `<circle cx="${x}" cy="${y}" r="26" fill="${c}"/><circle cx="${x}" cy="${y}" r="19" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="7 6"/><circle cx="${x}" cy="${y}" r="9" fill="rgba(255,255,255,.35)"/>`;
    return sv(p, `<rect width="400" height="250" fill="url(#${p}g)"/>${card(80, 56, -10, '#dc2626', 'Q', '♦︎')}${card(150, 50, 9, '#111', 'K', '♣︎')}${chip(300, 150, '#dc2626')}${chip(326, 120, '#2563eb')}${chip(312, 182, '#16a34a')}`, grad(p + 'g', '#f6c453', '#8a2f10'));
  }
};

export const GAMES = [
  { slug: '2048-game', name: 'Merge 2048', cat: 'puzzle', tags: ['Puzzle', 'Swipe'], isNew: true, feat: true, bg: ['#5b3df5', '#0ea5e9'], blurb: 'Slide and merge matching tiles to reach 2048. Easy to learn, hard to stop.', hero: 'Slide, merge, reach 2048.', time: '5 min', how: 'Swipe or use arrow keys' },
  { slug: 'block-drop-game', name: 'Block Drop', cat: 'arcade', tags: ['Arcade', 'Classic'], isNew: true, feat: true, bg: ['#7c3aed', '#1d4ed8'], blurb: 'Stack falling blocks, clear lines and chase a high score as the speed climbs.', hero: 'Stack the blocks. Clear the lines.', time: '10 min', how: 'Touch pad or keyboard' },
  { slug: 'wordgrid-game', name: 'WordGrid', cat: 'puzzle', tags: ['Word', 'Daily'], isNew: true, feat: true, bg: ['#4338ca', '#7c3aed'], blurb: 'Guess the five-letter word in six tries. A new daily word, plus unlimited practice.', hero: 'Guess the word in six tries.', time: '3 min', how: 'Tap the keyboard' },
  { slug: 'snake-game', name: 'Snake', cat: 'arcade', tags: ['Arcade', 'Classic'], isNew: true, feat: true, bg: ['#15803d', '#064e3b'], blurb: 'Eat apples, grow longer and do not bite your tail. Three speeds and a wrap-around mode.', hero: 'Eat. Grow. Do not crash.', time: '3 min', how: 'Swipe or arrow keys' },
  { slug: 'minesweeper-game', name: 'Minesweeper', cat: 'puzzle', tags: ['Puzzle', 'Logic'], isNew: true, feat: false, bg: ['#1d4ed8', '#0e7490'], blurb: 'Clear the board without hitting a mine. Three sizes, flag mode for touch, best times saved.', hero: 'Clear the board. Avoid the mines.', time: '5 min', how: 'Tap, hold to flag' },
  { slug: 'chess-game', media: true, name: 'Chezz', cat: 'board', tags: ['Chess', 'vs Bots'], isNew: false, feat: true, bg: ['#ffc247', '#b4561f'], blurb: 'Chess against 50 bot levels, from beginner to brutal. Online and ranked play are in the app.', hero: 'Chess against 50 bot levels.', time: '15 min', how: 'Tap to move' },
  { slug: 'ludo-game', media: true, name: 'Ludo Meets Snake', cat: 'board', tags: ['Board', 'Dice'], isNew: false, feat: false, bg: ['#6ee07a', '#17604a'], blurb: 'Classic Ludo with a snake twist. Roll the dice, race your tokens home and dodge the snakes.', hero: 'Ludo with a snake twist.', time: '10 min', how: 'Tap to roll and move' },
  { slug: 'twist-21-game', media: true, name: 'Twist 21', cat: 'cards', tags: ['Cards', 'Blackjack'], isNew: false, feat: true, bg: ['#ff6a45', '#7a1f2b'], blurb: 'Blackjack meets UNO-style action cards. Play chips only, no real money.', hero: 'Blackjack meets action cards.', time: '5 min', how: 'Tap to play' },
  { slug: '2-patti-game', media: true, name: '2 Patti', cat: 'cards', tags: ['Cards', 'Social'], isNew: false, feat: false, bg: ['#f6c453', '#8a3b12'], blurb: 'The two-card social card game. Play chips only, no real money.', hero: 'The two-card social game.', time: '5 min', how: 'Tap to play' }
];
export const CATS = [['all', 'All games'], ['puzzle', 'Puzzle'], ['arcade', 'Arcade'], ['board', 'Board'], ['cards', 'Cards']];
export const artFor = (slug, prefix) => art[slug](prefix);
