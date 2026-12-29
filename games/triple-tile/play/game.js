(function(){
'use strict';
const $=id=>document.getElementById(id);
const cv=$('c'),ctx=cv.getContext('2d');
const MAXL=60,NF=15;
let tiles=[],tray=[],dock=[],hist=[],parts=[],pops=[],level=Math.max(1,+(localStorage.getItem('tt_level')||1)),bestL=+(localStorage.getItem('tt_best')||level),score=0;
let state='menu',paused=false,muted=localStorage.getItem('tt_mute')==='1',slots=7,combo=0,comboT=0,introT=0,loseT=0,dockUsed=0;
let CW=0,CH=0,dpr=1,U=10,UY=12,BX=0,BY=0,TS=48,TRY=0,TX0=0,DY=0,shakeG=0,usedShuffle=0;
const rnd=(a,b)=>a+Math.random()*(b-a);
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* audio */
let AC=null;const ac=()=>{if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}return AC};
function tone(f,d,type,v,slide,delay){if(muted||paused)return;const a=ac();if(!a)return;const t=a.currentTime+(delay||0);const o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v||.15,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02)}
const PENT=[0,2,4,7,9,12,14,16,19,21];
const sfx={pick:()=>tone(620+Math.random()*60,.09,'triangle',.14,1.3),block:()=>tone(130,.15,'sine',.18,.6),
 clear:c=>{const b=392*Math.pow(2,PENT[Math.min(c-1,9)]/12);[0,4,7].forEach((s,i)=>tone(b*Math.pow(2,s/12),.45,'sine',.14,1,i*.07))},
 win:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.4,'sine',.16,1,i*.11)),lose:()=>[330,277,220].forEach((f,i)=>tone(f,.4,'triangle',.14,.9,i*.18)),
 shuf:()=>{for(let i=0;i<6;i++)tone(300+i*80,.08,'triangle',.08,1.2,i*.04)},rw:()=>[500,660,880,1100].forEach((f,i)=>tone(f,.15,'triangle',.14,1,i*.07)),undo:()=>tone(500,.2,'triangle',.14,.5)};
