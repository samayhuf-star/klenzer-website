// Builds /articles/ pages from tools/articles-data.mjs. Usage: node tools/articles.mjs .
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {CO,SUPPORT_EMAIL} from './apps.mjs'
import {ARTICLES,UPDATED} from './articles-data.mjs'
const OUT=process.argv[2]||'.'
const SITE='https://klenzer.online'
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const strip=h=>h.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&')
const w=(p,h)=>{const f=join(OUT,p);mkdirSync(join(f,'..'),{recursive:true});writeFileSync(f,h)}
const ld=o=>`<script type="application/ld+json">${JSON.stringify(o).replace(/</g,'\\u003c')}</script>`
const css=`<style>.viz{margin:24px 0}.viz svg{width:100%;height:auto;display:block}.viz figcaption{font-size:13px;color:var(--muted);margin-top:8px}.viz.shot{text-align:center}.viz.shot img{border-radius:22px;box-shadow:0 10px 30px rgba(0,0,0,.15);max-width:270px;height:auto}.src{font-size:14px}.src li{margin:4px 0}</style>`
const head=(title,desc,path,extra='')=>`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE}${path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="article"><meta property="og:url" content="${SITE}${path}"><meta property="og:site_name" content="Apps"><meta name="twitter:card" content="summary"><link rel="stylesheet" href="/s/apps.css">${css}${extra}</head><body><a class="skip" href="#main">Skip to content</a>`
const ORG={'@type':'Organization','@id':SITE+'/#org','name':CO.name,'url':SITE+'/','email':SUPPORT_EMAIL}
const nav=`<header class="top"><div class="wrap bar"><a class="brand" href="/"><span class="dot"></span>Apps</a><nav><a href="/#apps">All apps</a><a href="/guides/">Guides</a><a href="/articles/">Articles</a><a href="/legal/support/">Support</a></nav></div></header>`
const foot=`<footer><div class="wrap"><div class="fgrid"><div><a class="brand" href="/"><span class="dot"></span>Apps</a><p class="muted">Simple, honest apps for iPhone and Android.</p><p class="muted addr">${CO.name}<br>444 Alaska Avenue, Suite #CRY683<br>Torrance, CA 90503, USA<br><a href="tel:+13029469391">+1 302 946 9391</a></p></div><div><b>Help</b><p><a href="/guides/">Guides</a><br><a href="/reviews/">App reviews</a><br><a href="/compare/">Comparisons</a><br><a href="/articles/">Articles</a><br><a href="/legal/support/">Support</a><br><a href="/legal/privacy/">Privacy Policy</a><br><a href="/legal/terms/">Terms of Use</a></p></div></div><p class="copy muted">© ${new Date().getFullYear()} ${CO.name} All rights reserved. Apple, iPhone and App Store are trademarks of Apple Inc. These articles are independent and not endorsed by Apple.</p></div></footer></body></html>`
const by=Object.fromEntries(ARTICLES.map(a=>[a.slug,a]))
const crumb=items=>({'@type':'BreadcrumbList','itemListElement':items.map(([n,u],i)=>({'@type':'ListItem','position':i+1,'name':n,'item':SITE+u}))})
for(const a of ARTICLES){
 for(const r of a.related) if(!by[r]) throw new Error(`${a.slug}: unknown related ${r}`)
 const path=`/articles/${a.slug}/`
 const article={'@type':'Article','headline':a.h1,'description':a.desc,'url':SITE+path,'mainEntityOfPage':SITE+path,'datePublished':UPDATED,'dateModified':UPDATED,'author':{'@id':SITE+'/#org'},'publisher':{'@id':SITE+'/#org'}}
 const faq={'@type':'FAQPage','mainEntity':a.faq.map(([q,x])=>({'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':strip(x)}}))}
 const data=ld({'@context':'https://schema.org','@graph':[ORG,article,crumb([['Apps','/'],['Articles','/articles/'],[a.h1,path]]),faq]})
 const body=a.sections.map(s=>`<h2>${s.h}</h2>${s.html}`).join('')
 const rel=a.related.map(r=>`<li><a href="/articles/${r}/">${esc(by[r].h1)}</a></li>`).join('')
 const src=a.sources.length?`<h2>Sources</h2><ul class="src">${a.sources.map(([n,u])=>`<li><a href="${u}" rel="nofollow noopener">${esc(n)}</a></li>`).join('')}</ul>`:''
 w(`articles/${a.slug}/index.html`,head(a.title,a.desc,path,data)+nav+`<main id="main" class="wrap prose guide"><div class="crumbs" role="navigation" aria-label="Breadcrumb"><a href="/">Apps</a> › <a href="/articles/">Articles</a> › <span>${esc(a.h1)}</span></div><h1>${esc(a.h1)}</h1><p class="muted upd">Updated ${UPDATED}.</p><div class="tldr"><p><strong>Short answer:</strong> ${a.tldr}</p></div>${body}<aside class="tool card"><div class="cb"><h2>${a.cta.h}</h2><p>${a.cta.p}</p></div></aside><h2>Common questions</h2>${a.faq.map(([q,x])=>`<details><summary>${q}</summary><p>${x}</p></details>`).join('')}${src}<h2>More articles</h2><ul>${rel}</ul></main>`+foot)
}
import {readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
// Blog posts written as JSON by the daily SEO run (tools/seo.mjs builds the pages; this lists them in the hub).
const SEO_DIR=join(fileURLToPath(new URL('.',import.meta.url)),'seo/pages')
const BLOGS=existsSync(SEO_DIR)?readdirSync(SEO_DIR).filter(f=>f.startsWith('blog-')&&f.endsWith('.json')).map(f=>JSON.parse(readFileSync(join(SEO_DIR,f),'utf8'))).sort((a,b)=>b.date.localeCompare(a.date)):[]
const appName=s=>({'klenzer-app':'Klenzer'}[s]||s)
const cards=[...BLOGS.map(b=>({slug:b.slug,appName:b.appName||appName(b.app),h1:b.h1,desc:b.desc})),...ARTICLES].map(a=>`<a class="card" href="/articles/${a.slug}/"><div class="cb"><p class="eyebrow">${esc(a.appName)}</p><h3>${esc(a.h1)}</h3><p>${esc(a.desc)}</p></div></a>`).join('')
w('articles/index.html',head('Articles | Apps','Articles on stargazing, numerology, sleep and more from the makers of Stargaze, Ank Numerology and Alarm Klock.','/articles/',ld({'@context':'https://schema.org','@graph':[ORG,{'@type':'CollectionPage','url':SITE+'/articles/','name':'Articles','publisher':{'@id':SITE+'/#org'}},crumb([['Apps','/'],['Articles','/articles/']])]}))+nav+`<main id="main" class="wrap prose guide"><div class="crumbs" role="navigation" aria-label="Breadcrumb"><a href="/">Apps</a> › <span>Articles</span></div><h1>Articles</h1><p class="lede">Plain, practical reads on the things our apps help with: the night sky, numbers and getting up on time.</p><p>Looking for app reviews or side-by-side comparisons? See <a href="/reviews/">App reviews</a> and <a href="/compare/">Comparisons</a>.</p><div class="grid">${cards}</div></main>`+foot)
// add article URLs to sitemap.xml without regenerating the rest
const sm=join(OUT,'sitemap.xml')
if(existsSync(sm)){let x=readFileSync(sm,'utf8');const add=['/articles/',...ARTICLES.map(a=>`/articles/${a.slug}/`)].filter(p=>!x.includes(`${SITE}${p}<`)).map(p=>`<url><loc>${SITE}${p}</loc><lastmod>${UPDATED}</lastmod></url>`).join('');if(add){x=x.replace('</urlset>',add+'</urlset>');writeFileSync(sm,x)}}
console.log('articles',ARTICLES.length+1)
