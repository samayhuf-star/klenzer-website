// Idempotent: adds "App reviews" and "Comparisons" links to the Help column of every generated page footer.
// Run after gen.mjs / guides.mjs / articles.mjs (they rebuild footers without these links). Usage: node tools/footer-links.mjs .
import {readdirSync,readFileSync,writeFileSync,statSync} from 'node:fs'
import {join} from 'node:path'
const root=process.argv[2]||'.'
const A='<a href="/guides/">Guides</a><br><a href="/about/">About</a>',B='<a href="/guides/">Guides</a><br><a href="/reviews/">App reviews</a><br><a href="/compare/">Comparisons</a><br><a href="/about/">About</a>'
const A2='<a href="/guides/">Guides</a><br><a href="/articles/">Articles</a><br><a href="/about/">About</a>',B2='<a href="/guides/">Guides</a><br><a href="/reviews/">App reviews</a><br><a href="/compare/">Comparisons</a><br><a href="/articles/">Articles</a><br><a href="/about/">About</a>'
let n=0
const walk=d=>{for(const f of readdirSync(d)){if(f==='.git'||f==='node_modules')continue;const p=join(d,f);if(statSync(p).isDirectory())walk(p);else if(f==='index.html'){let x=readFileSync(p,'utf8');if(x.includes('href="/reviews/">App reviews'))continue;let y=x.replace(A2,B2);if(y===x)y=x.replace(A,B);if(y!==x){writeFileSync(p,y);n++}}}}
walk(root);console.log('footer links added to',n,'pages')