/* icons */
const COLS=['#e8629a','#2f9e5b','#222','#5aa83a','#f06a9b','#f2a51b','#7b6bd8','#2a86d6','#4a8a6a','#f26d2d','#7c7f86','#2a8c4a','#2aa8e8','#9b4fc8','#d63a3a'];
const IC=[
 c=>{c.fillStyle='#ff8fc0';for(let i=0;i<5;i++){c.save();c.rotate((i-2)*.5);c.beginPath();c.ellipse(0,-20,10,24,0,0,7);c.fill();c.strokeStyle='#c43a78';c.lineWidth=2;c.stroke();c.restore()}c.fillStyle='#ffd34d';c.beginPath();c.arc(0,10,6,0,7);c.fill()},
 c=>{c.lineCap='round';[-18,0,18].forEach((x,i)=>{c.strokeStyle='#2f9e5b';c.lineWidth=9;c.beginPath();c.moveTo(x,38);c.lineTo(x,-38+i*6);c.stroke();c.strokeStyle='#176b38';c.lineWidth=3;for(let y=-26+i*6;y<36;y+=20){c.beginPath();c.moveTo(x-6,y);c.lineTo(x+6,y);c.stroke()}});c.fillStyle='#6fcf6a';c.beginPath();c.ellipse(22,-18,14,5,-.6,0,7);c.fill()},
 c=>{c.fillStyle='#fff';c.beginPath();c.arc(0,0,38,0,7);c.fill();c.fillStyle='#222';c.beginPath();c.arc(0,0,38,-Math.PI/2,Math.PI/2);c.arc(0,19,19,Math.PI/2,-Math.PI/2,true);c.arc(0,-19,19,Math.PI/2,-Math.PI/2);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(0,-19,6,0,7);c.fill();c.fillStyle='#222';c.beginPath();c.arc(0,19,6,0,7);c.fill();c.strokeStyle='#222';c.lineWidth=3;c.beginPath();c.arc(0,0,38,0,7);c.stroke()},
 c=>{c.fillStyle='#6cc24a';c.beginPath();c.moveTo(-34,30);c.bezierCurveTo(-40,-20,0,-44,36,-36);c.bezierCurveTo(40,0,10,36,-34,30);c.fill();c.strokeStyle='#2e7d1e';c.lineWidth=3;c.stroke();c.beginPath();c.moveTo(-34,30);c.quadraticCurveTo(0,-4,28,-28);c.stroke()},
 c=>{for(let i=0;i<5;i++){c.save();c.rotate(i*1.2566);c.fillStyle='#ff9ec4';c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-22,-14,-18,-40,-4,-38);c.lineTo(0,-30);c.lineTo(4,-38);c.bezierCurveTo(18,-40,22,-14,0,0);c.fill();c.strokeStyle='#d8508a';c.lineWidth=2;c.stroke();c.restore()}c.fillStyle='#ffd34d';c.beginPath();c.arc(0,0,6,0,7);c.fill()},
 c=>{c.strokeStyle='#f2a51b';c.lineWidth=5;c.lineCap='round';for(let i=0;i<8;i++){c.save();c.rotate(i*.7854);c.beginPath();c.moveTo(0,-26);c.lineTo(0,-38);c.stroke();c.restore()}const g=c.createRadialGradient(-6,-6,2,0,0,24);g.addColorStop(0,'#ffe27a');g.addColorStop(1,'#f28a1b');c.fillStyle=g;c.beginPath();c.arc(0,0,22,0,7);c.fill()},
 c=>{c.fillStyle='#8f7cf0';c.beginPath();c.arc(0,0,34,0,7);c.fill();c.fillStyle='#ede7ff';c.beginPath();c.arc(0,0,34,Math.PI*.5,Math.PI*1.5,true);c.arc(14,0,26,Math.PI*1.45,Math.PI*.55);c.fill();c.fillStyle='#ffd34d';c.beginPath();c.arc(22,-16,4,0,7);c.fill()},
 c=>{c.lineCap='round';c.lineWidth=7;['#2a86d6','#4aa8f0','#8cd0ff'].forEach((col,i)=>{c.strokeStyle=col;c.beginPath();const y=-22+i*22;c.moveTo(-36,y);c.bezierCurveTo(-20,y-16,-8,y+16,0,y);c.bezierCurveTo(8,y-16,20,y+16,36,y);c.stroke()})},
 c=>{c.fillStyle='#5f8f7a';c.beginPath();c.moveTo(-40,32);c.lineTo(-10,-22);c.lineTo(18,32);c.fill();c.fillStyle='#3f7a64';c.beginPath();c.moveTo(-4,32);c.lineTo(22,-8);c.lineTo(42,32);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(-10,-22);c.lineTo(-18,-8);c.lineTo(-10,-12);c.lineTo(-3,-6);c.fill();c.fillStyle='#ff9a5a';c.beginPath();c.arc(24,-26,8,0,7);c.fill()},
 c=>{c.fillStyle='#ff7a2d';c.beginPath();c.ellipse(-4,0,28,16,0,0,7);c.fill();c.beginPath();c.moveTo(22,0);c.lineTo(40,-16);c.lineTo(40,16);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-18,-4,4,0,7);c.fill();c.fillStyle='#222';c.beginPath();c.arc(-19,-4,2,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(0,-6,9,6,.3,0,7);c.fill();c.fillStyle='#e03a1a';c.beginPath();c.ellipse(8,4,7,5,-.3,0,7);c.fill()},
 c=>{[[0,22,36,14,'#9a9ea6'],[0,2,28,12,'#868a92'],[0,-16,20,10,'#70747c']].forEach(a=>{c.fillStyle=a[4];c.beginPath();c.ellipse(a[0],a[1],a[2],a[3],0,0,7);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(a[0]-a[2]*.3,a[1]-a[3]*.3,a[2]*.35,a[3]*.3,0,0,7);c.fill()})},
 c=>{c.fillStyle='#6b4a2a';c.fillRect(-5,26,10,12);['#2a8c4a','#2f9e5b','#3fb36b'].forEach((col,i)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,-38+i*18);c.lineTo(-30+i*3,-6+i*18);c.lineTo(30-i*3,-6+i*18);c.fill()})},
 c=>{const g=c.createLinearGradient(-20,-20,20,30);g.addColorStop(0,'#8be0ff');g.addColorStop(1,'#1a7fd0');c.fillStyle=g;c.beginPath();c.moveTo(0,-38);c.bezierCurveTo(30,-4,34,10,28,20);c.bezierCurveTo(20,40,-20,40,-28,20);c.bezierCurveTo(-34,10,-30,-4,0,-38);c.fill();c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.ellipse(-12,8,5,10,.3,0,7);c.fill()},
 c=>{for(let r=0;r<2;r++)for(let i=0;i<8;i++){c.save();c.rotate(i*.7854+r*.39);c.fillStyle=r?'#c9a0ee':'#9b4fc8';c.beginPath();c.ellipse(0,-(r?18:28),r?6:8,r?12:12,0,0,7);c.fill();c.restore()}c.fillStyle='#ffd34d';c.beginPath();c.arc(0,0,8,0,7);c.fill()},
 c=>{c.fillStyle='#8a5a2a';c.fillRect(-4,-40,8,8);c.fillRect(-4,30,8,10);c.fillStyle='#e04040';c.beginPath();c.ellipse(0,0,24,30,0,0,7);c.fill();c.fillStyle='#ffb02a';c.fillRect(-14,-32,28,6);c.fillRect(-14,26,28,6);c.strokeStyle='#a01818';c.lineWidth=3;[-10,0,10].forEach(x=>{c.beginPath();c.ellipse(0,0,Math.abs(x)+1,30,0,0,7);c.stroke()});c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(-10,-8,4,12,.2,0,7);c.fill()}];
