// Builds /games/ (hub) and the five native game pages. Usage: node tools/games-build.mjs .
import fs from 'node:fs';
import path from 'node:path';
import { SITE, PUBLISHER, GAMES, CATS, artFor, TILE_CSS } from './games-data.mjs';

const root = path.resolve(process.argv[2] || '.');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const write = (p, c) => { fs.mkdirSync(path.dirname(path.join(root, p)), { recursive: true }); fs.writeFileSync(path.join(root, p), c); };
const DATE = '2026-12-15';
const byslug = Object.fromEntries(GAMES.map((g) => [g.slug, g]));

const footer = `<footer class="gf"><div class="wrap"><p>Publisher: ${PUBLISHER}. <a href="/legal/privacy/">Privacy Policy</a> &middot; <a href="/legal/terms/">Terms of Use</a> &middot; <a href="/legal/support/">Support</a> &middot; <a href="/">All apps</a></p><p>Games run in your browser. Scores and settings are saved only on your device. No sign-up, no real-money play.</p><p>&copy; 2026 ${PUBLISHER}. All rights reserved.</p></div></footer>`;
const analytics = '';

/* ---------------- Hub ---------------- */
function hub() {
  const feat = GAMES.filter((g) => g.feat);
  const slides = feat.map((g, i) => `<article class="slide" data-i="${i}" style="--a:${g.bg[0]};--b:${g.bg[1]}" aria-roledescription="slide" aria-label="${i + 1} of ${feat.length}">
    <div class="sl-art">${artFor(g.slug, 's' + i)}</div>
    <div class="sl-body">${g.isNew ? '<span class="badge">New</span>' : '<span class="badge soft">Popular</span>'}<h2>${esc(g.name)}</h2><p class="sl-hero">${esc(g.hero)}</p><p class="sl-blurb">${esc(g.blurb)}</p>
    <div class="sl-meta"><span>${esc(g.tags[0])}</span><span>${esc(g.time)}</span><span>${esc(g.how)}</span></div>
    <a class="play" href="/${g.slug}/">Play now <i aria-hidden="true">&#9654;</i></a></div></article>`).join('');
  const dots = feat.map((g, i) => `<button type="button" class="dotb${i ? '' : ' on'}" data-go="${i}" aria-label="Go to ${esc(g.name)}"></button>`).join('');
  const cards = GAMES.map((g, i) => `<a class="gcard" href="/${g.slug}/" data-cat="${g.cat}" style="--a:${g.bg[0]};--b:${g.bg[1]}">
    <div class="gc-art">${artFor(g.slug, 'c' + i)}${g.media ? `<video class="gvideo" muted loop playsinline webkit-playsinline preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1" width="480" height="300" data-mp4="/games/media/${g.slug}.mp4" data-webm="/games/media/${g.slug}.webm"></video>` : ''}${g.isNew ? '<span class="badge">New</span>' : ''}<span class="gc-play" aria-hidden="true">&#9654;</span></div>
    <div class="gc-body"><h3>${esc(g.name)}</h3><p>${esc(g.blurb)}</p><div class="gc-foot"><span class="chips">${g.tags.map((t) => `<em>${esc(t)}</em>`).join('')}</span><span class="gc-cta">Play free</span></div></div></a>`).join('');
  const chips = CATS.map(([k, l], i) => `<button type="button" class="fchip${i ? '' : ' on'}" data-f="${k}" aria-pressed="${i ? 'false' : 'true'}">${l}</button>`).join('');
  const title = 'Free Online Games: 2048, Flap Hop, Color Sort, Snake, Chess and more | ' + PUBLISHER;
  const desc = `Play ${GAMES.length} free games in your browser: 2048, Block Drop, WordGrid, Snake, Minesweeper, Flap Hop, Color Sort, Stack Tower, Beat Tiles, Echo Memory, Dodge Rush, chess, Ludo, Twist 21 and 2 Patti. No download, no sign-up, works on phones and desktop.`;
  const ld = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'CollectionPage', '@id': SITE + '/games/#page', url: SITE + '/games/', name: 'Free online games', description: desc, isPartOf: { '@type': 'WebSite', url: SITE + '/', name: 'Apps' } },
      { '@type': 'ItemList', itemListElement: GAMES.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/${g.slug}/`, name: g.name })) },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Apps', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'Games', item: SITE + '/games/' }] },
      { '@type': 'FAQPage', mainEntity: faq().map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
    ]
  };
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0f1d"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE}/games/"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${SITE}/games/"><meta property="og:site_name" content="${PUBLISHER}"><meta property="og:image" content="${SITE}/games/og.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${SITE}/games/og.png"><link rel="stylesheet" href="/s/game.css"><link rel="stylesheet" href="/s/games.css"><script type="application/ld+json">${JSON.stringify(ld)}</script></head><body>
<header class="gbar"><div class="wrap in"><a class="gbrand" href="/"><i></i><span>Apps</span></a><nav class="gnav" aria-label="Main"><a class="on" href="/games/">Games</a><a href="/#apps">All apps</a><a href="/guides/" class="hide-s">Guides</a><a href="/legal/support/" class="hide-s">Support</a></nav></div></header>
<main id="main">
<section class="hubhead wrap"><p class="eyebrow">Free online games</p><h1>Play instantly. <span>No download. No sign-up.</span></h1><p class="lede">${GAMES.length} games that run right in your browser, on your phone or your computer. Pick one and you are playing in a second.</p></section>
<section class="wrap slider" aria-roledescription="carousel" aria-label="Featured games"><div class="track" id="track">${slides}</div>
<button type="button" class="arrow prev" id="prev" aria-label="Previous game">&#8249;</button><button type="button" class="arrow next" id="next" aria-label="Next game">&#8250;</button><div class="dots" id="dots">${dots}</div></section>
<section class="wrap strip" aria-label="Highlights"><div><b>${GAMES.length}</b><span>free games</span></div><div><b>0</b><span>downloads</span></div><div><b>0</b><span>sign-ups</span></div><div><b>100%</b><span>mobile ready</span></div></section>
<section class="wrap" id="all"><div class="sechead"><h2>All games</h2><div class="filters" role="group" aria-label="Filter games">${chips}</div></div><div class="ggrid" id="ggrid">${cards}</div></section>
<section class="wrap why"><h2>Why play here</h2><div class="whygrid"><div><h3>Instant</h3><p>Every game opens in one tap. No app store, no account, no waiting.</p></div><div><h3>Private</h3><p>Scores and settings stay on your device. We do not ask who you are.</p></div><div><h3>Made for touch</h3><p>Swipe, tap and hold work on a phone just as well as a keyboard does on a computer.</p></div><div><h3>Play-money only</h3><p>The card games use play chips with no cash value. Nothing here involves real-money gambling.</p></div></div></section>
<section class="wrap faq"><h2>Questions</h2>${faq().map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
</main>${footer}
<script src="/s/games.js" defer></script></body></html>`;
}
function faq() {
  return [
    ['Are these games really free?', 'Yes. Every game on this page is free to play in your browser. There is nothing to buy and no account to create.'],
    ['Do I need to download anything?', 'No. The games run in your web browser on phones, tablets and computers. Nothing is installed.'],
    ['Are my scores saved?', 'Best scores and settings are saved in your browser on the device you play on. Clearing your browser data removes them.'],
    ['Can I play offline?', 'Once a game has loaded, most of it keeps working without a connection, but you need to be online to open it the first time.'],
    ['Is real money involved?', 'No. Twist 21 and 2 Patti use play chips only, and they have no cash value.']
  ];
}

/* ---------------- Per-game pages ---------------- */
const PAGES = {
  '2048-game': {
    title: 'Merge 2048: Play 2048 Online Free', h1: 'Merge 2048', desc: 'Play 2048 free in your browser. Swipe to slide and merge matching tiles and reach 2048. Undo, saved progress and best score. No download.',
    css: `.bwrap{padding:10px;background:#0f1630;border:1px solid var(--line);border-radius:20px}
#b2048{position:relative;aspect-ratio:1;width:100%;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,1fr);--ts:min(100px,21vw)}
#b2048 .cell{border:5px solid transparent;background:rgba(124,92,255,.14);background-clip:padding-box;border-radius:14px}
#tl{position:absolute;inset:0}#tl .tile{position:absolute;width:25%;height:25%;padding:5px;transition:left .12s ease,top .12s ease}
.tile>div{width:100%;height:100%;border-radius:12px;display:grid;place-items:center;font-weight:800;font-size:calc(var(--ts)*.38);box-shadow:inset 0 -3px 0 rgba(0,0,0,.12)}
.tile.new>div{animation:pop .18s ease}.tile.pop>div{animation:bump .16s ease}@keyframes pop{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}@keyframes bump{50%{transform:scale(1.14)}}
${TILE_CSS}`,
    body: `<div class="hud"><div class="stat"><small>Score</small><b id="score">0</b></div><div class="stat"><small>Best</small><b id="best">0</b></div></div>
<div class="bwrap"><div class="board-wrap" id="bw"><div id="b2048"><div id="tl"></div></div><div class="overlay" id="ov"><h2 id="ovt"></h2><p id="ovp"></p><div class="row"><button class="btn pri" id="ovb" type="button"></button><button class="btn" id="ovb2" type="button" style="display:none"></button></div></div></div></div>
<div class="row"><button class="btn" id="undo" type="button">&#8630; Undo</button><button class="btn pri" id="new" type="button">New game</button></div><p class="hint">Swipe on the board, or use the arrow keys / WASD.</p>`,
    js: '/s/g-2048.js',
    how: ['Swipe (or press an arrow key) to slide every tile as far as it will go.', 'When two tiles with the same number touch, they merge into one tile with double the value.', 'A new 2 or 4 appears after every move. Keep merging to build a 2048 tile.', 'The game ends when the board is full and no tiles can merge. Your progress is saved, so you can close the page and come back.'],
    tips: ['Keep your biggest tile in a corner and build a row of descending values next to it.', 'Stick to two or three directions. Using the fourth direction rarely helps.', 'Undo is free once per move. Use it to escape a bad swipe.'],
    faq: [['How do you win 2048?', 'Create a tile with the value 2048 by merging smaller tiles. You can keep playing afterwards to chase a higher score.'], ['Can I undo a move?', 'Yes. The Undo button takes back your last move.'], ['Is my game saved?', 'Yes. The board and your best score are saved on this device.']],
    blurb2: 'Merge 2048 is a free sliding-tile puzzle. It is playable on phone or computer with no download.'
  },
  'snake-game': {
    title: 'Snake: Play Classic Snake Online Free', h1: 'Snake', desc: 'Play the classic Snake game free in your browser. Swipe or use arrow keys, three speeds and a wrap-around mode. No download.',
    css: `.sk{position:relative;border:1px solid var(--line);border-radius:18px;overflow:hidden;background:#0f1630}#cv{display:block;margin:0 auto;touch-action:none}
.pad{display:grid;grid-template-columns:repeat(3,64px);grid-template-rows:repeat(2,56px);gap:8px;justify-content:center;margin:14px 0 4px}.pad button{border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:22px;touch-action:manipulation}.pad button:active{background:var(--accent)}.pad .u{grid-column:2}.pad .l{grid-column:1;grid-row:2}.pad .d{grid-column:2;grid-row:2}.pad .r{grid-column:3;grid-row:2}@media(hover:hover) and (pointer:fine){.pad{display:none}}`,
    body: `<div class="hud"><div class="stat"><small>Score</small><b id="score">0</b></div><div class="stat"><small>Best</small><b id="best">0</b></div></div>
<div class="row" style="margin-top:0"><span class="seg" id="modes"><button type="button" data-m="easy">Easy</button><button type="button" data-m="normal">Normal</button><button type="button" data-m="fast">Fast</button></span><button class="btn" id="wrap" type="button" aria-pressed="false">Wrap walls</button></div>
<div class="sk board-wrap" id="bw"><canvas id="cv" aria-label="Snake game board"></canvas><div class="overlay" id="ov"><h2 id="ovt"></h2><p id="ovp"></p><div class="row"><button class="btn pri" id="ovb" type="button">Play</button></div></div></div>
<div class="pad"><button class="u" data-d="up" aria-label="Up" type="button">&#9650;</button><button class="l" data-d="left" aria-label="Left" type="button">&#9664;</button><button class="d" data-d="down" aria-label="Down" type="button">&#9660;</button><button class="r" data-d="right" aria-label="Right" type="button">&#9654;</button></div>
<div class="row"><button class="btn" id="pause" type="button">Pause</button></div><p class="hint">Arrow keys or WASD to steer. Space to pause.</p>`,
    js: '/s/g-snake.js',
    how: ['Steer the snake with swipes, the on-screen pad or the arrow keys.', 'Eat apples to grow and score a point each.', 'In Classic mode, hitting a wall ends the game. Turn on Wrap walls to pass through the edges instead.', 'Running into your own body always ends the run. Pick Easy, Normal or Fast to change the speed.'],
    tips: ['Plan two turns ahead, not one.', 'Leave room around the edges early. Tight spirals trap you later.', 'Wrap walls mode is easier to survive but harder to fill the board.'],
    faq: [['How do I control the snake on a phone?', 'Swipe anywhere on the board, or use the arrow pad underneath it.'], ['Is there a pause button?', 'Yes. Tap Pause, or press the space bar on a keyboard.'], ['Are scores saved?', 'Your best score for each speed is saved in this browser.']]
  },
  'wordgrid-game': {
    title: 'WordGrid: Free Daily Word Guessing Game', h1: 'WordGrid', desc: 'Guess the hidden five-letter word in six tries. A new word every day plus unlimited practice. Free in your browser, no sign-up.',
    css: `.wg{display:flex;flex-direction:column;align-items:center;gap:14px}#wgrid{display:grid;gap:6px;width:min(100%,330px)}.wrow{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
.wt{aspect-ratio:1;border:2px solid #343d6e;border-radius:10px;display:grid;place-items:center;font-size:clamp(24px,8vw,34px);font-weight:800;text-transform:uppercase;background:transparent}
.wt.fill{border-color:#7b86bf;animation:tap .1s}.wt.g{background:#22b573;border-color:#22b573}.wt.y{background:#d49b16;border-color:#d49b16}.wt.x{background:#3a4270;border-color:#3a4270}
.wt.flip{animation:flip .5s ease both}@keyframes flip{0%{transform:rotateX(0)}50%{transform:rotateX(90deg)}100%{transform:rotateX(0)}}@keyframes tap{50%{transform:scale(1.08)}}
.shake{animation:shk .35s}@keyframes shk{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
#kb{width:100%;display:flex;flex-direction:column;gap:7px}.krow{display:flex;gap:5px;justify-content:center}.krow button{flex:1;max-width:44px;height:54px;border:0;border-radius:9px;background:#2b345f;color:#fff;font:700 15px inherit;text-transform:uppercase;cursor:pointer;touch-action:manipulation;padding:0}.krow button.wide{max-width:66px;font-size:12px}.krow button.g{background:#22b573}.krow button.y{background:#d49b16}.krow button.x{background:#171d38;color:#7782b8}
#msg{min-height:24px;text-align:center;font-weight:700;color:#cfd6ff;margin:0}.sts{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:100%;margin-bottom:6px}.sts .stat b{font-size:20px}`,
    body: `<div class="sts"><div class="stat"><small>Played</small><b id="sPlayed">0</b></div><div class="stat"><small>Win</small><b id="sWin">0%</b></div><div class="stat"><small>Streak</small><b id="sStreak">0</b></div><div class="stat"><small>Best</small><b id="sBest">0</b></div></div>
<div class="row" style="margin-top:0"><span class="seg" id="modes"><button type="button" data-m="daily">Daily word</button><button type="button" data-m="random">Practice</button></span></div>
<div class="wg"><p id="msg" role="status" aria-live="polite"></p><div id="wgrid" aria-label="Guess grid"></div><div id="kb" aria-label="Keyboard"></div><div class="row"><button class="btn pri" id="share" type="button" style="display:none">Share result</button><button class="btn" id="again" type="button" style="display:none">New practice word</button></div></div>`,
    js: '/s/g-wordgrid.js', pre: '/s/wordgrid-words.js',
    how: ['Type a five-letter word and press Enter. Every guess must be a real word.', 'Green means the letter is correct and in the right spot. Yellow means it is in the word but in a different spot. Grey means it is not in the word.', 'You have six guesses. The Daily word is the same for everyone and changes at midnight. Practice gives you as many words as you like.', 'Share your result as a row of coloured squares without giving away the answer.'],
    tips: ['Open with a word that has common letters and different vowels, like STARE or CRANE.', 'Use your second guess to test new letters, not just to repeat the greens.', 'Watch for double letters. A grey letter can still appear once if it is also green or yellow elsewhere.'],
    faq: [['Is there a new word every day?', 'Yes. The Daily word changes at midnight in your local time and is the same for all players.'], ['Can I play more than once a day?', 'Use Practice mode for unlimited random words. Daily mode counts toward your streak.'], ['Is WordGrid affiliated with any other word game?', 'No. WordGrid is an original game made by this site and is not connected to any other game or publisher.']]
  },
  'block-drop-game': {
    title: 'Block Drop: Free Falling Blocks Puzzle Game', h1: 'Block Drop', desc: 'Play a falling-block puzzle game free in your browser. Stack pieces, clear lines, hold and ghost piece, touch controls. No download.',
    css: `.bd{display:flex;gap:12px;justify-content:center;align-items:flex-start}.bd .side{display:flex;flex-direction:column;gap:8px;width:96px}.bd .stat{padding:6px 6px}.bd .stat b{font-size:18px}.bd canvas.m{display:block;margin:2px auto 0}
#bw{border:1px solid var(--line);border-radius:16px;overflow:hidden;background:#0d1328}#cv{display:block}
.ctl{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:14px 0 4px}.ctl button{min-height:58px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:700 18px inherit;touch-action:manipulation}.ctl button:active{background:var(--accent)}.ctl small{display:block;font-size:10px;color:var(--muted);letter-spacing:.06em;text-transform:uppercase}`,
    body: `<div class="bd"><div id="bwcol"><div class="board-wrap" id="bw"><canvas id="cv" aria-label="Block Drop board"></canvas><div class="overlay" id="ov"><h2 id="ovt"></h2><p id="ovp"></p><div class="row"><button class="btn pri" id="ovb" type="button">Play</button></div></div></div></div>
<div class="side"><div class="stat"><small>Next</small><canvas id="next" class="m"></canvas></div><div class="stat"><small>Hold</small><canvas id="hold" class="m"></canvas></div><div class="stat"><small>Score</small><b id="score">0</b></div><div class="stat"><small>Level</small><b id="level">1</b></div><div class="stat"><small>Lines</small><b id="lines">0</b></div><div class="stat"><small>Best</small><b id="best">0</b></div></div></div>
<div class="ctl"><button id="bl" type="button" aria-label="Move left">&#9664;<small>Left</small></button><button id="brot" type="button" aria-label="Rotate">&#10227;<small>Rotate</small></button><button id="br" type="button" aria-label="Move right">&#9654;<small>Right</small></button><button id="bd" type="button" aria-label="Soft drop">&#9660;<small>Down</small></button><button id="bdrop" type="button" aria-label="Hard drop">&#10515;<small>Drop</small></button></div>
<div class="row"><button class="btn" id="bhold" type="button">Hold piece</button><button class="btn" id="pause" type="button">Pause</button></div><p class="hint">Keyboard: arrows move &middot; Up/X rotate &middot; Z rotate back &middot; Space drop &middot; C hold &middot; P pause</p>`,
    js: '/s/g-blockdrop.js',
    how: ['Pieces fall from the top. Move them left and right and rotate them to fit.', 'Fill a whole row with no gaps to clear it. Clearing several rows at once scores much more.', 'The faint ghost piece shows where the current piece will land. Hard drop sends it there instantly.', 'Hold stores a piece for later, once per drop. The game speeds up every ten lines.'],
    tips: ['Keep the stack flat and avoid leaving holes under pieces.', 'Save the long straight piece for clearing four rows at once.', 'Use Hold to rescue an awkward piece rather than forcing it in.'],
    faq: [['How do I play Block Drop on a phone?', 'Use the buttons under the board. Tap the board to rotate. Hold the left, right or down buttons to repeat.'], ['What does the Hold button do?', 'It swaps the falling piece with the one you stored earlier. You can hold once per piece.'], ['How is scoring calculated?', 'Clearing more rows at once scores more, and the score multiplier rises with your level. Soft and hard drops add a few points too.']]
  },
  'minesweeper-game': {
    title: 'Minesweeper: Play Free Online, Easy to Hard', h1: 'Minesweeper', desc: 'Play Minesweeper free in your browser. Three board sizes, first click always safe, flag mode for touch and saved best times. No download.',
    css: `.mshud{display:flex;align-items:center;gap:8px;margin-bottom:12px}.mshud .stat{flex:1}.mshud .stat b{font-family:ui-monospace,Menlo,Consolas,monospace;color:#ff6b81;letter-spacing:.06em}#face{width:56px;height:56px;border-radius:16px;border:1px solid var(--line);background:var(--card);font-size:28px;cursor:pointer}
.mwrap{position:relative;display:flex;justify-content:center}#mb{display:grid;gap:2px;padding:6px;background:#0f1630;border:1px solid var(--line);border-radius:16px;--cs:36px;--fs:18px;width:max-content;max-width:100%;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.mc{width:var(--cs);height:var(--cs);border:0;padding:0;border-radius:6px;background:linear-gradient(#5a6fe0,#4559c4);color:#fff;font:800 var(--fs)/1 system-ui,sans-serif;display:grid;place-items:center;cursor:pointer;-webkit-touch-callout:none}.mc:hover{filter:brightness(1.12)}
.mc.open{background:#cfd7ff;cursor:default;filter:none;color:#223}.mc.flag{background:linear-gradient(#5a6fe0,#4559c4)}.mc.boom{background:#fb7185}
.mc[data-n="1"]{color:#2563eb}.mc[data-n="2"]{color:#15803d}.mc[data-n="3"]{color:#e11d48}.mc[data-n="4"]{color:#6d28d9}.mc[data-n="5"]{color:#b45309}.mc[data-n="6"]{color:#0e7490}.mc[data-n="7"]{color:#111}.mc[data-n="8"]{color:#6b7280}`,
    body: `<div class="row" style="margin-top:0"><span class="seg" id="levels"><button type="button" data-l="easy">Easy 9&times;9</button><button type="button" data-l="medium">Medium 12&times;12</button><button type="button" data-l="hard">Hard 16&times;16</button></span></div>
<div class="mshud"><div class="stat"><small>Mines</small><b id="mines">010</b></div><button id="face" type="button" aria-label="New game">&#128578;</button><div class="stat"><small>Time</small><b id="time">000</b></div><div class="stat"><small>Best</small><b id="best">--</b></div></div>
<div class="mwrap"><div id="mb" role="grid" aria-label="Minefield"></div><div class="overlay" id="ov"><h2 id="ovt"></h2><p id="ovp"></p><div class="row"><button class="btn pri" id="ovb" type="button">Play again</button></div></div></div>
<div class="row"><button class="btn" id="flagmode" type="button" aria-pressed="false">&#128681; Flag mode: off</button></div><p class="hint">Tap to open. Long-press (or right-click) to flag. Tap a number to open its neighbours once you have flagged enough mines.</p>`,
    js: '/s/g-minesweeper.js',
    how: ['Tap a square to open it. A number tells you how many of its eight neighbours hold mines.', 'Use the numbers to work out where the mines are and flag them with a long press, a right-click or Flag mode.', 'Open every safe square to win. Opening a mine ends the game.', 'Your first tap is always safe. Tapping a number whose flags match it opens the remaining neighbours.'],
    tips: ['Start from the numbers 1 in corners. They have the fewest unknowns.', 'If a 1 already touches a flag, all its other neighbours are safe.', 'Flag mode helps on touch screens when you do not want to long-press.'],
    faq: [['Is the first click always safe?', 'Yes. The mines are placed after your first tap, and the area around it is kept clear.'], ['How do I place a flag on a phone?', 'Press and hold a square, or switch on Flag mode and tap.'], ['Are best times saved?', 'Yes. Your fastest clear for each board size is saved on this device.']]
  },
  'color-sort-game': {
    title: 'Color Sort: Free Colour Sorting Puzzle Game', h1: 'Color Sort', desc: 'Play Color Sort free in your browser. Pour colours between tubes until every tube holds one colour. Endless levels, undo and extra tube. No download.',
    css: `#bw{touch-action:manipulation}#tubes{display:flex;flex-wrap:wrap;gap:16px 12px;justify-content:center;padding:18px 6px 8px;min-height:260px}
.tube{position:relative;width:54px;height:196px;border:3px solid #3a4270;border-top-color:rgba(58,66,112,.45);border-radius:8px 8px 28px 28px;background:rgba(255,255,255,.04);display:flex;flex-direction:column-reverse;align-items:center;padding:5px 0;gap:3px;cursor:pointer;touch-action:manipulation;transition:border-color .15s,transform .15s;-webkit-tap-highlight-color:transparent;font:inherit}
.tube.sel{border-color:var(--accent2);transform:translateY(-6px)}.tube.done{border-color:var(--ok);background:rgba(52,211,153,.09)}
.ball{width:40px;height:39px;border-radius:12px;background:var(--c);box-shadow:inset 0 -4px 0 rgba(0,0,0,.18),inset 4px 4px 0 rgba(255,255,255,.28);transition:transform .15s}.ball.lift{transform:translateY(-12px)}
.btn:disabled{opacity:.45;cursor:default}`,
    body: `<div class="hud"><div class="stat"><small>Level</small><b id="lvl">1</b></div><div class="stat"><small>Moves</small><b id="moves">0</b></div><div class="stat"><small>Best level</small><b id="best">1</b></div></div>
<div class="board-wrap" id="bw"><div id="tubes" role="group" aria-label="Tubes"></div><div class="overlay" id="ov"><h2 id="ovt"></h2><p id="ovp"></p><div class="row"><button class="btn pri" id="ovb" type="button">Next level</button></div></div></div>
<div class="row"><button class="btn" id="undo" type="button">&#8630; Undo</button><button class="btn" id="restart" type="button">Restart</button><button class="btn" id="addtube" type="button">+ Extra tube</button></div><p class="hint">Tap a tube, then tap where to pour. Only the same colour can sit on top.</p>`,
    js: '/s/g-colorsort.js',
    how: ['Tap a tube to pick up the colours on top of it.', 'Tap another tube to pour them in. You can pour onto the same colour, or into an empty tube, as long as there is room.', 'Sort the balls until every tube holds a single colour. Then the next, harder level opens.', 'Use Undo to take back a move, Restart to start the level again, or add one extra empty tube when you are stuck.'],
    tips: ['Free up an empty tube early. It is your most useful tool.', 'Work on the colour that has the fewest balls buried under others.', 'Save the extra tube for when you are truly stuck. You get one per level.'],
    faq: [['Can I get stuck?', 'It is possible to run out of moves. Tap Undo, Restart the level, or use the Extra tube button once per level.'], ['Is my level saved?', 'Yes. Your current level and board are saved on this device, so you can come back later.'], ['How many levels are there?', 'There is no end. Each level adds more colours, up to ten.']]
  },
  'stack-tower-game': {
    title: 'Stack Tower: Free Block Stacking Game', h1: 'Stack Tower', desc: 'Play Stack Tower free in your browser. Tap to drop sliding blocks and build the tallest tower you can. Perfect drops keep it wide. No download.',
    css: `#bw{border:1px solid var(--line);border-radius:18px;overflow:hidden;background:#1b1650}#cv{display:block;touch-action:none}`,
    body: `<div class="hud"><div class="stat"><small>Height</small><b id="score">0</b></div><div class="stat"><small>Best</small><b id="best">0</b></div></div>
<div class="board-wrap" id="bw"><canvas id="cv" aria-label="Stack Tower board"></canvas><div class="overlay" id="ov"><h2 id="ovt"></h2><p id="ovp"></p><div class="row"><button class="btn pri" id="ovb" type="button">Play</button></div></div></div>
<p class="hint">Tap anywhere on the board, or press Space, to drop the block.</p>`,
    js: '/s/g-stack.js',
    how: ['A block slides left and right above the tower.', 'Tap anywhere to drop it. It lands on the block below.', 'Any part that hangs over the edge is cut away, so the tower gets narrower.', 'Land a block exactly on top for a Perfect. Three Perfects in a row make the block grow back a little.'],
    tips: ['Watch the edge, not the middle of the block.', 'Tap just as the block lines up, not when it arrives. Your finger takes a moment.', 'Chain Perfects early. A wide tower is much easier to keep going.'],
    faq: [['How do I drop the block on a phone?', 'Tap anywhere on the game board.'], ['What counts as a Perfect?', 'Landing within a few pixels of the block below. It scores double and keeps the block full size.'], ['Does the game get faster?', 'Yes. The block moves faster as the tower grows.']]
  },
  'flap-hop-game': {
    title: 'Flap Hop: Free One-Tap Flying Game', h1: 'Flap Hop', desc: 'Play Flap Hop free in your browser. Tap to flap, glide through the gaps and beat your best score. One-tap controls that work on any phone. No download.',
    css: `#bw{border:1px solid var(--line);border-radius:18px;overflow:hidden;background:#38bdf8}#cv{display:block;touch-action:none}`,
    body: `<div class="hud"><div class="stat"><small>Score</small><b id="score">0</b></div><div class="stat"><small>Best</small><b id="best">0</b></div></div>
<div class="board-wrap" id="bw"><canvas id="cv" aria-label="Flap Hop board"></canvas><div class="overlay" id="ov"><h2 id="ovt"></h2><p id="ovp"></p><div class="row"><button class="btn pri" id="ovb" type="button">Play</button></div></div></div>
<p class="hint">Tap the board, or press Space or the Up arrow, to flap.</p>`,
    js: '/s/g-flap.js',
    how: ['Tap the board to make the bird flap upward. When you do not tap, it falls.', 'Fly through the gap in each pair of green pillars.', 'Touching a pillar or the ground ends the run.', 'Each pillar you pass scores one point. The pillars move a little faster as your score grows.'],
    tips: ['Small, steady taps are easier to control than big ones.', 'Look at the next gap, not at the bird.', 'Stay calm after a high score. Most runs end from rushing.'],
    faq: [['Is it one-handed?', 'Yes. You only ever tap, so it works well with one thumb.'], ['Does it save my best score?', 'Yes, on this device.'], ['Can I play with a keyboard?', 'Yes. Press Space, the Up arrow or W to flap.']]
  },
  'beat-tiles-game': {
    title: 'Beat Tiles: Free Tap the Tiles Reflex Game', h1: 'Beat Tiles', desc: 'Play Beat Tiles free in your browser. Tap the dark tiles as they fall, never tap white, and keep up as the speed rises. Made for touch. No download.',
    css: `#bw{border:1px solid var(--line);border-radius:18px;overflow:hidden;background:#eef1ff}#cv{display:block;touch-action:none}`,
    body: `<div class="hud"><div class="stat"><small>Tiles</small><b id="score">0</b></div><div class="stat"><small>Best</small><b id="best">0</b></div></div>
<div class="board-wrap" id="bw"><canvas id="cv" aria-label="Beat Tiles board"></canvas><div class="overlay" id="ov"><h2 id="ovt"></h2><p id="ovp"></p><div class="row"><button class="btn pri" id="ovb" type="button">Play</button></div></div></div>
<p class="hint">Tap the dark tiles. On a keyboard use D, F, J, K for the four columns.</p>`,
    js: '/s/g-tiles.js',
    how: ['Each row has one dark tile. Tap it before it reaches the bottom.', 'Always tap the lowest dark tile first.', 'Tapping a white tile, or letting a dark tile slip past the bottom, ends the game.', 'The tiles fall faster as your score climbs.'],
    tips: ['Look one or two rows ahead of the one you are tapping.', 'Use both thumbs, one for each side of the board.', 'Stay relaxed. Tense, jumpy taps cause most misses.'],
    faq: [['What happens if I tap the wrong column?', 'The game ends right away, so tap carefully.'], ['Can I use two fingers?', 'Yes. Two thumbs is the fastest way to play.'], ['Which keys work on a computer?', 'D, F, J and K, or the arrow keys, for the four columns.']]
  },
  'echo-memory-game': {
    title: 'Echo Memory: Free Pattern Memory Game', h1: 'Echo Memory', desc: 'Play Echo Memory free in your browser. Watch the pattern of lights and sounds, then repeat it. It grows by one step every round. Works on phones. No download.',
    css: `.eboard{width:min(100%,380px);margin:0 auto;aspect-ratio:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:12px;padding:12px;background:#0f1630;border:1px solid var(--line);border-radius:28px;touch-action:none}
.epad{border:0;padding:0;cursor:pointer;background:var(--c);filter:brightness(.5) saturate(.85);transition:filter .08s,box-shadow .08s,transform .08s;-webkit-tap-highlight-color:transparent;touch-action:none}
.epad:disabled{cursor:default;opacity:1}.epad.on{filter:brightness(1.25) saturate(1.1);box-shadow:0 0 44px var(--c);transform:scale(.98)}.epad.hint{outline:4px solid #fff;outline-offset:-6px}
.e0{--c:#34d399;border-radius:100% 14% 14% 14%}.e1{--c:#fb7185;border-radius:14% 100% 14% 14%}.e2{--c:#fbbf24;border-radius:14% 14% 14% 100%}.e3{--c:#5b8cff;border-radius:14% 14% 100% 14%}
.ecore{position:absolute;left:50%;top:50%;width:30%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:#0b0f1d;border:4px solid #3a4270;display:grid;place-items:center;font-size:clamp(22px,8vw,34px);font-weight:800;pointer-events:none;transition:border-color .15s}.ecore.your{border-color:var(--accent2)}
.estatus{text-align:center;font-weight:800;font-size:20px;min-height:30px;margin:12px 0 0}.shake{animation:eshk .4s}@keyframes eshk{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}`,
    body: `<div class="hud"><div class="stat"><small>Rounds</small><b id="score">0</b></div><div class="stat"><small>Best</small><b id="best">0</b></div></div>
<div class="board-wrap eboard" id="eboard"><button class="epad e0" type="button" aria-label="Green pad"></button><button class="epad e1" type="button" aria-label="Red pad"></button><button class="epad e2" type="button" aria-label="Yellow pad"></button><button class="epad e3" type="button" aria-label="Blue pad"></button><div class="ecore" id="ecore"></div><div class="overlay" id="ov" style="border-radius:28px"><h2 id="ovt"></h2><p id="ovp"></p><div class="row"><button class="btn pri" id="ovb" type="button">Play</button></div></div></div>
<p class="estatus" id="estatus" role="status" aria-live="polite"></p>
<div class="row" style="margin-top:4px"><button class="btn" id="sound" type="button" aria-pressed="true">Sound on</button></div><p class="hint">Keys 1 to 4 (or Q, W, A, S) also work on a computer.</p>`,
    js: '/s/g-echo.js',
    how: ['Press Play and watch the pads light up in a pattern.', 'When the centre says Your turn, tap the pads in the same order.', 'Get it right and the pattern grows by one step. Get it wrong and the game ends.', 'Turn sound on for a different note on every pad. It helps your memory.'],
    tips: ['Say the colours out loud as they flash.', 'Group the steps in threes, like a phone number.', 'Turn sound on. Hearing the notes is a second clue.'],
    faq: [['Does it need sound?', 'No. Sound is optional and can be switched off with the button under the board.'], ['What is my score?', 'The number of full rounds you repeated correctly.'], ['Does it speed up?', 'Yes. The lights flash a little faster as the pattern gets longer.']]
  },
  'dodge-rush-game': {
    title: 'Dodge Rush: Free Space Dodging Game', h1: 'Dodge Rush', desc: 'Play Dodge Rush free in your browser. Drag your ship to dodge falling rocks and collect bonus stars. Three lives and a growing speed. Made for phones. No download.',
    css: `#bw{border:1px solid var(--line);border-radius:18px;overflow:hidden;background:#0b1030}#cv{display:block;touch-action:none}`,
    body: `<div class="hud"><div class="stat"><small>Score</small><b id="score">0</b></div><div class="stat"><small>Best</small><b id="best">0</b></div></div>
<div class="board-wrap" id="bw"><canvas id="cv" aria-label="Dodge Rush board"></canvas><div class="overlay" id="ov"><h2 id="ovt"></h2><p id="ovp"></p><div class="row"><button class="btn pri" id="ovb" type="button">Play</button></div></div></div>
<p class="hint">Drag on the board to steer. On a keyboard use the arrow keys or A and D.</p>`,
    js: '/s/g-dodge.js',
    how: ['Put a finger on the board and drag left or right. Your ship follows.', 'Steer around the falling rocks. Each hit costs one of your three lives.', 'Fly into the yellow stars for 25 bonus points each.', 'Your score also grows every second you survive, and the rocks fall faster over time.'],
    tips: ['Keep your finger low on the screen so you can see the board.', 'Small moves beat big swerves.', 'Do not chase a star into a crowd of rocks.'],
    faq: [['How many lives do I get?', 'Three. After a hit your ship blinks and cannot be hit for a moment.'], ['How is the score worked out?', 'Ten points per second survived, plus 25 for every star.'], ['Can I play with a mouse?', 'Yes. Click and drag, or just use the arrow keys.']]
  }
};

