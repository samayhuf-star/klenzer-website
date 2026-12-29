#!/usr/bin/env python3
"""Landing pages for the arcade games under /games/<slug>/.
The playable game lives in /games/<slug>/play/ (noindex); /games/<slug>/ is the crawlable page around it.
If a game is re-exported, copy its files into play/, then run: python3 tools/arcade_pages.py
"""
import os, json, html, shutil, sys, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://klenzer.online'
esc = lambda s: html.escape(s, quote=True)
# slug: (name, <title>, meta description, genre, lede, how-to steps, tips, faq, related slugs)
G = {
'brick-breaker': ('Brick Breaker Neon','Brick Breaker Neon: Play Free Online','Play a neon brick breaker free in your browser. Drag to aim, fire a stream of balls and clear bricks before they reach the danger line. No download.','Arcade',
 'Aim, release and let the balls bounce. Bricks move closer every wave, and the run ends when they cross the danger line.',
 ['Drag to aim, then release to fire. On a keyboard, use the arrow keys and Space.','Collect +1 orbs to add more balls to your next shot.','Pick up lasers and bombs to clear several bricks at once.','Stop the bricks from reaching the danger line. Each wave pushes them closer.'],
 ['Aim for narrow gaps at the side. Balls trapped above the bricks hit far more of them.','Collect +1 orbs early, because extra balls help on every later wave.'],
 [('How do I aim on a phone?','Touch and drag anywhere on the board to set the angle, then lift your finger to fire.'),('When does the game end?','When bricks cross the danger line at the bottom. You can start again from wave 1 straight away.')],['bubble-pop','stack-ball-smash','zigzag-neon']),
'bubble-pop': ('Bubble Pop Blitz','Bubble Pop Blitz: Free Bubble Shooter Game','Free bubble shooter with 60 levels. Aim, bounce shots off the walls and match three or more bubbles to pop them. Plays in your browser, no download.','Puzzle',
 'A bubble shooter with 60 levels. Match three or more of a colour before the bubbles reach the bottom.',
 ['Aim with your finger or mouse and release to shoot.','Match three or more bubbles of the same colour to pop them.','Tap the small bubble, or press Space, to swap to the next colour.','Clear the level before you run out of shots. You earn up to three stars.'],
 ['Pop the bubbles that hold others up and everything below them falls.','Bank shots off the side walls to reach gaps you cannot hit directly.'],
 [('How many levels are there?','There are 60 levels, and you can replay any level you have unlocked from the level menu.'),('Can I change the bubble I am about to shoot?','Yes. Tap the small bubble next to the launcher, or press Space, to swap.')],['fruit-merge','triple-tile','brick-breaker']),
'coin-drop-pusher': ('Coin Drop Pusher','Coin Drop Pusher: Free Coin Pusher Game Online','Play a coin pusher free in your browser. Time your drops, push coins and gems over the front lip and avoid the side gutters. Virtual coins only.','Arcade',
 'The arcade coin pusher in your browser. Coins are virtual and have no cash value.',
 ['Tap to drop a coin onto the moving shelf.','Coins that fall over the front lip count as wins.','Coins that slip into the side gutters are lost.','Push gems and jackpot pieces over the edge for bigger rewards.'],
 ['Drop when the pusher is moving back, so the coin lands flat behind the pile.','Drop near the middle. Coins at the edges tend to end up in the gutters.'],
 [('Is this gambling?','No. The coins are virtual, cannot be bought back or cashed out, and have no real-world value.'),('What are the gutters?','They are gaps at the sides. Coins that fall there do not count.')],['idle-factory','stack-ball-smash','knife-hit-master']),
'fruit-merge': ('Fruit Merge Drop','Fruit Merge Drop: Free Watermelon Merge Game','Drop fruit, merge matching pairs and work up to the watermelon. A free fruit merge game for phone and desktop browsers. No download or sign-up.','Puzzle',
 'Drop fruit into the box. Two of the same merge into the next size up, all the way to the watermelon.',
 ['Move your finger or mouse to choose where the fruit falls, then release or click to drop. The left and right arrow keys and Space also work.','Two matching fruits that touch merge into a larger one.','Check the Next preview before you drop.','Keep the pile inside the box. The game ends when it overflows.'],
 ['Keep the biggest fruit in one corner and build down in size from there.','Avoid burying small fruit under big ones, because they become hard to match.'],
 [('What is the biggest fruit?','The watermelon. Getting there takes a long chain of merges.'),('How does the combo counter work?','Merges that happen in quick succession raise the combo, which is worth more points.')],['hexa-merge-blitz','bubble-pop','wood-block-1010-zen']),
'hexa-merge-blitz': ('Hexa Merge Blitz','Hexa Merge Blitz: Free Hexagon Merge Puzzle','Place tiles on a hexagon board and merge matching groups into bigger numbers. Free hexa merge puzzle in your browser, with power-ups for long chains.','Puzzle',
 'A merge puzzle on a hexagon board. Place tiles next to matching ones and set off chains.',
 ['Tap an empty hexagon to place the next tile.','Matching tiles that touch merge into a higher one.','Set off chains of three or more merges to earn power-ups.','Use a bomb when the board fills up.'],
 ['Leave a few empty cells around your highest tile so it has room to merge.','Place tiles so one merge creates the match for the next.'],
 [('What happens when the board is full?','The run is over unless you have a bomb to clear space.'),('How do I get power-ups?','Trigger a chain of three or more merges with a single tile.')],['fruit-merge','wood-block-1010-zen','triple-tile']),
'idle-factory': ('Idle Coin Factory','Idle Coin Factory: Free Idle Clicker Game','Stamp coins, buy machines and hire managers in this free idle factory game. Your factory keeps earning while you are away. Plays in your browser.','Simulation',
 'Start by stamping coins by hand, then build an automated line that keeps earning while you are away.',
 ['Tap Stamp Coin, or press Space, to make your first coins.','Buy and upgrade coin machines so the factory earns by itself.','Hire managers to make machines permanently faster.','After earning $50K in total, prestige to reset for Golden Gears. Each gear adds 25% income for good.'],
 ['Use the 10x or MAX buttons once upgrades get cheap compared with your income.','Come back later to collect what the factory earned while you were away.'],
 [('Does it earn when the tab is closed?','Yes. When you return, you collect the coins minted while you were away.'),('What does prestige do?','It resets your machines and coins in exchange for Golden Gears, which raise income permanently.')],['coin-drop-pusher','tower-guard','fruit-merge']),
'knife-hit-master': ('Knife Hit Master','Knife Hit Master: Free Knife Throwing Game','Throw knives into a spinning target without hitting the ones already there. Free browser game with a boss every five stages. No download.','Arcade',
 'One tap, one knife. Land every blade in the spinning target without touching another one.',
 ['Tap or press Space to throw a knife.','Land every knife in the target to clear the stage.','Hitting a knife that is already stuck ends the run.','Slice apples to unlock new blades. A boss appears every five stages.'],
 ['Watch a full turn before your first throw, since some targets change direction.','Fill one side first and keep an open area to aim for at the end.'],
 [('How do I unlock new knives?','Collect apples by hitting them on the target.'),('How often do bosses appear?','Every fifth stage is a boss.')],['stack-ball-smash','zigzag-neon','brick-breaker']),
'lane-dash': ('Neon Lane Dash','Neon Lane Dash: Free 3-Lane Runner Game','A free three-lane endless runner in your browser. Switch lanes, jump barriers, slide under lasers and collect coins for neon skins. No download.','Arcade',
 'An endless synthwave runner. Switch lanes, jump, slide and see how far you get.',
 ['Swipe left or right to change lane, or use A and D or the arrow keys.','Swipe up to jump over barriers. W, the up arrow and Space also work.','Swipe down to slide under lasers, or press S or the down arrow.','Collect coins for new skins, and grab shields and magnets on the way.'],
 ['Look at the far end of the track, not at your runner.','The middle lane gives you two ways out, so return to it when the track is clear.'],
 [('What does the shield do?','It absorbs one hit, so you can keep running.'),('What are coins for?','You spend them on runner skins in the shop.')],['zigzag-neon','snake-arena-rush','stack-ball-smash']),
'nut-bolt-sort': ('Nut & Bolt Sort','Nut & Bolt Sort: Free Colour Sorting Puzzle','Sort coloured nuts so each bolt holds a single colour. Free nut and bolt sorting puzzle for phone and desktop browsers, with undo and restart.','Puzzle',
 'Move the nuts between bolts until every bolt holds one colour.',
 ['Tap a bolt to pick up its top nut, then tap another bolt to move it.','Place nuts on a matching colour or an empty bolt.','Finish the level when each bolt holds only one colour.','Use Undo or Restart if you get stuck.'],
 ['Empty one bolt as early as you can. Free space is the most useful thing on the board.','Look for colours that need only one or two moves to finish.'],
 [('Can I undo a move?','Yes. Each level starts with a few undos.'),('Is there a time limit?','No. The game counts your moves, not your time.')],['water-sort-alchemy','triple-tile','parking-jam']),
'parking-jam': ('Parking Jam Escape','Parking Jam Escape: Free Car Parking Puzzle','Tap cars in the right order to clear a jammed car park. 65 free levels in your browser, with a hint button if you get stuck. No download.','Puzzle',
 'A jammed car park, 65 levels and one question: which car leaves first?',
 ['Tap a car to drive it out in the direction it faces.','A blocked car honks and stays put, so clear the way first.','Empty the whole car park to finish the level.','Tap Hint if you cannot see the next move.'],
 ['Start with cars at the edge that face an open road.','Work backwards from the car that blocks the most others.'],
 [('How many levels are there?','There are 65.'),('Why does my car not move?','Another car is in its path. Move that one first.')],['nut-bolt-sort','triple-tile','wood-block-1010-zen']),
'snake-arena-rush': ('Snake.io Arena Rush','Snake Arena Rush: Free Snake Game vs Bots','Eat, grow and cut off rival snakes in a free arena game against computer players. Steer with your finger or mouse. No download or sign-up.','Arcade',
 'Snake in an open arena against computer-controlled rivals. Out-eat them, cut them off and take what they drop.',
 ['Move your finger or pointer to steer.','Eat to grow longer.','Hold Boost, or Space, to sprint.','Make rivals run into you, then eat what they leave behind.'],
 ['Boost to cross in front of a rival, not to chase from behind.','Stay near the edges while you are small.'],
 [('Am I playing against real people?','No. The other snakes are computer-controlled, so you can start at any time.'),('How is this different from classic Snake?','You move freely in an open arena with rivals. For the grid version, play our classic Snake game.')],['lane-dash','zigzag-neon','tower-guard']),
'solitaire': ('Solitaire Classic Pro','Solitaire Classic: Play Free, Draw 1 or Draw 3','Play Klondike Solitaire free in your browser. Choose Draw 1 or Draw 3, Standard or Vegas scoring, and a daily deal that can be won. No download.','Card',
 'Classic Klondike with Draw 1 and Draw 3, two scoring styles and a daily challenge.',
 ['Build the four foundations from ace to king, one suit each.','In the columns, place cards in descending order and alternate red and black.','Only a king can move to an empty column.','Tap the stock to draw one or three cards, depending on your setting.'],
 ['Turn over face-down cards before you play from the stock.','Do not empty a column unless you have a king ready to fill it.'],
 [('What is the difference between Draw 1 and Draw 3?','Draw 1 turns one stock card at a time and is easier. Draw 3 turns three and lets you play only the top one.'),('Can every game be won?','Not every random Klondike deal can be won. The daily challenge uses a deal that can.')],['triple-tile','word-link-cascade','trivia-duel-blitz']),
'stack-ball-smash': ('Stack Ball Smash','Stack Ball Smash: Free Helix Smash Game','Hold to smash down through a spinning helix tower and let go before you hit black. A free one-touch game for phone and desktop. No download.','Arcade',
 'Hold to smash, let go to bounce. Reach the bottom of the tower without hitting black.',
 ['Hold your finger down, or hold Space, to smash through the platforms.','Release to bounce in place.','Never smash into a black section.','Reach the bottom to finish the level.'],
 ['Use short holds while the black sections are close together.','Watch the spin for a moment. The safe gap comes round at a steady pace.'],
 [('What ends the run?','Smashing into a black section.'),('Can I play with a keyboard?','Yes. Hold Space to smash and let go to bounce.')],['knife-hit-master','zigzag-neon','brick-breaker']),
'tower-guard': ('Tower Guard TD','Tower Guard TD: Free Tower Defense Game Online','Defend the Nexus Core across 30 waves with four turret types and a boss every fifth wave. Free tower defense game in your browser. No download.','Strategy',
 'Tower defense across 30 waves, with four turret types and a boss every fifth wave.',
 ['Tap a glowing pad to build a turret, and tap a turret to upgrade or sell it.','Pulse fires fast bolts at one enemy. Cannon deals splash damage.','Cryo slows enemies in an area. Tesla chains lightning between them.','You start with 180 gold and 20 lives. Survive all 30 waves to win.'],
 ['Put Cryo next to a Cannon. Slowed enemies stay in the blast longer.','Save gold before waves 5, 10, 15 and so on, when a boss arrives.'],
 [('How many waves are there?','There are 30, with a boss every fifth wave.'),('Which turret should I build first?','Pulse is the cheapest at 50 gold, so it is an easy first choice.')],['idle-factory','snake-arena-rush','parking-jam']),
'triple-tile': ('Triple Tile Zen','Triple Tile Zen: Free Match-3 Tile Game','Tap free tiles and match three of a kind before the seven-slot tray fills up. A calm, free triple tile game for phone and desktop browsers.','Puzzle',
 'A calm tile-matching puzzle. Collect three of a kind before the tray fills.',
 ['Tap a bright tile to move it to the tray. Dimmed tiles are covered.','Three identical tiles in the tray clear automatically.','Do not fill all seven slots.','Clear every tile to finish the level.'],
 ['Go for tiles that uncover the most others.','Avoid holding more than two unfinished sets at once.'],
 [('Why can I not tap some tiles?','They are covered. Remove the tiles on top first.'),('How big is the tray?','It has seven slots.')],['nut-bolt-sort','solitaire','bubble-pop']),
'trivia-duel-blitz': ('Trivia Duel Blitz','Trivia Duel Blitz: Free Online Trivia Game','Answer fast in a free trivia duel. Quick answers score bigger bonuses, and five in a row starts a hot streak. Plays in your browser, no sign-up.','Trivia',
 'Multiple-choice trivia against the clock. The faster you answer, the bigger the bonus.',
 ['Read the question and tap an answer, or press 1 to 4.','Answer quickly for a bigger bonus.','Get five in a row to start a hot streak.','Finish with a higher score than your opponent.'],
 ['Rule out the wrong answers first. Two are often easy to spot.','Protect a streak: a slower correct answer beats a fast wrong one.'],
 [('Do I need an account?','No. Open the page and play.'),('Can I play on a computer?','Yes. Keys 1 to 4 pick an answer.')],['word-link-cascade','solitaire','snake-arena-rush']),
'water-sort-alchemy': ('Water Sort Alchemy','Water Sort Alchemy: Free Water Sort Puzzle','Pour coloured potions between tubes until each tube holds a single colour. Free water sort puzzle in your browser, with undo. No download.','Puzzle',
 'Pour glowing potions between tubes until every tube is one colour.',
 ['Tap a tube, then tap another to pour.','You can pour onto the same colour or into an empty tube, as long as there is room.','Finish when every tube holds a single colour.','Use Undo if you run out of moves.'],
 ['Keep one tube empty for as long as possible.','Look at the bottom layers first, because they decide the order.'],
 [('What if there are no moves left?','Undo a few pours or restart the level.'),('Is it timed?','No. Take as long as you like.')],['nut-bolt-sort','triple-tile','wood-block-1010-zen']),
'wood-block-1010-zen': ('Wood Block 1010 Zen','Wood Block Puzzle 1010: Play Free Online','Drag wooden pieces onto the board and fill rows or columns to clear them. A relaxing, free wood block puzzle for phone and desktop browsers.','Puzzle',
 'A quiet block puzzle. Fit the wooden pieces, clear lines and keep the board open.',
 ['Drag a piece onto the board, or tap the piece and then tap where it should go.','Fill a whole row or column to clear it.','Pieces cannot be rotated, so plan where each one fits.','The game ends when none of the remaining pieces fit.'],
 ['Keep room for a large square piece at all times.','Try to clear a row and a column with the same piece.'],
 [('Is there a timer?','No. You can think about each move.'),('Do blocks fall like in other block games?','No. Pieces stay where you place them until a line clears.')],['hexa-merge-blitz','fruit-merge','parking-jam']),
'word-link-cascade': ('Word Link Cascade','Word Link Cascade: Free Word Connect Game','Swipe letters on the wheel to make words and fill the crossword. A free word connect game in your browser, with bonus words. No download.','Word',
 'Link letters on the wheel to fill a small crossword, and look for bonus words along the way.',
 ['Swipe across letters to spell a word, or tap them one by one and tap the word to submit.','Words need at least three letters.','Fill every space in the crossword to finish the level.','Find bonus words that are not in the grid to earn coins.'],
 ['Start with three-letter words. They reveal letters for the longer ones.','Try adding S, ED or ER to words you have already found.'],
 [('What are bonus words?','Real words you can make from the wheel that are not in the crossword.'),('What is the shortest word allowed?','Three letters.')],['trivia-duel-blitz','solitaire','triple-tile']),
'zigzag-neon': ('ZigZag Neon','ZigZag Neon: Free One-Tap Zigzag Game','Tap to turn and stay on a neon zigzag track. Grab gems and hit the corners for perfect combos. Free one-tap game in your browser, no download.','Arcade',
 'One tap changes direction. Stay on the track for as long as you can.',
 ['Tap or press Space to switch direction.','Stay on the track. Falling off ends the run.','Turn right on a corner for a Perfect.','Collect gems along the way.'],
 ['Tap in rhythm with the track, not with the ball.','Look two corners ahead.'],
 [('What is a Perfect?','A turn made right at the corner. Several in a row build a combo.'),('Can I play it with one hand?','Yes. The whole game uses a single tap.')],['lane-dash','stack-ball-smash','knife-hit-master']),
}
CSS=''':root{--paper:#f8f9f5;--ink:#252e29;--muted:#5d665f;--accent:#47634f;--sage:#e9eee6;--line:#dce1d8;color-scheme:light}*{box-sizing:border-box}html,body{margin:0}body{background:var(--sage);color:var(--ink);font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}.play{height:100vh;height:100dvh;display:flex;flex-direction:column}header{flex:none;background:var(--paper);border-bottom:1px solid var(--line);padding:env(safe-area-inset-top) 10px 0}.bar{display:flex;align-items:center;justify-content:space-between;gap:8px;height:46px;max-width:1100px;margin:auto}a{color:inherit}.bar a{display:inline-flex;align-items:center;min-height:44px;text-decoration:none;font-weight:600;font-size:14px;color:var(--accent);white-space:nowrap}.bar h1{font-size:15px;font-weight:600;margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.stage{flex:1;min-height:0;display:flex;justify-content:center;background:#07071a}iframe{width:100%;max-width:960px;height:100%;border:0;display:block}.morebar{flex:none;display:flex;justify-content:center;align-items:center;min-height:42px;padding-bottom:env(safe-area-inset-bottom);background:var(--paper);border-top:1px solid var(--line);color:var(--accent);font-weight:700;font-size:14px;text-decoration:none}.info{max-width:46rem;margin:0 auto;padding:24px 16px 40px}.info h2{font-size:21px;line-height:1.2;margin:28px 0 8px}.lede{font-size:18px;color:var(--muted)}.crumbs{font-size:14px;color:var(--muted)}li{margin:6px 0}details{background:#fff;border:1px solid var(--line);border-radius:14px;margin-bottom:10px}summary{padding:14px 18px;font-weight:600;cursor:pointer}details p{margin:0;padding:0 18px 16px;color:var(--muted)}.rel{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.rel a{background:#fff;border:1px solid var(--line);border-radius:16px;overflow:hidden;text-decoration:none;font-weight:600;font-size:14px}.rel img{width:100%;height:auto;display:block}.rel span{display:block;padding:8px 10px}footer{background:#fff;border-top:1px solid var(--line);padding:26px 16px;font-size:14px;color:var(--muted);text-align:center}'''
GA='''<script async src="https://www.googletagmanager.com/gtag/js?id=G-MM0BC8J4KD"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-MM0BC8J4KD');</script>'''
KEEP={'play'}
def size(f):
    b=open(f,'rb').read(40)
    if b[12:16]==b'VP8X': return 1+int.from_bytes(b[24:27],'little'),1+int.from_bytes(b[27:30],'little')
    if b[12:16]==b'VP8 ': return int.from_bytes(b[26:28],'little')&0x3fff,int.from_bytes(b[28:30],'little')&0x3fff
    n=int.from_bytes(b[21:25],'little'); return (n&0x3fff)+1,((n>>14)&0x3fff)+1