const SPR=[];
function mkSprites(){for(let i=0;i<NF;i++){const s=document.createElement('canvas');s.width=s.height=128;const c=s.getContext('2d');c.translate(64,64);c.scale(1.4,1.4);c.lineJoin='round';try{IC[i](c)}catch(e){}SPR.push(s)}}
mkSprites();
/* level generation */
const SHAPES=[()=>true,(c,r,C,R)=>Math.abs(c-(C-1)/2)/(C/2)+Math.abs(r-(R-1)/2)/(R/2)<=1.15,(c,r,C,R)=>!(c>0&&c<C-1&&r>0&&r<R-1)||(c+r)%2===0,(c,r,C,R)=>c%3!==1||r%2===0,
 (c,r,C,R)=>Math.abs(c-(C-1)/2)<C*.3||Math.abs(r-(R-1)/2)<R*.3,(c,r,C,R)=>c<=(r*C)/R+1.2,(c,r,C,R)=>(c+r)%3!==2];
function genLevel(L){
 const rn=rng(L*104729+7);
 const C=Math.min(7,4+Math.floor(L/10)),R=Math.min(8,4+Math.floor(L/8)),LY=Math.min(4,2+Math.floor(L/15));
 const sh=SHAPES[(L<3?0:Math.floor(rn()*SHAPES.length))];
 const t=[];
 for(let z=0;z<LY;z++){const cz=Math.max(2,C-z),rz=Math.max(2,R-z);
  for(let r=0;r<rz;r++)for(let c=0;c<cz;c++){if(z>0&&rn()<.12)continue;if(!(z===0?sh(c,r,cz,rz):SHAPES[1](c,r,cz,rz)||rn()<.3))continue;t.push({gx:c*2+z,gy:r*2+z,z})}}
 while(t.length%3!==0){let k=t.length-1;t.splice(k,1)}
 while(t.length<12)t.push({gx:t.length*2,gy:20,z:0}),t.push({gx:t.length*2,gy:20,z:0}),t.push({gx:t.length*2,gy:20,z:0});
 const T=Math.min(NF,3+Math.floor(L/4),t.length/3);
 tiles=t.map(o=>({gx:o.gx,gy:o.gy,z:o.z,face:0,st:'board',px:0,py:0,pw:0,ph:0,free:true,wig:0,intro:0,flip:0}));
 const faces=[...Array(NF).keys()].sort(()=>rn()-.5).slice(0,T);
 const groups=[];for(let i=0;i<t.length/3;i++)groups.push(faces[i%T]);
 assignFaces(tiles,groups,rn);
}
function boardTiles(){return tiles.filter(t=>t.st==='board')}
function removalOrder(list){
 const rem=list.slice(),out=[];
 while(rem.length){const fr=rem.filter(a=>!rem.some(b=>b!==a&&b.z>a.z&&Math.abs(b.gx-a.gx)<2&&Math.abs(b.gy-a.gy)<2));const p=fr[Math.floor(Math.random()*fr.length)];out.push(p);rem.splice(rem.indexOf(p),1)}return out}