const INTRO = {
  '2048-game': [['\u{1F446}', 'Swipe to slide', 'Swipe in any direction. Every tile slides as far as it can go.'], ['➕', 'Merge matching tiles', 'When two tiles with the same number touch, they join into one tile with double the value.'], ['\u{1F3C6}', 'Reach 2048', 'Keep your biggest tile in a corner. Made a mistake? Tap Undo.']],
  'block-drop-game': [['↔️', 'Move and rotate', 'Use the buttons under the board to move. Tap the board to rotate the falling piece.'], ['\u{1F9F1}', 'Clear lines', 'Fill a whole row with no gaps and it disappears. Clearing four rows at once scores the most.'], ['\u{1F47B}', 'Ghost and Hold', 'The faint ghost shows where the piece will land. Tap Hold to save a piece for later.']],
  'wordgrid-game': [['⌨️', 'Guess the word', 'Type a five-letter word and press Enter. You have six tries.'], ['\u{1F7E9}', 'Read the colours', 'Green: right letter, right spot. Yellow: in the word, wrong spot. Grey: not in the word.'], ['\u{1F4C5}', 'Daily or practice', 'There is a new word every day. Switch to Practice for as many games as you like.']],
  'snake-game': [['\u{1F40D}', 'Steer the snake', 'Swipe on the board, tap the arrow pad, or use the arrow keys.'], ['\u{1F34E}', 'Eat to grow', 'Every apple makes the snake longer and scores a point.'], ['⚠️', 'Stay alive', 'Do not hit a wall or your own tail. Choose Easy, Normal or Fast above the board.']],
  'minesweeper-game': [['\u{1F446}', 'Tap to open', 'Tap a square to open it. Your first tap is always safe.'], ['\u{1F522}', 'Read the numbers', 'A number tells you how many of the squares around it hold mines.'], ['\u{1F6A9}', 'Flag the mines', 'Press and hold a square to flag it, or switch on Flag mode. Open every safe square to win.']],
  'color-sort-game': [['\u{1F9EA}', 'Tap a tube', 'Tap a tube to pick up the colours on top of it.'], ['➡️', 'Tap where to pour', 'Tap another tube to pour. You can pour onto the same colour, or into an empty tube.'], ['\u{1F3AF}', 'One colour per tube', 'Sort until every tube holds a single colour. Stuck? Use Undo, Restart or the Extra tube button.']],
  'stack-tower-game': [['\u{1F446}', 'Tap to drop', 'A block slides back and forth. Tap anywhere on the board to drop it.'], ['✂️', 'Line it up', 'Any part that hangs over is cut off, so the next block is smaller.'], ['✨', 'Go perfect', 'Land a block exactly on top to keep its size. Three Perfects in a row make it grow back.']],
  'flap-hop-game': [['\u{1F446}', 'Tap to flap', 'Each tap makes the bird hop up. If you do not tap, it falls.'], ['\u{1F7E2}', 'Glide through the gaps', 'Fly between the green pillars. Touching a pillar or the ground ends the run.'], ['\u{1F3C5}', 'Beat your best', 'Every pillar you pass is one point. It gets a little faster as you go.']],
  'beat-tiles-game': [['⬛', 'Tap the dark tile', 'One tile in each row is dark. Tap it as it falls.'], ['\u{1F6AB}', 'Never tap white', 'Tapping a white tile, or missing a dark one, ends the game.'], ['⚡', 'Keep up', 'The tiles speed up the longer you play. Always tap the lowest dark tile first.']],
  'echo-memory-game': [['\u{1F440}', 'Watch the pattern', 'The pads light up in a pattern. Watch carefully.'], ['\u{1F446}', 'Repeat it', 'When it says Your turn, tap the same pads in the same order.'], ['\u{1F501}', 'One more each round', 'Every round adds one more step. Turn sound on for an extra clue.']],
  'dodge-rush-game': [['\u{1F448}', 'Drag to steer', 'Put a finger anywhere on the board and drag left or right. Your ship follows.'], ['☄️', 'Dodge the rocks', 'You have three lives. Every hit costs one.'], ['⭐', 'Grab the stars', 'Stars give bonus points. Your score also grows the longer you survive.']]
};

