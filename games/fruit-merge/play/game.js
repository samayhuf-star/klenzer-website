(function(){
'use strict';
const $=id=>document.getElementById(id);
const cv=$('c'),ctx=cv.getContext('2d');
const BW=340,BH=470,TOPZ=90,DANGER=60,G=1500;
const FR=[
 {n:'Cherry',r:13,c:'#ff3b5c',d:'#a5102f'},{n:'Strawberry',r:18,c:'#ff5f7e',d:'#b8284a'},
 {n:'Grape',r:23,c:'#9d5be0',d:'#5a2a99'},{n:'Orange',r:28,c:'#ffa326',d:'#c4600a'},
 {n:'Apple',r:34,c:'#ef3d3d',d:'#9c1414'},{n:'Pear',r:40,c:'#c6e04a',d:'#7d9a10'},
 {n:'Peach',r:47,c:'#ffb199',d:'#d66a58'},{n:'Pineapple',r:55,c:'#ffd83a',d:'#c4961a'},
 {n:'Melon',r:63,c:'#b6f08a',d:'#5fae3a'},{n:'Coconut',r:72,c:'#9a6a46',d:'#4f301c'},
 {n:'Watermelon',r:82,c:'#3fbf5a',d:'#16692c'}];
let fruits=[],parts=[],pops=[],state='menu',paused=false,score=0,best=+(localStorage.getItem('fm_best')||0);
let combo=1,comboT=0,cur=null,nextT=0,aimX=BW/2,cool=0,dangerT=0,shake=0,t0=0,muted=localStorage.getItem('fm_mute')==='1';
let S=1,ox=0,oy=0,dpr=1,W=0,H=0;
const rnd=(a,b)=>a+Math.random()*(b-a);
function pickTier(){const r=Math.random();return r<.35?0:r<.65?1:r<.85?2:r<.95?3:4}
/* ---------- audio ---------- */
let AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}return AC}
function tone(f,d,type,v,slide,delay){if(muted||paused)return;const a=ac();if(!a)return;const t=a.currentTime+(delay||0);const o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);g.gain.setValueAtTime(v||.15,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02)}
const sfx={drop:()=>tone(300,.12,'triangle',.15,.6),
 merge:(t,c)=>{const b=330*Math.pow(1.12,t+(c-1));tone(b,.18,'sine',.2,1.5);tone(b*1.5,.22,'triangle',.12,1.3,.06)},
 bonk:v=>tone(120,.06,'sine',Math.min(.12,v/3000)),
 over:()=>{[400,330,260,180].forEach((f,i)=>tone(f,.3,'sawtooth',.12,.8,i*.15))},
 reward:()=>{[500,660,880,1100].forEach((f,i)=>tone(f,.15,'triangle',.15,1,i*.07))},
 warn:()=>tone(880,.1,'square',.07)};