function assignFaces(list,groups,rn){/* groups: face per triple; solvable by construction (consecutive removal triples share a face) */
 const ord=removalOrder(list);const seq=[];
 for(const f of groups){seq.push(f,f,f)}
 ord.forEach((t,i)=>{t.face=seq[i]})}
function recalcFree(){const b=boardTiles();for(const a of b)a.free=!b.some(o=>o!==a&&o.z>a.z&&Math.abs(o.gx-a.gx)<2&&Math.abs(o.gy-a.gy)<2)}
/* layout */
function layout(){
 const b=boardTiles().concat(tiles.filter(t=>t.st==='gone'&&false));if(!tiles.length)return;
 let mx=0,my=0;for(const t of tiles){mx=Math.max(mx,t.gx+2);my=Math.max(my,t.gy+2)}
 const reserve=Math.min(190,CH*.28);const aw=CW-16,ah=CH-reserve-14;
 U=Math.min(aw/mx,ah/(my*1.2),46);UY=U*1.2;BX=(CW-mx*U)/2;BY=8+(ah-my*UY)/2;
 for(const t of tiles){if(t.st!=='board')continue;const th=U*.28;t.tx=BX+t.gx*U-t.z*th*.5;t.ty=BY+t.gy*UY-t.z*th;t.tw=2*U;t.th=2*UY}
 TS=Math.min(56,(CW-20)/8-4);TRY=CH-TS-reserve*.38-20;DY=CH-TS*.75-8;}
function slotX(i){const n=slots,w=TS+6,tot=n*w;return(CW-tot)/2+i*w+3}
function trayTarget(t){const i=tray.indexOf(t);return[slotX(i),TRY]}
function dockX(i){return CW/2-(TS*.75+6)*1.5+i*(TS*.75+6)}
/* game flow */
function startLevel(L,keepScore){level=Math.min(MAXL,L);if(!keepScore)score=0;tray=[];dock=[];hist=[];parts=[];pops=[];slots=7;combo=0;dockUsed=0;
 genLevel(level);recalcFree();resize();introT=1.2;
 tiles.forEach((t,i)=>{t.px=t.tx;t.py=t.ty-CH*.8-rnd(0,200);t.pw=t.tw;t.ph=t.th;t.intro=i*.008});
 state='play';$('start').classList.remove('show');$('end').classList.remove('show');localStorage.setItem('tt_level',level);updHud();
 window.KroszPlaygama?.gameplayStart();toast('Level '+level)}
