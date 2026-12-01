// Inline SVG visuals for /articles/. All numbers are passed in from articles-data.mjs (sourced there).
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
const C={ink:'#252e29',muted:'#5d665f',accent:'#47634f',sage:'#e9eee6',line:'#dce1d8',gold:'#e7c98a',night:'#14213d',star:'#f4d35e'}
const wrapText=(t,n)=>{const w=String(t).split(' ');const out=[];let cur='';for(const x of w){if((cur+' '+x).trim().length>n){out.push(cur.trim());cur=x}else cur+=' '+x}if(cur.trim())out.push(cur.trim());return out}
export const fig=(svg,cap,tag='Infographic')=>`<figure class="viz">${svg}<figcaption><span class="tag">${tag}</span> ${cap}</figcaption></figure>`
// Vertical flowchart. steps: [{t:'title',d:'detail'}], optional decision as {t,d,q:true}
export function flow(title,steps,{w=640}={}){
 const bh=78,gap=34,top=56;const h=top+steps.length*(bh+gap)+10
 let s=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,sans-serif"><rect width="${w}" height="${h}" rx="20" fill="${C.sage}"/><text x="${w/2}" y="34" text-anchor="middle" font-size="18" font-weight="700" fill="${C.ink}">${esc(title)}</text>`
 steps.forEach((st,i)=>{const y=top+i*(bh+gap),x=60,bw=w-120
  if(i>0) s+=`<line x1="${w/2}" y1="${y-gap+2}" x2="${w/2}" y2="${y-6}" stroke="${C.accent}" stroke-width="3"/><path d="M${w/2-7} ${y-12} L${w/2} ${y-3} L${w/2+7} ${y-12}" fill="${C.accent}"/>`
  const fill=st.q?'#fff7e3':'#fff',stroke=st.q?'#c9a24a':C.accent
  s+=`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="${st.q?40:14}" fill="${fill}" stroke="${stroke}" stroke-width="2"/><circle cx="${x+30}" cy="${y+bh/2}" r="16" fill="${stroke}"/><text x="${x+30}" y="${y+bh/2+5}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${i+1}</text><text x="${x+60}" y="${y+30}" font-size="16" font-weight="700" fill="${C.ink}">${esc(st.t)}</text>`
  wrapText(st.d,62).slice(0,2).forEach((ln,j)=>{s+=`<text x="${x+60}" y="${y+52+j*18}" font-size="13" fill="${C.muted}">${esc(ln)}</text>`})
 })
 return s+'</svg>'
}
// Horizontal range bars. rows: [{label,lo,hi,note}], max value
export function ranges(title,rows,{max,unit='',w=640}={}){
 const rh=54,top=60,lw=190;const h=top+rows.length*rh+40;const sx=v=>lw+(w-lw-40)*v/max
 let s=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,sans-serif"><rect width="${w}" height="${h}" rx="20" fill="#fff" stroke="${C.line}"/><text x="24" y="36" font-size="18" font-weight="700" fill="${C.ink}">${esc(title)}</text>`
 for(let v=0;v<=max;v+=max/4){s+=`<line x1="${sx(v)}" y1="${top-8}" x2="${sx(v)}" y2="${h-34}" stroke="${C.line}"/><text x="${sx(v)}" y="${h-14}" text-anchor="middle" font-size="12" fill="${C.muted}">${v}${unit}</text>`}
 rows.forEach((r,i)=>{const y=top+i*rh;const x1=sx(r.lo),x2=sx(r.hi)
  s+=`<text x="24" y="${y+20}" font-size="14" font-weight="600" fill="${C.ink}">${esc(r.label)}</text>${r.note?`<text x="24" y="${y+38}" font-size="12" fill="${C.muted}">${esc(r.note)}</text>`:''}<rect x="${x1}" y="${y+6}" width="${Math.max(10,x2-x1)}" height="22" rx="11" fill="${C.accent}"/><text x="${Math.max(x2,x1+10)+8}" y="${y+22}" font-size="13" font-weight="700" fill="${C.ink}">${r.lo===r.hi?r.hi:`${r.lo}–${r.hi}`}${unit}${r.plus?'+':''}</text>`})
 return s+'</svg>'
}
// Vertical timeline. events: [{date,t,d}]
export function timeline(title,events,{w=640,dark=true}={}){
 const eh=66,top=64;const h=top+events.length*eh+20
 const bg=dark?C.night:'#fff',fg=dark?'#fff':C.ink,mu=dark?'#b9c2d8':C.muted
 let s=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,sans-serif"><rect width="${w}" height="${h}" rx="20" fill="${bg}"/>`
 for(let i=0;i<40;i++){const x=(i*137)%w,y=(i*83)%h;s+=`<circle cx="${x}" cy="${y}" r="${i%3?0.8:1.4}" fill="#fff" opacity="0.5"/>`}
 s+=`<text x="28" y="38" font-size="18" font-weight="700" fill="${fg}">${esc(title)}</text><line x1="130" y1="${top}" x2="130" y2="${h-20}" stroke="${C.star}" stroke-width="2" opacity="0.6"/>`
 events.forEach((e,i)=>{const y=top+i*eh+10
  s+=`<text x="110" y="${y+12}" text-anchor="end" font-size="14" font-weight="700" fill="${C.star}">${esc(e.date)}</text><circle cx="130" cy="${y+7}" r="${e.big?9:6}" fill="${C.star}"/><text x="152" y="${y+12}" font-size="15" font-weight="700" fill="${fg}">${esc(e.t)}</text><text x="152" y="${y+32}" font-size="12.5" fill="${mu}">${esc(e.d)}</text>`})
 return s+'</svg>'
}
// Lo Shu grid with counts. counts: {1:2,4:1,...}
export function loshu(title,counts,{w=420}={}){
 const L=[[4,9,2],[3,5,7],[8,1,6]],cs=110,ox=(w-cs*3)/2,oy=60;const h=oy+cs*3+60
 let s=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,sans-serif"><rect width="${w}" height="${h}" rx="20" fill="#1d1b33"/><text x="${w/2}" y="36" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">${esc(title)}</text>`
 L.forEach((row,r)=>row.forEach((n,c)=>{const x=ox+c*cs,y=oy+r*cs,k=counts[n]||0
  s+=`<rect x="${x+4}" y="${y+4}" width="${cs-8}" height="${cs-8}" rx="14" fill="${k?'#e7c98a':'#2c2a4a'}" stroke="${k?'#f4d35e':'#4a4770'}" stroke-width="2"/><text x="${x+cs/2}" y="${y+cs/2+4}" text-anchor="middle" font-size="${k?30:22}" font-weight="700" fill="${k?'#1d1b33':'#6f6b99'}">${k?String(n).repeat(k):n}</text>${k?'':`<text x="${x+cs/2}" y="${y+cs/2+28}" text-anchor="middle" font-size="11" fill="#8f8bbd">missing</text>`}`}))
 s+=`<text x="${w/2}" y="${h-22}" text-anchor="middle" font-size="12" fill="#b9b6e0">Gold = digit present in the birth date · Dark = missing</text>`
 return s+'</svg>'
}