/* ---------- drawing ---------- */
function body(c,x,y,r,t,sq){
 const f=FR[t];c.save();c.translate(x,y);if(sq)c.scale(1+sq*.12,1-sq*.12);
 if(t===7){c.fillStyle='#2e9e3e';for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*r*.2-r*.1,-r*.85);c.lineTo(i*r*.26,-r*1.35+Math.abs(i)*r*.1);c.lineTo(i*r*.2+r*.1,-r*.85);c.fill()}}
 if(t===0||t===4||t===5){c.strokeStyle='#6b4a1e';c.lineWidth=Math.max(2,r*.1);c.lineCap='round';c.beginPath();c.moveTo(0,-r*.85);c.quadraticCurveTo(r*.1,-r*1.3,r*.45,-r*1.4);c.stroke();
  c.fillStyle='#3fb34a';c.beginPath();c.ellipse(r*.4,-r*1.05,r*.3,r*.14,-.5,0,7);c.fill()}
 const g=c.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.05);g.addColorStop(0,'#fff');g.addColorStop(.18,f.c);g.addColorStop(1,f.d);
 c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();
 c.save();c.beginPath();c.arc(0,0,r,0,7);c.clip();
 c.globalAlpha=.35;c.strokeStyle=f.d;c.fillStyle=f.d;c.lineWidth=Math.max(1,r*.04);
 if(t===1){c.fillStyle='#ffe98a';c.globalAlpha=.8;for(let i=0;i<9;i++){const a=i*2.4,d=r*(.35+.5*((i*37)%10)/10);c.beginPath();c.ellipse(Math.cos(a)*d,Math.sin(a)*d+r*.1,r*.04,r*.07,0,0,7);c.fill()}}
 if(t===2){c.globalAlpha=.25;for(let i=0;i<7;i++){c.beginPath();c.arc(Math.cos(i*.9)*r*.6,Math.sin(i*.9)*r*.6,r*.3,0,7);c.stroke()}}
 if(t===3){c.globalAlpha=.3;for(let i=0;i<12;i++){c.beginPath();c.arc(Math.cos(i*2.4)*r*.8*((i%3+1)/3),Math.sin(i*2.4)*r*.8*((i%3+1)/3),r*.03,0,7);c.fill()}}
 if(t===6){c.globalAlpha=.4;c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(r*.5,0,0,r);c.stroke();c.fillStyle='#ff8a8a';c.globalAlpha=.3;c.beginPath();c.arc(r*.7,0,r*.5,0,7);c.fill()}
 if(t===7){for(let i=-6;i<=6;i++){c.beginPath();c.moveTo(i*r*.3-r,-r);c.lineTo(i*r*.3+r,r);c.stroke();c.beginPath();c.moveTo(i*r*.3+r,-r);c.lineTo(i*r*.3-r,r);c.stroke()}}
 if(t===8){c.globalAlpha=.4;c.strokeStyle='#fff';for(let i=-4;i<=4;i++){c.beginPath();c.arc(i*r*.45,0,r*.7,0,7);c.stroke()}}
 if(t===9){c.globalAlpha=.35;c.strokeStyle='#2e190c';for(let i=0;i<22;i++){const a=i*1.1,d=r*(.3+.6*((i*53)%10)/10);c.beginPath();c.moveTo(Math.cos(a)*d,Math.sin(a)*d);c.lineTo(Math.cos(a)*d+r*.12,Math.sin(a)*d+r*.06);c.stroke()}}
 if(t===10){c.globalAlpha=.6;c.strokeStyle='#0d4a1d';c.lineWidth=r*.1;for(let i=-5;i<=5;i++){c.beginPath();c.moveTo(i*r*.3,-r);c.quadraticCurveTo(i*r*.45,0,i*r*.3,r);c.stroke()}}
 c.restore();
 c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=Math.max(1.5,r*.05);c.beginPath();c.arc(0,0,r-c.lineWidth/2,0,7);c.stroke();
 /* face */
 const ey=-r*.02,ex=r*.3,er=Math.max(2,r*.11);
 if(t===9){c.fillStyle='#2b170a';[[-ex,ey],[ex,ey],[0,ey+r*.35]].forEach(p=>{c.beginPath();c.arc(p[0],p[1],er*1.1,0,7);c.fill()})}
 else{c.fillStyle='#2b1030';[-ex,ex].forEach(px=>{c.beginPath();c.ellipse(px,ey,er,er*1.25,0,0,7);c.fill()});c.fillStyle='#fff';[-ex,ex].forEach(px=>{c.beginPath();c.arc(px+er*.3,ey-er*.4,er*.4,0,7);c.fill()});
  c.strokeStyle='#2b1030';c.lineWidth=Math.max(1.5,r*.06);c.lineCap='round';c.beginPath();c.arc(0,ey+r*.2,r*.17,.15,Math.PI-.15);c.stroke()}
 c.fillStyle='rgba(255,90,120,.35)';[-r*.5,r*.5].forEach(px=>{c.beginPath();c.ellipse(px,ey+r*.2,r*.12,r*.07,0,0,7);c.fill()});
 /* gloss */
 c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(-r*.45,-r*.55,r*.2,r*.11,-.7,0,7);c.fill();
 c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.arc(-r*.2,-r*.75,r*.05,0,7);c.fill();
 c.restore();
}
function roundRect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function drawIcon(canvas,t){const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);const m=Math.min(canvas.width,canvas.height)/2;const r=m*.62;const k=r/FR[t].r;c.save();c.translate(canvas.width/2,canvas.height/2+r*.15);c.scale(1,1);body(c,0,0,r,t,0);c.restore()}
/* ---------- game logic ---------- */
function mk(x,y,t,vx,vy){const r=FR[t].r;return{x,y,t,r,m:r*r,vx:vx||0,vy:vy||0,age:0,sq:0,pop:0}}
function newGame(){fruits=[];parts=[];pops=[];score=0;combo=1;comboT=0;dangerT=0;cool=0;cur=pickTier();nextT=pickTier();state='play';updHud();drawIcon($('next'),nextT);
 $('start').classList.remove('show');$('over').classList.remove('show');window.KroszPlaygama?.gameplayStart()}