function updHud(){$('lvl').textContent=level;$('score').textContent=score;$('left').textContent=tiles.filter(t=>t.st!=='gone').length+dock.length;$('bestl').textContent=bestL}
function toast(s){const t=$('toast');t.textContent=s;t.classList.remove('on');void t.offsetWidth;t.classList.add('on')}
function pick(t){
 if(state!=='play'||introT>.6)return;
 if(!t.free){t.wig=.4;sfx.block();return}
 if(tray.filter(x=>!x.clr).length>=slots)return;
 t.st='tray';t.free=false;hist.push(t);insertTray(t);recalcFree();sfx.pick();afterPick()}
function insertTray(t){let idx=-1;for(let i=0;i<tray.length;i++)if(tray[i].face===t.face&&!tray[i].clr)idx=i;if(idx>=0)tray.splice(idx+1,0,t);else tray.push(t)}
function afterPick(){
 const live=tray.filter(x=>!x.clr);const cnt={};live.forEach(x=>cnt[x.face]=(cnt[x.face]||0)+1);
 for(const f in cnt)if(cnt[f]>=3){let n=0;for(const x of live)if(x.face==+f&&n<3){x.clr=true;n++}}
 updHud();
 if(tray.filter(x=>!x.clr).length>=slots){loseT=.9}else loseT=0;
 checkWin()}
function checkWin(){if(boardTiles().length===0&&dock.length===0&&tray.filter(x=>!x.clr).length===0&&state==='play'){state='won';setTimeout(win,900)}}
function win(){if(state!=='won')return;sfx.win();bestL=Math.max(bestL,Math.min(MAXL,level+1));localStorage.setItem('tt_best',bestL);localStorage.setItem('tt_level',Math.min(MAXL,level+1));
 window.KroszPlaygama?.gameplayStop();$('etitle').textContent='Level '+level+' Complete!';$('etext').textContent='Score '+score+(level>=MAXL?' - All levels cleared! Zen master!':'');
 $('reviveBtn').style.display='none';$('primary').style.display='';$('retry').style.display='none';$('end').classList.add('show');updHud()}
function lose(){if(state!=='play')return;state='lose';sfx.lose();window.KroszPlaygama?.gameplayStop();$('etitle').textContent='Tray Full!';$('etext').textContent='Score '+score;
 $('reviveBtn').style.display='';$('primary').style.display='none';$('retry').style.display='';$('end').classList.add('show')}
function toTray(dt){/* dock -> tray */}
/* rewards */
function grant(id){
 if(state!=='play'&&state!=='lose')return;
 if(id==='undo'){let t=null;for(let i=hist.length-1;i>=0;i--){if(hist[i].st==='tray'&&!hist[i].clr){t=hist[i];break}}
  if(!t){toast('Nothing to undo');return}hist.splice(hist.indexOf(t),1);tray.splice(tray.indexOf(t),1);t.st='board';t.flip=1;recalcFree();sfx.undo();toast('UNDO!');updHud();
  if(state==='lose'){state='play';$('end').classList.remove('show');loseT=0;window.KroszPlaygama?.gameplayStart()}return}
 if(state==='lose'&&id!=='clear_tray'&&id!=='shuffle')return;
 if(id==='shuffle'){const b=boardTiles();if(b.length<2){toast('Nothing to shuffle');return}
  const held={};tray.filter(x=>!x.clr).forEach(x=>held[x.face]=(held[x.face]||0)+1);dock.forEach(x=>held[x.face]=(held[x.face]||0)+1);
  const cnt={};b.forEach(x=>cnt[x.face]=(cnt[x.face]||0)+1);
  const fill=[],groups=[];
  for(const f in cnt){const h=(held[f]||0)%3;let n=cnt[f];if(h){const need=3-h;fill.push(+f);n-=need;/* completes a triple with held tiles */}
   for(let i=0;i<Math.floor(n/3);i++)groups.push(+f)}
  /* sequence: first the completions (need tiles) then triples */
  const seq=[];for(const f of fill){const need=3-(held[f]%3);for(let i=0;i<need;i++)seq.push(f)}
  groups.sort(()=>Math.random()-.5);groups.forEach(f=>seq.push(f,f,f));
  if(seq.length!==b.length){toast('Shuffled');return}
  const ord=removalOrder(b);ord.forEach((t,i)=>{t.face=seq[i];t.flip=1});sfx.shuf();toast('SHUFFLE!');
  if(state==='lose'){state='play';$('end').classList.remove('show');window.KroszPlaygama?.gameplayStart()}}
 else if(id==='clear_tray'){
  if(slots<8){slots=8;toast('8th SLOT!');shakeG=0}
  else if(dock.length===0&&tray.filter(x=>!x.clr).length){const live=tray.filter(x=>!x.clr);const moved=live.slice(-3);moved.forEach(t=>{tray.splice(tray.indexOf(t),1);t.st='dock';dock.push(t)});toast('Moved to dock!')}
  else{toast('Dock in use');return}
  loseT=0;if(state==='lose'){state='play';$('end').classList.remove('show');window.KroszPlaygama?.gameplayStart()}
  if(tray.filter(x=>!x.clr).length>=slots)loseT=.9}
 sfx.rw();updHud()}
