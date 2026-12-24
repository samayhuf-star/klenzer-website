#!/usr/bin/env python3
"""Run LAST, after any generator (gen/guides/articles/seo/games-build). Idempotent.
Applies hand-written titles/descriptions, fixes headings, canonicals and sitemap, and adds links to the calculators.
Usage: python3 tools/seo_fix.py
"""
import os,re,glob,html,datetime
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
SITE='https://klenzer.online'; TODAY='2026-12-24'
esc=lambda s:html.escape(s,quote=True)
M={ # path: (title or None, description or None)
'':('iPhone and Android Apps and Free Games | Googlinks LLC',None),
'alarm-klock':('Alarm Klock: Alarm App That Gets You Out of Bed','Alarm Klock is an alarm app for iPhone and Android that stops only after a mission: maths, memory, typing, squats, a walk or a QR scan.'),
'ank-numerology':('Ank Numerology: Lo Shu Grid and Life Path App','Numerology app for iPhone built on the Lo Shu grid. See your birth number, Life Path number and missing numbers, and check how a name matches.'),
'canada-pr-guide':('Canada PR Guide: Permanent Residence Routes App','iPhone app with step-by-step guides to the routes to Canadian permanent residence, and a pathway finder that shows which ones may fit you.'),
'chezz':('Chezz: Chess App with Bots and City Leaderboards','Play chess against bots or real players on iPhone and Android. Chezz has live rated games and city leaderboards, so you can climb your local table.'),
'digital-nomad-visa-finder':('Digital Nomad Visa Finder: Visas by Income','Enter your income and passport to see which digital nomad and remote-work visas you may qualify for. An app for iPhone and Android.'),
'divi-mood':('Divi Mood: Mood and Cycle Tracker for iPhone','A mood journal and cycle calendar for iPhone, with a penguin called Divi and a mood forecast based on your period dates.'),
'flag-country-quiz':('Flag and Country Quiz App: Flags and Passports','Test yourself on flags and countries, then try the passport and visa fact rounds. A quiz app for iPhone and Android.'),
'fly-connect':('Fly Connect: Network for Cabin Crew and Ground Staff',None),
'hisaab':('Hisaab: GST Bill and Invoice App for iPhone','GST billing and accounts for small businesses in India. Create GST bills and invoices on iPhone in a few taps.'),
'hyrox-coach':('Hybrid Trainer: AI Hybrid Training Plan App','Hybrid training on iPhone with an AI coach: strength and endurance in one plan that fits your level, your time and your pace.'),
'kids-home-workout-buddy':('Kids’ Home Workout Buddy: Exercise App for Kids','Short, fun home workouts and daily movement routines made for children. An app for iPhone.'),
'krosz-visa-guide':('Krosz Visa Guide: Check If You Need a Visa','Search visa and document requirements by country and see whether you need a visa for your trip. An app for iPhone and Android.'),
'lulla':('Lulla: Sleep Sounds App for iPhone and Android','Calming sleep sounds you can play all night, to help you wind down and drift off. An app for iPhone and Android.'),
'passvio':('Passvio: Visa-Free Countries by Passport','Pick your passport and see each country as visa-free, visa on arrival, eVisa or visa required. An app for iPhone and Android.'),
'photo-info-scanner':('Photo Info Scanner: Text, Links and Places in Photos','Pull links, text and places out of the photos you choose to scan. An app for iPhone and Android.'),
'playsz':('Playsz: Private Video Vault with Face ID','Keep private videos in a vault on your iPhone that opens with Face ID. Playsz is a private video player and vault.'),
'pondly':('Pondly: Water Tracker with a Growing Penguin','Track your water and get reminders on iPhone, with a penguin that grows as you hydrate.'),
'scanwise':('Scanwise: QR Code Scanner with Link Checks','Scan QR codes and barcodes on iPhone with the camera or from a photo, and check whether a link looks safe before you open it.'),
'stargaze':('Stargaze: Sky Map and Star Finder for iPhone','Point your iPhone at the night sky to see what you are looking at, with a live sky map that follows where you point.'),
'surefit':('Surefit: Gym and Home Workout Planner','Pick your goal, level, equipment, days per week and session length, and Surefit builds a strength session that fits. An app for iPhone.'),
'time-kundli':('Time Kundli: Kundli and Match-Making App','Kundli and marriage match-making reports with a month-by-month timeline. An astrology app for iPhone.'),
'travel-advisory-alerts':('Travel Advisory Alerts: Country Safety App','Save the countries you care about, check travel advisories and get told when they change. An app for iPhone and Android.'),
'twist-21-game':('Twist 21: Free Blackjack with Action Cards',None),
'articles/free-up-iphone-storage-without-losing-photos':('Free Up iPhone Storage Without Losing Photos',None),
'articles/is-this-qr-code-safe-iphone':('Is This QR Code Safe? 6 Checks on iPhone',None),
'articles/how-to-calculate-life-path-number':('How to Calculate Your Life Path Number (Examples)','Work out your Life Path number from your birth date step by step, see what 1 to 9 and the master numbers mean, or use the free calculator.'),
'compare/klenzer-vs-slidebox':(None,'Klenzer and Slidebox compared from their App Store listings: features, free limits, pricing, size, languages and ratings, and where each one wins.'),
'compare/surefit-vs-fitbod':(None,'Surefit and Fitbod compared from their App Store listings: features, prices, trials, ratings, size and privacy, and when each is the better pick.'),
'use-cases/mulank-bhagyank-calculator-app':('Mulank and Bhagyank Calculator App for iPhone',None),
'dodge-rush-game':(None,'Play Dodge Rush free in your browser. Drag your ship to dodge falling rocks and collect bonus stars. Three lives, rising speed, no download.'),
'games':('Free Online Games: 2048, Chess, Ludo and Solitaire','Play 35 free browser games, including 2048, chess, Ludo, solitaire, water sort, tower defense and word games. No download or sign-up.'),
'legal/privacy':(None,'Privacy policy for the iPhone and Android apps and browser games published by Googlinks LLC.'),
'legal/support':(None,'Get help with iPhone and Android apps published by Googlinks LLC, including purchases, subscriptions and data requests.'),
'legal/terms':(None,'Terms of use for the iPhone and Android apps and browser games published by Googlinks LLC.'),
'privacy':(None,'Privacy policy for Klenzer, the iPhone and Android photo and storage cleaner by Googlinks LLC.'),
'support':(None,'Get help with Klenzer, the photo and storage cleaner: scanning, deleting, subscriptions and restoring purchases.'),
'terms':(None,'Terms of use for Klenzer, the iPhone and Android photo and storage cleaner by Googlinks LLC.'),
}
APPN={'ank-numerology':'Ank Numerology','divi-mood':'Divi Mood','stargaze':'Stargaze','snapinfo':'SnapInfo','photo-clutter-sorter':'Photo Clutter Sorter'}
KD={'privacy':'Privacy policy for {}: what data the app uses, how it is stored and how to contact us about it.','support':'Get help with {}: contact details, purchase questions and links to the privacy policy and terms.','terms':'Terms of use for {}: conditions for using the app, purchases and contact details.'}
KH={'privacy':'Privacy Policy','support':'Support','terms':'Terms of Use'}
for a,n in APPN.items():
    for k in KD:
        if os.path.exists(f'{a}/{k}/index.html'): M[f'{a}/{k}']=(None,KD[k].format(n))