function drop(){if(state!=='play'||cur===null||cool>0)return;const r=FR[cur].r;const f=mk(Math.max(r,Math.min(BW-r,aimX)),-30,cur,0,160);f.age=0;fruits.push(f);sfx.drop();cur=null;cool=.55}
function burst(x,y,col,n,sp){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=rnd(.3,1)*sp;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,l:rnd(.4,.9),L:.9,c:col,s:rnd(2,5)})}}
function popText(x,y,s,col){pops.push({x,y,s,l:1,c:col||'#fff'})}
function merges(){
 const n=fruits.length;let did=false;const used=new Set();
 for(let i=0;i<n;i++){const a=fruits[i];if(used.has(a))continue;for(let j=i+1;j<n;j++){const b=fruits[j];if(used.has(b)||a.t!==b.t)continue;
  const dx=b.x-a.x,dy=b.y-a.y,rr=a.r+b.r+2;if(dx*dx+dy*dy<rr*rr){used.add(a);used.add(b);
   const mx=(a.x*a.m+b.x*b.m)/(a.m+b.m),my=(a.y*a.m+b.y*b.m)/(a.m+b.m);
   if(comboT>0)combo=Math.min(combo+1,12);comboT=1.6;
   const t=a.t;let pts;
   if(t===10){pts=1000*combo;burst(mx,my,'#3fbf5a',50,420);burst(mx,my,'#ff3b5c',30,380);popText(mx,my,'SUPER! +'+pts,'#ffe45e');shake=14}
   else{pts=(t+1)*(t+1)*combo*2;const nf=mk(mx,my,t+1,(a.vx+b.vx)/2,(a.vy+b.vy)/2);nf.pop=1;fruits.push(nf);burst(mx,my,FR[t].c,10+t*3,160+t*30);popText(mx,my-a.r,'+'+pts,'#fff');if(t+1>=8)shake=Math.max(shake,6+t)}
   score+=pts;sfx.merge(t,combo);did=true;
   if(combo>=3&&!muted)tone(900+combo*60,.15,'triangle',.1,1.2,.1);
   break}}}
 if(did){fruits=fruits.filter(f=>!used.has(f));if(combo>=2)bigToast('COMBO x'+combo+'!');updHud();if(score>best){best=score;localStorage.setItem('fm_best',best)}}
}
function physics(dt){
 const N=6,h=dt/N;
 for(let s=0;s<N;s++){
  for(const f of fruits){f.vy+=G*h;f.vx*=1-.25*h;f.vy*=1-.05*h;f.x+=f.vx*h;f.y+=f.vy*h;
   if(f.x-f.r<0){f.x=f.r;if(f.vx<0)f.vx=-f.vx*.15}
   if(f.x+f.r>BW){f.x=BW-f.r;if(f.vx>0)f.vx=-f.vx*.15}
   if(f.y+f.r>BH){f.y=BH-f.r;if(f.vy>0){if(f.vy>250){f.sq=Math.min(1,f.vy/900);sfx.bonk(f.vy)}f.vy=f.vy>120?-f.vy*.12:0}f.vx*=1-3*h}}
  for(let pass=0;pass<3;pass++){
   for(let i=0;i<fruits.length;i++){const a=fruits[i];for(let j=i+1;j<fruits.length;j++){const b=fruits[j];
    const dx=b.x-a.x,dy=b.y-a.y,R=a.r+b.r;if(dx*dx+dy*dy>=R*R)continue;
    let d=Math.sqrt(dx*dx+dy*dy)||.01;const nx=dx/d,ny=dy/d,ov=R-d;const im=1/a.m+1/b.m;
    const ca=ov*.8*(1/a.m)/im,cb=ov*.8*(1/b.m)/im;a.x-=nx*ca;a.y-=ny*ca;b.x+=nx*cb;b.y+=ny*cb;
    const rvx=b.vx-a.vx,rvy=b.vy-a.vy,vn=rvx*nx+rvy*ny;
    if(vn<0){const e=vn<-200?.2:0;const j2=-(1+e)*vn/im;a.vx-=j2*nx/a.m;a.vy-=j2*ny/a.m;b.vx+=j2*nx/b.m;b.vy+=j2*ny/b.m;
     const tx=-ny,ty=nx,vt=rvx*tx+rvy*ty;const jt=-vt*.08/im;a.vx-=jt*tx/a.m;a.vy-=jt*ty/a.m;b.vx+=jt*tx/b.m;b.vy+=jt*ty/b.m;
     if(vn<-350&&pass===0){a.sq=Math.max(a.sq,.4);b.sq=Math.max(b.sq,.4)}}
   }}
   for(const f of fruits){if(f.x-f.r<0)f.x=f.r;if(f.x+f.r>BW)f.x=BW-f.r;if(f.y+f.r>BH)f.y=BH-f.r}
  }
 }
}
function update(dt){
 if(state!=='play')return;
 if(cool>0){cool-=dt;if(cool<=0){cur=nextT;nextT=pickTier();drawIcon($('next'),nextT)}}
 physics(dt);merges();
 for(const f of fruits){f.age+=dt;f.sq*=Math.pow(.001,dt);f.pop=Math.max(0,f.pop-dt*4)}
 if(comboT>0){comboT-=dt;if(comboT<=0){combo=1;updHud()}}
 let danger=false;for(const f of fruits){if(f.age>1.5&&f.y-f.r<DANGER&&Math.abs(f.vy)<150)danger=true}
 if(danger){const o=Math.floor(dangerT);dangerT+=dt;if(Math.floor(dangerT)!==o)sfx.warn();if(dangerT>=3)gameOver()}else dangerT=Math.max(0,dangerT-dt*2);
 for(const p of parts){p.vy+=500*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}parts=parts.filter(p=>p.l>0);
 for(const p of pops){p.l-=dt*.9;p.y-=40*dt}pops=pops.filter(p=>p.l>0);
 shake=Math.max(0,shake-dt*30);
}
function gameOver(){state='over';sfx.over();$('fscore').textContent=score;$('fbest').textContent=best;$('over').classList.add('show');
 window.KroszPlaygama?.gameplayStop();setTimeout(()=>{if(state==='over')window.KroszPlaygama?.showInterstitial('game_over')},700)}