document.addEventListener('click',e=>{
 const rb=e.target.closest('[data-reward]');
 if(rb){const id=rb.dataset.reward;if(rb.classList.contains('busy')||(state!=='play'&&state!=='lose'))return;rb.classList.add('busy');
  const KP=window.KroszPlaygama;const p=KP?KP.showRewarded(id):Promise.resolve(true);
  Promise.resolve(p).then(ok=>{if(ok)grant(id)}).catch(()=>{}).then(()=>rb.classList.remove('busy'));return}
 const a=e.target.closest('[data-action]');if(!a)return;const A=ac();if(A&&A.resume)A.resume();
 const act=a.dataset.action,k=window.KroszPlaygama;
 if(act==='start')startLevel(level);
 else if(act==='retry'){const go=()=>startLevel(level);if(k)Promise.resolve(k.showInterstitial('game_over')).then(go,go);else go()}
 else if(act==='next'){const go=()=>startLevel(Math.min(MAXL,level+1),true);if(k)Promise.resolve(k.showInterstitial('level_complete')).then(go,go);else go()}
});
$('mute').onclick=()=>{muted=!muted;localStorage.setItem('tt_mute',muted?'1':'0');$('mute').style.opacity=muted?.4:1};$('mute').style.opacity=muted?.4:1;
/* input */
function hit(x,y){let best=null;for(const t of tiles){if(t.st!=='board')continue;if(x>=t.px&&x<=t.px+t.pw&&y>=t.py&&y<=t.py+t.ph+U*.3){if(!best||t.z>best.z||(t.z===best.z&&t.py>best.py))best=t}}return best}
cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(state!=='play')return;
 for(let i=0;i<dock.length;i++){const s=TS*.75,dx=dockX(i);if(x>=dx&&x<=dx+s&&y>=DY&&y<=DY+s){if(tray.filter(q=>!q.clr).length>=slots)return;const t=dock.splice(i,1)[0];t.st='tray';insertTray(t);sfx.pick();afterPick();return}}
 const t=hit(x,y);if(t)pick(t)});