def setmeta(h,t,d,url):
    if t:
        h=re.sub(r'<title>.*?</title>',lambda m:f'<title>{esc(t)}</title>',h,count=1,flags=re.S)
        for p in ('property="og:title"','name="twitter:title"'): h=re.sub(rf'<meta {p} content=".*?">',lambda m:f'<meta {p} content="{esc(t)}">',h)
    if d:
        if '<meta name="description"' in h: h=re.sub(r'<meta name="description" content=".*?"\s*/?>',lambda m:f'<meta name="description" content="{esc(d)}">',h,count=1)
        else: h=re.sub(r'</title>',lambda m:f'</title><meta name="description" content="{esc(d)}">',h,count=1)
        for p in ('property="og:description"','name="twitter:description"'): h=re.sub(rf'<meta {p} content=".*?">',lambda m:f'<meta {p} content="{esc(d)}">',h)
    if 'rel="canonical"' not in h: h=h.replace('</title>',f'</title><link rel="canonical" href="{url}">',1)
    return h
ch=set()
def edit(f,fn):
    h=open(f,encoding='utf-8').read(); n=fn(h)
    if n!=h: open(f,'w',encoding='utf-8').write(n); ch.add(f)
for p,(t,d) in M.items():
    if t: assert len(t)<=60,(p,len(t))
    if d: assert 70<=len(d)<=160,(p,len(d))
    f=f'{p}/index.html' if p else 'index.html'
    edit(f,lambda h:setmeta(h,t,d,f'{SITE}/{p}/' if p else SITE+'/'))
# per-app legal pages: one H1 and a way back to the app
for a,n in APPN.items():
    for k in KD:
        f=f'{a}/{k}/index.html'
        if not os.path.exists(f): continue
        def fx(h):
            if '<h1' not in h: h=re.sub(r'(<body[^>]*>)',lambda m:m.group(1)+f'\n<h1>{n} {KH[k]}</h1>',h,count=1)
            if 'class="sitenav"' not in h: h=h.replace('</body>',f'<p class="sitenav"><a href="/{a}/">{n}</a> · <a href="/legal/support/">Support</a> · <a href="/">All apps</a></p>\n</body>',1)
            return h
        edit(f,fx)
