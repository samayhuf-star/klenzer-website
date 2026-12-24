// Link-in-bio page: klenzer.online/links/ (one tap to each live App Store app).
// Data: tools/links-data.json (live apps only), icons: links/img/<id>.jpg. Run: node tools/links.mjs .
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
const OUT=process.argv[2]||'.'
const apps=JSON.parse(readFileSync(new URL('./links-data.json',import.meta.url)))
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')
// No country in the address, so each visitor lands in their own App Store.
const row=a=>`<li id="${a.id}"><a href="https://apps.apple.com/app/id${a.store}"><img src="/links/img/${a.id}.jpg" alt="" width="60" height="60"><span class="t"><b>${esc(a.name)}</b><small>${esc(a.tag)}</small></span><span class="get">Get</span></a></li>`
const html=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Get our apps</title><meta name="description" content="Tap an app to open it in the App Store."><link rel="canonical" href="https://klenzer.online/links/"><meta name="theme-color" content="#0f2a22"><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:#0f2a22;color:#f3f7f4;font:16px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:480px;margin:0 auto;padding:32px 16px 40px}h1{font-size:28px;line-height:1.15;margin:0 0 4px}p{margin:0 0 20px;color:#b5cabf}
ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}li a{display:flex;align-items:center;gap:14px;padding:12px;border-radius:18px;background:#fff;color:#12241d;text-decoration:none}
li a:active{background:#e3efe8}a:focus-visible{outline:3px solid #63c79f;outline-offset:2px}img{border-radius:14px;flex:none}.t{flex:1;min-width:0}b{display:block;font-size:17px}small{display:block;font-size:14px;color:#4b6156}
.get{flex:none;background:#12694a;color:#fff;font-weight:700;padding:9px 18px;border-radius:99px}li:target a{box-shadow:0 0 0 4px #63c79f}
footer{margin-top:26px;font-size:14px;color:#b5cabf}footer a{color:inherit;display:inline-block;padding:8px 10px 8px 0}</style></head><body><main><h1>Get our apps</h1><p>Tap one to open it in the App Store.</p><ul>${apps.map(row).join('')}</ul><footer><a href="/">All apps</a> <a href="/legal/privacy/">Privacy</a> <a href="/legal/support/">Support</a><br>Googlinks LLC</footer></main></body></html>
`
mkdirSync(join(OUT,'links'),{recursive:true});writeFileSync(join(OUT,'links/index.html'),html)