addEventListener('krosz:pause',()=>{paused=true;try{ac()&&ac().suspend()}catch(e){}});
addEventListener('krosz:resume',()=>{paused=false;last=performance.now();try{ac()&&!muted&&ac().resume()}catch(e){}});
function resize(){const r=cv.parentElement.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);CW=r.width;CH=r.height;cv.width=CW*dpr;cv.height=CH*dpr;layout();for(const t of tiles)if(t.st==='board'&&!introT){t.px=t.tx;t.py=t.ty;t.pw=t.tw;t.ph=t.th}}
addEventListener('resize',resize);
/* draw */
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function drawTile(x,y,w,h,face,dim,sx){
 const th=Math.max(3,w*.1),r=w*.16;
 if(sx!==undefined&&sx<1){ctx.save();ctx.translate(x+w/2,0);ctx.scale(Math.max(.05,sx),1);ctx.translate(-(x+w/2),0)}
 ctx.fillStyle='rgba(0,40,40,.22)';rr(x+th*.4,y+th*1.5,w,h,r);ctx.fill();
 ctx.fillStyle='#a8996c';rr(x,y+th,w,h,r);ctx.fill();
 const g=ctx.createLinearGradient(x,y,x+w*.3,y+h);g.addColorStop(0,'#fffdf4');g.addColorStop(1,'#efe5c8');ctx.fillStyle=g;rr(x,y,w,h,r);ctx.fill();
 ctx.strokeStyle='rgba(120,100,50,.45)';ctx.lineWidth=1.2;ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1;rr(x+2,y+2,w-4,h-4,r-1);ctx.stroke();
 const s=Math.min(w,h)*.78;ctx.drawImage(SPR[face],x+(w-s)/2,y+(h-s)/2,s,s);
 if(dim){ctx.fillStyle='rgba(30,50,55,.45)';rr(x,y,w,h,r);ctx.fill()}
 if(sx!==undefined&&sx<1)ctx.restore()}