# articles: "a explore" grammar in every generated page
for f in glob.glob('**/index.html',recursive=True):
    if '/play/' in f: continue
    edit(f,lambda h:h.replace(' is a explore &amp; travel app',' is an explore &amp; travel app').replace(' is a explore & travel app',' is an explore & travel app'))
# hubs: cards are H3 directly under H1
for f in ['articles','best','compare','guides','reviews','use-cases']:
    lab={'articles':'All articles','best':'All lists','compare':'All comparisons','guides':'All guides','reviews':'All reviews','use-cases':'All use cases'}[f]
    edit(f'{f}/index.html',lambda h:h if 'class="hubh"' in h else h.replace('<div class="grid">',f'<h2 class="hubh">{lab}</h2><div class="grid">',1))
# wrapper games: the visible title becomes the H1, plus crawlable how-to text
W={'chess-game':('Play chess online against the computer',['Tap a piece, then tap the square you want to move it to.','Pick a bot that suits you. There are 50 levels, from beginner to brutal.','Protect your king and look for checkmate.'],'For online games against real players and city leaderboards, see the <a href="/chezz/">Chezz app</a>.'),
'ludo-game':('How to play Ludo with snakes',['Roll the dice and move a token.','Race all your tokens home before the other players do.','Watch for snakes. Landing on one sends you back.'],'The <a href="/ludo-meets-snake/">Ludo Meets Snake app</a> is the iPhone version, with dice you can verify.'),
'2-patti-game':('How to play 2 Patti',['Each player gets two cards.','Bet with play chips, or fold if your hand is weak.','The best two-card hand at the showdown wins the pot.'],'Play chips have no cash value. More about the game: <a href="/2-patti/">2 Patti app</a>.'),
'twist-21-game':('How to play Twist 21',['Get as close to 21 as you can without going over.','Play action cards to change the hand.','Beat your two computer rivals, Ava and Rex. The first to 5 points wins.'],'Chips have no cash value. More about the game: <a href="/twist-21/">Twist 21 app</a>.')}
for s,(h2,steps,extra) in W.items():
    def fx(h):
        h=re.sub(r'<div class="title">(.*?)</div>',r'<h1 class="title" style="margin:0">\1</h1>',h,count=1)
        if 'id="howto"' not in h:
            b=f'<section class="more" id="howto"><h2>{h2}</h2><ol>{"".join(f"<li>{x}</li>" for x in steps)}</ol><p>It is free, runs in your browser and needs no download or sign-up. {extra}</p></section>'
            h=h.replace('<footer>',b+'<footer>',1)
        return h
    edit(f'{s}/index.html',fx)
# portal builds of the same games: point search engines at the main page
for f in glob.glob('games/*-game/index.html'):
    s=f.split('/')[1]
    if os.path.exists(f'{s}/index.html'): edit(f,lambda h:h if 'rel="canonical"' in h else h.replace('<title>',f'<link rel="canonical" href="{SITE}/{s}/"><title>',1))
# games hub: static, visible A to Z list (the grid is drawn by JavaScript)
def hub(h):
    m=re.search(r'<noscript>\s*(<section.*?</section>)\s*</noscript>',h,re.S)
    if m: h=h.replace(m.group(0),'')
    if 'id="az"' not in h and m:
        ul=re.search(r'<ul.*?</ul>',m.group(1),re.S).group(0)
        ul=re.sub(r'href="\./([a-z0-9-]+-game)/"',lambda x:f'href="/{x.group(1)}/"',ul); ul=re.sub(r'href="\./([a-z0-9-]+)/"',r'href="/games/\1/"',ul)
        h=h.replace('<footer>',f'<section id="az" style="max-width:1100px;margin:32px auto;padding:0 16px"><h2>All games A to Z</h2><style>#az ul{{list-style:none;margin:0;padding:0;columns:2 160px;line-height:2.2}}#az a{{color:inherit}}</style>{ul}</section><footer>',1)
    return h
edit('games/index.html',hub)
# prebuilt klenzer-app pages: canonical must match the final URL
for k in ('privacy','support'):
    edit(f'klenzer-app/{k}/index.html',lambda h:h.replace(f'{SITE}/klenzer-app/{k}"',f'{SITE}/klenzer-app/{k}/"'))
# links into the calculators
CALC='<p class="calcs">Free tools: <a href="/life-path-calculator/">Life Path calculator</a> and <a href="/lo-shu-grid-calculator/">Lo Shu grid calculator</a>.</p>'
def after_tldr(h):
    return h if 'class="calcs"' in h else re.sub(r'(<div class="tldr">.*?</div>)',lambda m:m.group(1)+CALC,h,count=1,flags=re.S)