for s,(name,title,desc,genre,lede,how,tips,faq,rel) in G.items():
    d=f'{ROOT}/games/{s}'; p=f'{d}/play'
    if not os.path.isdir(p):
        os.makedirs(p)
        for f in os.listdir(d):
            if f not in KEEP: shutil.move(f'{d}/{f}',f'{p}/{f}')
    ph=open(f'{p}/index.html').read()
    if 'name="robots"' not in ph:
        ph=ph.replace('<title>','<meta name="robots" content="noindex,follow"><title>',1); open(f'{p}/index.html','w').write(ph)
    assert len(title)<=60 and 70<=len(desc)<=160,(s,len(title),len(desc))
    url=f'{SITE}/games/{s}/'; img=f'{SITE}/games/thumbs/{s}.webp'
    graph=[{'@type':'VideoGame','name':name,'url':url,'description':desc,'gamePlatform':'Web browser','applicationCategory':'Game','playMode':'SinglePlayer','genre':genre,'image':img,'offers':{'@type':'Offer','price':'0','priceCurrency':'USD'},'publisher':{'@type':'Organization','name':'Googlinks LLC','url':SITE+'/'}},
     {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':n,'item':SITE+u} for i,(n,u) in enumerate([('Apps','/'),('Games','/games/'),(name,f'/games/{s}/')])]}]
    og=''.join(f'<meta {k}="{a}" content="{esc(v)}">' for k,a,v in [('property','og:title',title),('property','og:description',desc),('property','og:type','website'),('property','og:url',url),('property','og:site_name','Googlinks LLC'),('property','og:image',img),('name','twitter:card','summary_large_image')])
    cards=''
    for r in rel:
        w,h=size(f'{ROOT}/games/thumbs/{r}.webp'); cards+=f'<a href="/games/{r}/"><img src="/games/thumbs/{r}.webp" width="{w}" height="{h}" loading="lazy" alt="{esc(G[r][0])} game"><span>{esc(G[r][0])}</span></a>'
    li=lambda x:''.join(f'<li>{esc(i)}</li>' for i in x)
    open(f'{d}/index.html','w').write(f'''<!DOCTYPE html><html lang="en"><head>{GA}<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{esc(title)}</title><meta name="description" content="{esc(desc)}"><link rel="canonical" href="{url}">{og}<style>{CSS}</style><script type="application/ld+json">{json.dumps({'@context':'https://schema.org','@graph':graph},ensure_ascii=False)}</script></head><body><div class="play"><header><div class="bar"><a href="/games/">&#8249; Games</a><h1>{esc(name)}</h1><a href="/">Apps</a></div></header><main class="stage"><iframe src="play/" title="{esc(name)}" allow="autoplay; fullscreen" allowfullscreen onload="this.contentWindow.focus()"></iframe></main><a class="morebar" href="#how">How to play &#9662;</a></div>
<article class="info" id="how"><p class="crumbs"><a href="/">Apps</a> › <a href="/games/">Games</a> › {esc(name)}</p><p class="lede">{esc(lede)}</p><h2>How to play {esc(name)}</h2><ol>{li(how)}</ol><h2>Tips</h2><ul>{li(tips)}</ul><h2>Questions</h2>{''.join(f'<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q,a in faq)}<details><summary>Is {esc(name)} free?</summary><p>Yes. It runs in your browser with no download or sign-up. Some extras can be unlocked by watching an ad where ads are available.</p></details><h2>More free games</h2><div class="rel">{cards}</div><p><a href="/games/">See all games</a></p></article><footer>Publisher: Googlinks LLC &middot; <a href="/legal/privacy/">Privacy Policy</a> &middot; <a href="/legal/terms/">Terms of Use</a> &middot; <a href="/legal/support/">Support</a></footer><noscript>Please enable JavaScript to play {esc(name)}.</noscript></body></html>
''')
print('arcade pages',len(G))
