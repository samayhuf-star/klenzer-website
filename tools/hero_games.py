#!/usr/bin/env python3
"""Put playable games in the first screen: moves "Quick facts" (and extra intro
paragraphs) below the games on the homepage, collection pages and guides.
Safe to run again. Usage: python3 tools/hero_games.py (from the repo root)"""
import glob, re
QF = re.compile(r'<section class="qf"[^>]*>.*?</section>\s*', re.S)
CSS = '/kg/games.css?v=hero1'

def eager(html, n=7):
    return re.sub(r' loading="lazy"', '', html, count=n)

def fix(s, path):
    m = QF.search(s)
    if not m: return s
    qf = m.group(0).strip()
    if path == 'index.html':
        a = s.find('<section class="block" id="featured">')
        if a < 0 or m.start() > a: return s
        s = s[:m.start()] + s[m.end():]
        a = s.index('<section class="block" id="featured">')
        e = s.index('</section>', a) + 10
        return s[:e] + '\n' + qf + s[e:]
    g = re.search(r'<section><h2>Play these games now</h2>.*?</section>', s, re.S)
    if g and m.start() < g.start():
        leads = list(re.finditer(r'<p class="lead">.*?</p>', s[:m.start()], re.S))
        extra = ''.join(x.group(0) for x in leads[1:])
        grid = eager(g.group(0)).replace('<section>', '<section class="herogames">', 1)
        return s[:leads[0].end()] + '\n' + grid + '\n' + extra + qf + s[g.end():]
    st = re.search(r'<div class="stage" id="stage">.*?</iframe>\s*<div class="gbar">.*?</div>\s*</div>', s, re.S)
    if st and m.start() < st.start():
        return s[:m.start()] + st.group(0) + '\n' + qf + s[st.end():]
    return s

n = 0
for p in ['index.html'] + sorted(glob.glob('*/index.html')):
    s = open(p, encoding='utf-8', newline='').read()
    t = fix(s, p)
    if t != s:
        t = t.replace('href="/kg/games.css"', f'href="{CSS}"')
        open(p, 'w', encoding='utf-8', newline='').write(t); n += 1; print(p)
# Games hub (all languages): one swipeable language row and filter row on phones
HUB = '<style id="hero-games">@media (max-width:640px){.lang-box{margin:10px 0 4px;padding:10px}.lang-box>.lang-bar,.tools .pills{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.lp,.tools .pill{flex:0 0 auto}.tools .pills{max-width:100%;min-width:0}}</style>'
for p in ['games/index.html'] + sorted(glob.glob('games/*/index.html')):
    s = open(p, encoding='utf-8', newline='').read()
    if 'class="lang-bar"' in s and 'class="tools"' in s and 'id="hero-games"' not in s:
        open(p, 'w', encoding='utf-8', newline='').write(s.replace('</head>', HUB + '</head>', 1)); n += 1
print(n, 'pages changed')