for f in ['articles/how-to-calculate-life-path-number','best/lo-shu-grid-apps-iphone','best/numerology-apps-iphone','reviews/ank-numerology-calculator','use-cases/mulank-bhagyank-calculator-app','use-cases/name-numerology-checker-iphone']:
    edit(f'{f}/index.html',after_tldr)
edit('ank-numerology/index.html',lambda h:h if 'class="calcs"' in h else h.replace('</main>',f'<section class="wrap">{CALC}</section></main>',1))
edit('index.html',lambda h:h if 'class="calcs"' in h else h.replace('</main>',f'<section class="wrap"><h2>Free tools</h2>{CALC}<p><a href="/games/">Play 35 free browser games</a> or read our <a href="/guides/">iPhone storage guides</a>.</p></section></main>',1))
# storage guide: answer the questions people actually search
ADD='''<h2 id="without-deleting">Clear storage without deleting anything important</h2><p>Three changes free space and keep your content:</p><ul><li><b>Offload unused apps.</b> The app goes, its documents and data stay, and the icon remains so you can reinstall it.</li><li><b>Optimize iPhone Storage.</b> With iCloud Photos on, full-size originals stay in iCloud and smaller copies stay on the phone. You need enough iCloud space.</li><li><b>Remove downloads.</b> Films, podcasts, playlists and offline maps can be downloaded again later.</li></ul><h2 id="documents-data">Shrink an app’s Documents &amp; Data</h2><p>iPhone has no button that clears every app’s cache. Tap the app in <b>iPhone Storage</b> and compare App Size with Documents &amp; Data. If the second number is large, look for a clear-cache or downloads setting inside the app. If there is none, deleting and reinstalling the app resets it. Check first that your content is saved to an account, because deleting an app also deletes data stored only on the phone.</p><h2 id="mail">Mail storage</h2><p>Mail keeps downloaded messages and attachments on the phone. Delete large emails, then empty the Trash or Bin folder. Removing the mail account from the phone and adding it again also clears its local copies. For iCloud, Gmail and most work accounts the messages stay on the server, but confirm that by signing in on the web first.</p><h2 id="where-to-start">Where to start</h2><table class="tbl"><tr><th>What is biggest in iPhone Storage</th><th>Do this first</th></tr><tr><td>Photos</td><td>Remove large videos and duplicates, then empty Recently Deleted</td></tr><tr><td>One app</td><td>Clear its downloads, or offload it</td></tr><tr><td>Messages</td><td>Review Large Attachments</td></tr><tr><td>System Data</td><td>Restart, update iOS and free space elsewhere</td></tr></table>'''
def guide(h):
    if 'id="without-deleting"' not in h: h=h.replace('<aside class="tool card">',ADD+'<aside class="tool card">',1)
    return h.replace('Updated 2026-11-20.',f'Updated {TODAY}.').replace('"dateModified":"2026-11-20"',f'"dateModified":"{TODAY}"')
edit('guides/how-to-clear-storage-on-iphone/index.html',guide)
# sitemap
x=open('sitemap.xml').read(); o=x
for u in ('/klenzer/','/riseful/','/momentum-mens-workout/'): x=re.sub(rf'<url><loc>{re.escape(SITE+u)}</loc>.*?</url>\s*','',x)
new=['/life-path-calculator/','/lo-shu-grid-calculator/']
for u in new:
    if f'{SITE}{u}<' not in x: x=x.replace('</urlset>',f'<url><loc>{SITE}{u}</loc><lastmod>{TODAY}</lastmod></url></urlset>')
if os.environ.get('STAMP'):  # STAMP=1 sets lastmod for pages changed in git
    import subprocess
    for f in subprocess.check_output(['git','status','--porcelain','-uall'],text=True).splitlines():
        f=f[3:].split(' -> ')[-1]
        if f.endswith('index.html') and '/play/' not in f:
            u=SITE+'/'+f[:-10]; x=re.sub(rf'(<loc>{re.escape(u)}</loc><lastmod>)[^<]*',lambda m:m.group(1)+TODAY,x)
if x!=o: open('sitemap.xml','w').write(x)
l=open('llms.txt').read()
if '/life-path-calculator/' not in l: open('llms.txt','a').write(f'\n## Free tools\n\n- [Life Path calculator]({SITE}/life-path-calculator/): Works out a Life Path number from a birth date and shows each step.\n- [Lo Shu grid calculator]({SITE}/lo-shu-grid-calculator/): Places the digits of a birth date on the 3x3 Lo Shu grid and lists missing and repeated numbers.\n')
print('changed',len(ch))