let T=0;
function render(now){
 T=now/1000;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,CW,CH);
 /* ambient */
 ctx.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<6;i++){ctx.beginPath();ctx.arc((i*211+T*8*(i%2?1:-1)+CW*2)%(CW+160)-80,(i*137)%CH,40+i*14,0,7);ctx.fill()}
 if(!tiles.length)return;
 const sorted=tiles.filter(t=>t.st==='board').sort((a,b)=>a.z-b.z||a.py-b.py);
 for(const t of sorted){let ox=0;if(t.wig>0)ox=Math.sin(t.wig*50)*4*t.wig/.4;drawTile(t.px+ox,t.py,t.pw,t.ph,t.face,!t.free,t.flip>0?Math.abs(Math.cos(t.flip*Math.PI)):undefined)}
 /* tray */
 const w=TS+6,tot=slots*w;ctx.fillStyle='rgba(90,60,30,.55)';rr((CW-tot)/2-8,TRY-10,tot+16,TS*1.2+20,16);ctx.fill();
 ctx.fillStyle='rgba(40,25,10,.5)';for(let i=0;i<slots;i++){rr(slotX(i),TRY,TS,TS*1.15,TS*.14);ctx.fill()}
 if(slots===8&&shakeG<1){ctx.strokeStyle='#ffd34d';ctx.lineWidth=2;rr(slotX(7),TRY,TS,TS*1.15,TS*.14);ctx.stroke()}
 if(dock.length){ctx.fillStyle='rgba(255,255,255,.75)';ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillText('DOCK - tap to return',CW/2,DY-5)}
 dock.forEach((t,i)=>{drawTile(t.px,t.py,t.pw,t.ph,t.face,false)});
 for(const t of tray){const sc=t.clr&&t.cl>0?1+Math.sin(Math.min(1,t.cl*2)*3.14)*.2:1;drawTile(t.px-(sc-1)*t.pw/2,t.py-(sc-1)*t.ph/2,t.pw*sc,t.ph*sc,t.face,false)}
 for(const p of parts){ctx.globalAlpha=Math.max(0,p.l/p.L);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,7);ctx.fill()}ctx.globalAlpha=1;
 ctx.textAlign='center';ctx.font='bold 24px Trebuchet MS,sans-serif';
 for(const p of pops){ctx.globalAlpha=Math.min(1,p.l*1.5);ctx.fillStyle='rgba(0,0,0,.4)';ctx.fillText(p.s,p.x+1,p.y+2);ctx.fillStyle=p.c;ctx.fillText(p.s,p.x,p.y)}ctx.globalAlpha=1;
 if(loseT>0&&state==='play'){ctx.fillStyle=`rgba(255,60,60,${.15+.1*Math.sin(T*12)})`;ctx.fillRect(0,0,CW,CH)}
}
let last=performance.now();
function update(dt){
 if(introT>0)introT=Math.max(0,introT-dt);
 const k=Math.min(1,dt*(introT>0.2?7:16));
 for(const t of tiles){
  if(t.wig>0)t.wig=Math.max(0,t.wig-dt);if(t.flip>0)t.flip=Math.max(0,t.flip-dt*2.5);
  let tx,ty,tw,th;
  if(t.st==='board'){tx=t.tx;ty=t.ty;tw=t.tw;th=t.th}
  else if(t.st==='tray'){[tx,ty]=trayTarget(t);tw=TS;th=TS*1.15}
  else if(t.st==='dock'){const i=dock.indexOf(t);tx=dockX(i);ty=DY;tw=th=TS*.75;th=tw*1.1}
  else continue;
  if(t.st==='board'&&t.intro>0){t.intro-=dt;continue}
  const kk=t.st==='board'?k:Math.min(1,dt*(t.clr?20:14));
  t.px+=(tx-t.px)*kk;t.py+=(ty-t.py)*kk;t.pw+=(tw-t.pw)*kk;t.ph+=(th-t.ph)*kk;
  if(t.st==='tray'&&t.clr&&Math.abs(tx-t.px)<4&&Math.abs(ty-t.py)<4){if(t.cl===undefined)t.cl=.001}
  if(t.cl!==undefined)t.cl+=dt;
 }
 /* resolve clears */
 const ready=tray.filter(t=>t.clr&&t.cl!==undefined&&t.cl>.28);
 if(ready.length>=3){const set=ready.slice(0,3);combo=comboT>0?combo+1:1;comboT=4;const pts=100*combo;score+=pts;sfx.clear(combo);
  let mx=0,my=0;set.forEach(t=>{mx+=t.px+t.pw/2;my+=t.py+t.ph/2;for(let i=0;i<14;i++){const a=Math.random()*6.28,s=rnd(60,240);parts.push({x:t.px+t.pw/2,y:t.py+t.ph/2,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,l:rnd(.4,.9),L:.9,c:['#ffd34d','#fff','#8fe0b0','#ff9ec4'][i&3],s:rnd(2,5)})}t.st='gone'});
  tray=tray.filter(t=>t.st!=='gone');
  pops.push({x:mx/3,y:my/3-30,s:'+'+pts+(combo>1?'  x'+combo:''),l:1,c:combo>1?'#ffe45e':'#fff'});if(combo>=2)toast('COMBO x'+combo);
  updHud();
  const live=tray.filter(x=>!x.clr).length;if(live<slots)loseT=0;checkWin()}
 if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
 if(loseT>0&&state==='play'){loseT-=dt;if(loseT<=0){if(tray.filter(x=>!x.clr).length>=slots&&!tray.some(x=>x.clr))lose();else if(tray.filter(x=>!x.clr).length>=slots)loseT=.3}}
 for(const p of parts){p.vy+=400*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}parts=parts.filter(p=>p.l>0);
 for(const p of pops){p.l-=dt*.8;p.y-=30*dt}pops=pops.filter(p=>p.l>0)}
function loop(now){requestAnimationFrame(loop);let dt=(now-last)/1000;last=now;if(dt>.05)dt=.05;if(!paused)update(dt);render(now)}
resize();updHud();
/* demo strip on start card */
(function(){const d=$('demo'),c=d.getContext('2d');const old=ctx;[0,4,5,9,13].forEach((f,i)=>{const x=i*70+8;c.fillStyle='#a8996c';c.beginPath();c.roundRect(x,8,52,48,8);c.fill();c.fillStyle='#fffdf4';c.beginPath();c.roundRect(x,4,52,48,8);c.fill();c.drawImage(SPR[f],x+6,8,40,40)})})();
requestAnimationFrame(loop);
window.__tt={get state(){return state},get tiles(){return tiles},get tray(){return tray},get slots(){return slots},grant,startLevel,pick,get dock(){return dock},boardTiles,recalcFree};
})();