function updHud(){$('score').textContent=score;$('best').textContent=best;$('combo').textContent='x'+combo}
function bigToast(s){const t=$('toast');t.textContent=s;t.classList.remove('on');void t.offsetWidth;t.classList.add('on')}
/* ---------- rewards ---------- */
function grant(id){
 if(state==='menu')return;
 if(id==='shake_box'){if(state!=='play')return;for(const f of fruits){f.vy-=rnd(500,900);f.vx+=rnd(-350,350)}shake=16;bigToast('SHAKE!')}
 else if(id==='remove_smallest'){if(state!=='play'||!fruits.length){bigToast('Nothing to remove');return}let m=99;for(const f of fruits)m=Math.min(m,f.t);
  let cnt=0;fruits=fruits.filter(f=>{if(f.t===m){burst(f.x,f.y,FR[m].c,16,260);cnt++;return false}return true});score+=cnt*5;updHud();bigToast('Removed '+cnt+' '+FR[m].n+(cnt>1?'s':''))}
 else if(id==='continue_overflow'){if(state==='over'||fruits.length){const s=fruits.slice().sort((a,b)=>a.y-b.y);const k=Math.ceil(s.length*.4);const rm=new Set(s.slice(0,k));
  rm.forEach(f=>burst(f.x,f.y,FR[f.t].c,14,280));fruits=fruits.filter(f=>!rm.has(f));dangerT=0;
  if(state==='over'){state='play';$('over').classList.remove('show');if(cur===null&&cool<=0)cool=.2;window.KroszPlaygama?.gameplayStart()}shake=10;bigToast('CLEARED!')}}
 sfx.reward();
}
document.addEventListener('click',e=>{
 const rb=e.target.closest('[data-reward]');
 if(rb){const id=rb.dataset.reward;if(rb.classList.contains('busy'))return;if(state==='menu')return;rb.classList.add('busy');
  const KP=window.KroszPlaygama;const p=KP?KP.showRewarded(id):Promise.resolve(true);
  Promise.resolve(p).then(ok=>{if(ok)grant(id)}).catch(()=>{}).then(()=>rb.classList.remove('busy'));return}
 const a=e.target.closest('[data-action]');if(a){ac()&&ac().resume&&ac().resume();newGame()}
});
$('mute').onclick=()=>{muted=!muted;localStorage.setItem('fm_mute',muted?'1':'0');$('mute').style.opacity=muted?.4:1};
$('mute').style.opacity=muted?.4:1;
/* ---------- input ---------- */
function setAim(e){const r=cv.getBoundingClientRect();aimX=((e.clientX-r.left)-ox)/S}
cv.addEventListener('pointerdown',e=>{setAim(e)});
cv.addEventListener('pointermove',setAim);
cv.addEventListener('pointerup',e=>{setAim(e);drop()});
const keys={};
addEventListener('keydown',e=>{keys[e.key]=1;if(e.key===' '||e.key==='ArrowDown'){drop();e.preventDefault()}});
addEventListener('keyup',e=>{keys[e.key]=0});
addEventListener('krosz:pause',()=>{paused=true;try{ac()&&ac().suspend()}catch(e){}});
addEventListener('krosz:resume',()=>{paused=false;last=performance.now();try{ac()&&!muted&&ac().resume()}catch(e){}});
/* ---------- render ---------- */
function resize(){const r=cv.parentElement.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;
 S=Math.min(W/(BW+30),H/(BH+TOPZ+16));ox=(W-BW*S)/2;oy=H-8*S-BH*S}
