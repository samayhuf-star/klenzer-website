// Pings IndexNow (Bing, Yandex and others) for URLs. The key file already lives at /3c6f8ad5e3d84bdda322617693b8d5e7.txt.
// Usage: node tools/indexnow.mjs https://klenzer.online/reviews/x/ https://klenzer.online/reviews/ ...
const KEY='3c6f8ad5e3d84bdda322617693b8d5e7',HOST='klenzer.online'
const urlList=process.argv.slice(2).filter(u=>u.startsWith(`https://${HOST}/`))
if(!urlList.length){console.error('no urls');process.exit(1)}
const r=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'content-type':'application/json; charset=utf-8'},body:JSON.stringify({host:HOST,key:KEY,keyLocation:`https://${HOST}/${KEY}.txt`,urlList})})
console.log('IndexNow',r.status,urlList.length,'urls')