const nav = (title) => `<header class="gbar"><div class="wrap in"><a class="gbrand" href="/games/" aria-label="Back to all games"><i></i><span>&#8249; Games</span></a><div class="gtitle">${esc(title)}</div><nav class="gnav" aria-label="Main"><a href="/games/" class="hide-s">All games</a><a href="/">Apps</a></nav></div></header>`;

function more(slug) {
  const rest = GAMES.filter((g) => g.slug !== slug).slice(0, 6);
  return `<section class="more"><h2>More free games</h2><div class="mgrid">${rest.map((g, i) => `<a class="mcard" href="/${g.slug}/">${artFor(g.slug, 'm' + i)}<span>${esc(g.name)}</span></a>`).join('')}</div><p class="hint"><a href="/games/">See all ${GAMES.length} games</a></p></section>`;
}

function page(slug) {
  const g = byslug[slug], d = PAGES[slug], url = `${SITE}/${slug}/`;
  const ld = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'VideoGame', name: d.h1, url, description: d.desc, gamePlatform: 'Web browser', applicationCategory: 'Game', playMode: 'SinglePlayer', genre: g.tags[0], image: url + 'og.png', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@type': 'Person', name: PUBLISHER, url: SITE + '/' } },
      { '@type': 'HowTo', name: `How to play ${d.h1}`, step: d.how.map((t, i) => ({ '@type': 'HowToStep', position: i + 1, text: t })) },
      { '@type': 'FAQPage', mainEntity: d.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Apps', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'Games', item: SITE + '/games/' }, { '@type': 'ListItem', position: 3, name: d.h1, item: url }] }
    ]
  };
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0f1d"><title>${esc(d.title)} | ${PUBLISHER}</title><meta name="description" content="${esc(d.desc)}"><link rel="canonical" href="${url}"><meta property="og:title" content="${esc(d.title)}"><meta property="og:description" content="${esc(d.desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:site_name" content="${PUBLISHER}"><meta property="og:image" content="${url}og.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(d.title)}"><meta name="twitter:description" content="${esc(d.desc)}"><meta name="twitter:image" content="${url}og.png"><link rel="stylesheet" href="/s/game.css"><style>${d.css}</style><script type="application/ld+json">${JSON.stringify(ld)}</script></head><body>
${nav(d.h1)}
<main id="main"><div class="gmain"><h1 class="sr" style="position:absolute;left:-999px">${esc(d.h1)}</h1>${d.body}</div>
<article class="info"><h2>How to play ${esc(d.h1)}</h2><ol>${d.how.map((t) => `<li>${esc(t)}</li>`).join('')}</ol><h2>Tips</h2><ul>${d.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><h2>Questions</h2>${d.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</article>
${more(slug)}</main>${footer}<div class="toast" id="toast" role="status"></div>
<noscript><p style="text-align:center;padding:20px">Please enable JavaScript to play ${esc(d.h1)}. <a href="/games/">All games</a></p></noscript>
<script src="/s/game-common.js"></script>${d.pre ? `<script src="${d.pre}"></script>` : ''}<script src="${d.js}"></script>${INTRO[slug] ? `<script>G.tips(${JSON.stringify(slug)},${JSON.stringify(INTRO[slug]).replace(/</g, '\\u003c')});</script>` : ''}</body></html>`;
}

write('games/index.html', hub());
Object.keys(PAGES).forEach((s) => write(`${s}/index.html`, page(s)));
console.log('built hub + ' + Object.keys(PAGES).length + ' games');
