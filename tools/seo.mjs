// Builds SEO content pages from tools/seo/pages/*.json. Usage: node tools/seo.mjs .
// Types: review -> /reviews/, compare -> /compare/, best -> /best/, usecase -> /use-cases/, blog -> /articles/ (hub built by articles.mjs).
// Also adds each page to sitemap.xml and the managed block in llms.txt. Idempotent. Never touches non-SEO pages.
import {mkdirSync,writeFileSync,readFileSync,readdirSync,existsSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {CO,SUPPORT_EMAIL,APPS} from './apps.mjs'
const OUT=process.argv[2]||'.'
const SITE='https://klenzer.online'
const HERE=dirname(fileURLToPath(import.meta.url))
const DIRS={review:'reviews',compare:'compare',best:'best',usecase:'use-cases',blog:'articles'}
const HUBS={reviews:{h:'App reviews',desc:'Honest, fact-checked reviews of apps from Sunny Vashisht, with what each app does, what is free, what costs money, and who it suits.',lede:'Plain reviews of our own apps. Every fact comes from the App Store listing or the app itself, and we say what an app does not do.'},
 compare:{h:'App comparisons',desc:'Side-by-side comparisons of our apps with real alternatives, using public App Store listing facts and clear disclosure.',lede:'Side-by-side comparisons with real alternatives. We publish the facts from each App Store listing, name the date we checked them, and say where the other app is the better pick.'},
 best:{h:'Best apps lists',desc:'Roundups of the best apps for a job, using public App Store listing facts and clear disclosure.',lede:'Roundups for one job at a time, built from public App Store listings.'},
 'use-cases':{h:'Apps by use case',desc:'Which app fits which job: use-case pages for iPhone apps by Sunny Vashisht.',lede:'Pick the job you need done and see which app fits.'}}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const strip=h=>h.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&')
const w=(p,h)=>{const f=join(OUT,p);mkdirSync(dirname(f),{recursive:true});writeFileSync(f,h)}
const ld=o=>`<script type="application/ld+json">${JSON.stringify(o).replace(/</g,'\\u003c')}</script>`
const css=`<style>.viz{margin:24px 0}.viz.shot{text-align:center}.viz.shot img{border-radius:22px;box-shadow:0 10px 30px rgba(0,0,0,.15);max-width:270px;height:auto}.viz figcaption{font-size:13px;color:var(--muted);margin-top:8px}.src{font-size:14px}.src li{margin:4px 0}.disc{font-size:14px;color:var(--muted);border-left:3px solid currentColor;padding-left:12px}.cta-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}</style>`
const head=(title,desc,path,extra='')=>`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE}${path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="article"><meta property="og:url" content="${SITE}${path}"><meta property="og:site_name" content="Apps"><meta name="twitter:card" content="summary"><link rel="stylesheet" href="/s/apps.css">${css}${extra}</head><body><a class="skip" href="#main">Skip to content</a>`
const ORG={'@type':'Person','@id':SITE+'/#org','name':CO.name,'url':SITE+'/','email':SUPPORT_EMAIL}
const nav=`<header class="top"><div class="wrap bar"><a class="brand" href="/"><span class="dot"></span>Apps</a><nav><a href="/#apps">All apps</a><a href="/guides/">Guides</a><a href="/articles/">Articles</a><a href="/about/">About</a><a href="/legal/support/">Support</a></nav></div></header>`
const foot=`<footer><div class="wrap"><div class="fgrid"><div><a class="brand" href="/"><span class="dot"></span>Apps</a><p class="muted">Simple, honest apps for iPhone and Android.</p></div><div><b>Publisher</b><p class="muted">${CO.name}<br><a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a></p></div><div><b>Help</b><p><a href="/guides/">Guides</a><br><a href="/reviews/">App reviews</a><br><a href="/compare/">Comparisons</a><br><a href="/articles/">Articles</a><br><a href="/about/">About</a><br><a href="/legal/support/">Support</a><br><a href="/legal/privacy/">Privacy Policy</a><br><a href="/legal/terms/">Terms of Use</a></p></div></div><p class="copy muted">© ${new Date().getFullYear()} ${CO.name} All rights reserved. Apple, iPhone and App Store are trademarks of Apple Inc. Other app names belong to their owners. These pages are independent and not endorsed by Apple.</p></div></footer></body></html>`
const crumb=items=>({'@type':'BreadcrumbList','itemListElement':items.map(([n,u],i)=>({'@type':'ListItem','position':i+1,'name':n,'item':SITE+u}))})
const SL=join(HERE,'seo/store-links.json')
const LINKS=existsSync(SL)?JSON.parse(readFileSync(SL,'utf8')):{}
const appBy=Object.fromEntries(APPS.map(a=>[a.slug,{...a,store:{...(a.store||{}),...Object.fromEntries(Object.entries(LINKS[a.slug]||{}).filter(([k])=>k==='ios'||k==='play'))}}]))
const appId=a=>{const m=a.store&&a.store.ios&&a.store.ios.match(/id(\d+)/);return m&&m[1]}
// Store link with the required tracking params. Only apps with a store link get a button.
export const storeUrl=(app,campaign,platform='ios')=>{const a=appBy[app];if(!a||!a.store)return null;let u=platform==='ios'?(appId(a)?`https://apps.apple.com/us/app/id${appId(a)}`:null):a.store.play;if(!u)return null;return u+(u.includes('?')?'&':'?')+`utm_source=klenzer.online&utm_medium=organic&utm_campaign=${encodeURIComponent(campaign)}`}
// Load pages
const dir=join(HERE,'seo/pages')
const PAGES=existsSync(dir)?readdirSync(dir).filter(f=>f.endsWith('.json')).sort().map(f=>({...JSON.parse(readFileSync(join(dir,f),'utf8')),_file:f})):[]
const key=p=>`${p.type}/${p.slug}`
const byKey=Object.fromEntries(PAGES.map(p=>[key(p),p]))
const urlOf=p=>`/${DIRS[p.type]}/${p.slug}/`
const seen=new Set()
for(const p of PAGES){
 if(!DIRS[p.type]) throw new Error(`${p._file}: bad type`)
 if(seen.has(key(p))) throw new Error('duplicate '+key(p)); seen.add(key(p))
 for(const f of ['slug','app','title','h1','desc','date','tldr','sections','faq','campaign']) if(!p[f]) throw new Error(`${p._file}: missing ${f}`)
 if(!/^\d{4}-\d\d-\d\d$/.test(p.date)) throw new Error(`${p._file}: bad date`)
 for(const r of p.related||[]) if(!byKey[r]&&!r.startsWith('/')) throw new Error(`${p._file}: unknown related ${r}`)
 if(p.title.length>70) console.warn(`WARN ${p._file}: title ${p.title.length} chars`)
 if(p.desc.length>165) console.warn(`WARN ${p._file}: description ${p.desc.length} chars`)
}
const words=h=>strip(h).split(/\s+/).filter(Boolean).length
const relLink=r=>r.startsWith('/')?[r,r]:[urlOf(byKey[r]),byKey[r].h1]
const buttons=(p)=>{const apps=[p.app,...(p.apps||[])].filter((v,i,a)=>a.indexOf(v)===i);return apps.map((s,i)=>{const a=appBy[s];if(!a)return '';const u=storeUrl(s,p.campaign);const play=storeUrl(s,p.campaign,'play');return `${u?`<a class="btn ${i===0?'pri':''}" href="${esc(u)}" rel="noopener">Get ${esc(a.name)} on the App Store</a>`:''}${play?`<a class="btn" href="${esc(play)}" rel="noopener">Get ${esc(a.name)} on Google Play</a>`:''}<a class="btn" href="/${a.slug}/">${esc(a.name)} details</a>`}).join('')}
for(const p of PAGES){
 const path=urlOf(p), dm=p.updated||p.date
 const apps=[p.app,...(p.apps||[])].filter((v,i,a)=>a.indexOf(v)===i).map(s=>appBy[s]).filter(Boolean)
 const sw=apps.map(a=>({'@type':'SoftwareApplication','name':a.name,'applicationCategory':'MobileApplication','operatingSystem':a.plat.includes('iPhone')?'iOS':'Android','url':SITE+'/'+a.slug+'/','offers':{'@type':'Offer','price':'0','priceCurrency':'USD'},'author':{'@id':SITE+'/#org'}}))
 const article={'@type':'Article','headline':p.h1,'description':p.desc,'url':SITE+path,'mainEntityOfPage':SITE+path,'datePublished':p.date,'dateModified':dm,'author':{'@id':SITE+'/#org'},'publisher':{'@id':SITE+'/#org'}}
 const faq={'@type':'FAQPage','mainEntity':p.faq.map(([q,x])=>({'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':strip(x)}}))}
 const hubName=p.type==='blog'?['Articles','/articles/']:[HUBS[DIRS[p.type]].h,`/${DIRS[p.type]}/`]
 const data=ld({'@context':'https://schema.org','@graph':[ORG,article,crumb([['Apps','/'],hubName,[p.h1,path]]),faq,...sw]})
 const body=p.sections.map(s=>`<h2>${s.h}</h2>${s.html}`).join('')
 const src=(p.sources&&p.sources.length)?`<h2>Sources and how we checked</h2><ul class="src">${p.sources.map(([l,u])=>`<li><a href="${esc(u)}" rel="noopener">${esc(l)}</a></li>`).join('')}</ul>`:''
 const rel=(p.related||[]).map(relLink).map(([u,t])=>`<li><a href="${u}">${esc(t)}</a></li>`).join('')
 const disc=`<p class="disc">Disclosure: ${apps.map(a=>esc(a.name)).join(' and ')} ${apps.length>1?'are':'is'} published by ${CO.name}, who also runs this site. Facts about other apps come from their public App Store listings on the date shown.</p>`
 w(`${DIRS[p.type]}/${p.slug}/index.html`,head(p.title,p.desc,path,data)+nav+`<main id="main" class="wrap prose guide"><div class="crumbs" role="navigation" aria-label="Breadcrumb"><a href="/">Apps</a> › <a href="${hubName[1]}">${esc(hubName[0])}</a> › <span>${esc(p.h1)}</span></div><h1>${esc(p.h1)}</h1><p class="muted upd">Published ${p.date}${p.updated?`, updated ${p.updated}`:''}. By ${CO.name}.</p>${disc}<div class="tldr"><p><strong>Short answer:</strong> ${p.tldr}</p></div>${body}<aside class="tool card"><div class="cb"><h2>${p.cta?p.cta.h:'Try it on your iPhone'}</h2><p>${p.cta?p.cta.p:'Free to download. Prices are shown in the App Store before you buy.'}</p><div class="cta-row">${buttons(p)}</div></div></aside><h2>Common questions</h2>${p.faq.map(([q,x])=>`<details><summary>${q}</summary><p>${x}</p></details>`).join('')}${src}${rel?`<h2>Keep reading</h2><ul>${rel}</ul>`:''}</main>`+foot)
 p._words=words(body)
}
// Hubs (reviews, compare, best, use-cases). Blog posts are listed by articles.mjs.
const hubPages=[]
for(const [d,hub] of Object.entries(HUBS)){
 const list=PAGES.filter(p=>DIRS[p.type]===d).sort((a,b)=>b.date.localeCompare(a.date))
 if(!list.length) continue
 hubPages.push(`/${d}/`)
 const cards=list.map(p=>`<a class="card" href="${urlOf(p)}"><div class="cb"><p class="eyebrow">${esc(appBy[p.app]?appBy[p.app].name:'')}</p><h3>${esc(p.h1)}</h3><p>${esc(p.desc)}</p></div></a>`).join('')
 w(`${d}/index.html`,head(`${hub.h} | Apps by ${CO.name}`,hub.desc,`/${d}/`,ld({'@context':'https://schema.org','@graph':[ORG,{'@type':'CollectionPage','url':SITE+`/${d}/`,'name':hub.h,'publisher':{'@id':SITE+'/#org'}},crumb([['Apps','/'],[hub.h,`/${d}/`]])]}))+nav+`<main id="main" class="wrap prose guide"><div class="crumbs" role="navigation" aria-label="Breadcrumb"><a href="/">Apps</a> › <span>${esc(hub.h)}</span></div><h1>${esc(hub.h)}</h1><p class="lede">${hub.lede}</p><div class="grid">${cards}</div></main>`+foot)
}
// Sitemap
const sm=join(OUT,'sitemap.xml')
if(existsSync(sm)){let x=readFileSync(sm,'utf8')
 const items=[...hubPages.map(u=>[u,PAGES.filter(p=>`/${DIRS[p.type]}/`===u).map(p=>p.updated||p.date).sort().pop()]),...PAGES.map(p=>[urlOf(p),p.updated||p.date])]
 for(const [u,d] of items){const loc=`<loc>${SITE}${u}</loc>`;const re=new RegExp(`<url><loc>${(SITE+u).replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&')}</loc><lastmod>[^<]*</lastmod></url>`)
  const entry=`<url>${loc}<lastmod>${d}</lastmod></url>`
  if(re.test(x))x=x.replace(re,entry);else x=x.replace('</urlset>',entry+'</urlset>')}
 writeFileSync(sm,x)}
// llms.txt managed block
const lt=join(OUT,'llms.txt')
if(existsSync(lt)&&PAGES.length){let x=readFileSync(lt,'utf8')
 const block=`<!-- seo:start -->\n## Reviews, comparisons and articles\n\n`+PAGES.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(p=>`- [${p.h1}](${SITE}${urlOf(p)}): ${p.desc}`).join('\n')+`\n<!-- seo:end -->`
 if(x.includes('<!-- seo:start -->'))x=x.replace(/<!-- seo:start -->[\s\S]*<!-- seo:end -->/,block);else x=x.replace(/\s*$/,'\n\n'+block+'\n')
 writeFileSync(lt,x)}
console.log('seo pages',PAGES.length);for(const p of PAGES)console.log(' ',urlOf(p),p._words+' words')