addEventListener('resize',resize);
function render(now){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 const sx=shake?rnd(-shake,shake)*.5:0,sy=shake?rnd(-shake,shake)*.5:0;
 ctx.translate(ox+sx,oy+sy);ctx.scale(S,S);
 /* box */
 ctx.fillStyle='rgba(255,255,255,.14)';roundRect(ctx,-8,-8+0,BW+16,BH+16+0,0);
 ctx.save();ctx.beginPath();ctx.rect(0,0,BW,BH);ctx.fillStyle='rgba(255,240,255,.2)';ctx.fill();ctx.restore();
 const bg=ctx.createLinearGradient(0,0,0,BH);bg.addColorStop(0,'rgba(255,255,255,.08)');bg.addColorStop(1,'rgba(255,255,255,.22)');ctx.fillStyle=bg;ctx.fillRect(0,0,BW,BH);
 ctx.fillStyle='#ffe9b0';ctx.strokeStyle='#d99a45';ctx.lineWidth=2;
 [[-14,-4,14,BH+18],[BW,-4,14,BH+18],[-14,BH,BW+28,16]].forEach(a=>{roundRect(ctx,a[0],a[1],a[2],a[3],7);ctx.fill();ctx.stroke()});
 /* danger line */
 const dg=dangerT>0;ctx.save();ctx.setLineDash([10,8]);ctx.lineWidth=3;ctx.strokeStyle=dg?`rgba(255,60,60,${.5+.5*Math.sin(now/90)})`:'rgba(255,120,140,.55)';ctx.beginPath();ctx.moveTo(0,DANGER);ctx.lineTo(BW,DANGER);ctx.stroke();ctx.restore();
 /* aim */
 if(state==='play'&&cur!==null){const r=FR[cur].r,x=Math.max(r,Math.min(BW-r,aimX));let yh=BH-r;
  for(const f of fruits){const dx=Math.abs(f.x-x),R=f.r+r;if(dx<R){yh=Math.min(yh,f.y-Math.sqrt(R*R-dx*dx))}}
  ctx.save();ctx.setLineDash([3,9]);ctx.lineCap='round';ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,-40);ctx.lineTo(x,yh);ctx.stroke();ctx.restore();
  ctx.globalAlpha=.3;body(ctx,x,yh,r,cur,0);ctx.globalAlpha=1;body(ctx,x,-40,r,cur,0)}
 else if(state==='play'&&cool>0){ctx.globalAlpha=Math.min(1,(.55-cool)*3);const r=FR[nextT].r;body(ctx,Math.max(r,Math.min(BW-r,aimX)),-40,r*Math.max(.05,Math.min(1,(.55-cool)*2)),nextT,0);ctx.globalAlpha=1}
 for(const f of fruits){const s=f.pop>0?1+Math.sin(f.pop*3.14)*.25:1;body(ctx,f.x,f.y,f.r*s,f.t,f.sq)}
 for(const p of parts){ctx.globalAlpha=Math.max(0,p.l/p.L);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,7);ctx.fill()}
 ctx.globalAlpha=1;ctx.textAlign='center';ctx.font='bold 22px Trebuchet MS,sans-serif';
 for(const p of pops){ctx.globalAlpha=Math.min(1,p.l*1.5);ctx.fillStyle='#000';ctx.fillText(p.s,p.x+1,p.y+2);ctx.fillStyle=p.c;ctx.fillText(p.s,p.x,p.y)}
 ctx.globalAlpha=1;
 if(dg&&state==='play'){ctx.font='bold 64px Trebuchet MS,sans-serif';ctx.fillStyle='rgba(255,70,70,.85)';ctx.strokeStyle='#fff';ctx.lineWidth=4;const n=Math.ceil(3-dangerT);ctx.strokeText(n,BW/2,BH/2-20);ctx.fillText(n,BW/2,BH/2-20);ctx.font='bold 18px Trebuchet MS';ctx.fillStyle='#fff';ctx.fillText('DANGER! Stay below the line',BW/2,BH/2+10)}
}
let last=performance.now();
function loop(now){requestAnimationFrame(loop);let dt=(now-last)/1000;last=now;if(dt>.05)dt=.05;
 if(!paused){if(state==='play'){if(keys.ArrowLeft)aimX-=300*dt;if(keys.ArrowRight)aimX+=300*dt;aimX=Math.max(0,Math.min(BW,aimX))}update(dt)}render(now)}
resize();updHud();
(function(){const ch=$('chain');for(let i=0;i<11;i++){const c=document.createElement('canvas');c.width=c.height=60;ch.appendChild(c);drawIcon(c,i)}})();
requestAnimationFrame(loop);
window.__fm={get fruits(){return fruits},get state(){return state},grant,newGame,drop,set aim(v){aimX=v}};
})();
