(function(){
'use strict';
const $=id=>document.getElementById(id);
const cv=$('c'),ctx=cv.getContext('2d');
const R=18,COLS=10,W=COLS*R*2,RH=R*1.732,LIM=12,ROWS=20,SHY=482,H=530,E=-1,STONE=9,MAXL=60;
const COL=[['#ff6b86','#c4163a'],['#6bbcff','#1565c0'],['#6bf59a','#17934a'],['#ffe36b','#d49a00'],['#c48bff','#6a2cc2'],['#ffa95c','#d4560a']];
let grid=[],off=0,level=1,score=0,shots=0,shots0=1,state='menu',paused=false,muted=localStorage.getItem('bp_mute')==='1';
let held=null,cur=null,nxt=null,fly=null,aim=-Math.PI/2,parts=[],falls=[],pops=[],rings=[],streak=0,miss=0,dropEvery=0,shotNo=0,shake=0,delayT=0,delayFn=null,swapHit=false,colorsN=3,usedRevive=0;
let S=1,ox=0,oy=0,dpr=1,CW=0,CH=0,prog={unlocked:1,stars:{}};
try{const p=JSON.parse(localStorage.getItem('bp_prog')||'null');if(p&&p.unlocked)prog=p}catch(e){}
const saveProg=()=>localStorage.setItem('bp_prog',JSON.stringify(prog));
const rnd=(a,b)=>a+Math.random()*(b-a);
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* audio */
let AC=null;const ac=()=>{if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}return AC};
function tone(f,d,type,v,slide,delay){if(muted||paused)return;const a=ac();if(!a)return;const t=a.currentTime+(delay||0);const o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);g.gain.setValueAtTime(v||.15,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02)}
const sfx={shoot:()=>tone(500,.12,'triangle',.13,.4),bounce:()=>tone(900,.05,'square',.04,.7),stick:()=>tone(220,.08,'sine',.15,.6),
 pop:(n)=>{tone(500+n*70,.14,'sine',.17,1.6)},fall:(i)=>tone(900-i*25,.12,'triangle',.07,.5,i*.03),swap:()=>tone(700,.06,'sine',.1,1.4),
 win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.25,'triangle',.16,1,i*.1)),lose:()=>[330,262,196].forEach((f,i)=>tone(f,.3,'sawtooth',.1,.8,i*.18)),
 rw:()=>[500,700,900,1200].forEach((f,i)=>tone(f,.15,'triangle',.14,1,i*.06)),fire:()=>tone(160,.5,'sawtooth',.14,3),boom:()=>tone(90,.4,'sawtooth',.2,.3)};
/* grid helpers */
const colsOf=i=>((i+off)&1)?COLS-1:COLS;
const cx=(i,c)=>R+c*2*R+(((i+off)&1)?R:0),cy=i=>R+i*RH;
function emptyGrid(){grid=[];for(let i=0;i<ROWS;i++)grid.push(new Array(COLS).fill(E))}
function nbrs(i,c){const odd=(i+off)&1;const d=odd?[[0,-1],[0,1],[-1,0],[-1,1],[1,0],[1,1]]:[[0,-1],[0,1],[-1,-1],[-1,0],[1,-1],[1,0]];const r=[];for(const[a,b]of d){const ni=i+a,nc=c+b;if(ni>=0&&ni<ROWS&&nc>=0&&nc<colsOf(ni))r.push([ni,nc])}return r}
/* level generation */
const PAT=[
 (r,c,n)=>true,
 (r,c,n)=>r%2===0||c%3!==0,
 (r,c,n)=>Math.abs(c-4.5)<=(n-r)*5/n+.5,
 (r,c,n)=>Math.abs(c-4.5)<=Math.abs(r-(n-1)/2)*5/((n)/2)+1,
 (r,c,n)=>Math.abs(c-4.5)+Math.abs(r-(n-1)/2)*1.3<=5.2,
 (r,c,n)=>r<2||c%3!==2,
 (r,c,n)=>r<2||c<2||c>7||r>n-3,
 (r,c,n)=>r<1||(c+r*2)%5!==0,
 (r,c,n)=>{const d=Math.hypot(c-4.5,(r-n/2)*1.2);return r<2||(Math.floor(d)%2===0&&d<6)},
 (r,c,n)=>true];
const PNAME=['Classic','Stripes','Funnel','Hourglass','Diamond','Columns','Frame','Zigzag','Rings','Scatter'];
function build(L){
 const rn=rng(L*7919+13);emptyGrid();off=0;
 colorsN=L<4?3:L<12?4:L<30?5:6;
 const n=Math.min(11,4+Math.floor((L-1)/6)),p=PAT[(L-1)%10];
 const stoneP=L<6?0:Math.min(.16,(L-5)*.004);
 for(let i=0;i<n;i++)for(let c=0;c<colsOf(i);c++){
  let on=i===0||p(i,c,n);if((L-1)%10===9&&i>0)on=rn()<.72;if(!on)continue;
  let col;const l=c>0?grid[i][c-1]:E;const up=i>0&&c<COLS?grid[i-1][c]:E;
  if(l>=0&&l<STONE&&rn()<.38)col=l;else if(up>=0&&up<STONE&&rn()<.25)col=up;else col=Math.floor(rn()*colorsN);
  grid[i][c]=(i>0&&rn()<stoneP)?STONE:col}
 floatCheck(true);
 let cnt=0;for(const r of grid)for(const v of r)if(v>=0&&v<STONE)cnt++;
 const f=.72-.27*(L-1)/59;shots=Math.ceil(cnt*f)+8;shots0=shots;
 dropEvery=L<8?0:Math.max(4,7-Math.floor(L/15));
 return PNAME[(L-1)%10]}
function present(){const s=new Set();for(const r of grid)for(const v of r)if(v>=0&&v<STONE)s.add(v);return[...s]}
function randColor(){const p=present();return p.length?p[Math.floor(Math.random()*p.length)]:0}
function mkBubble(){shotNo++;if(level>=3&&shotNo%10===0)return{rb:true,c:0};return{c:randColor()}}
function floatCheck(silent){
 const seen=new Set(),st=[];for(let c=0;c<colsOf(0);c++)if(grid[0][c]!==E){seen.add(c);st.push([0,c])}
 while(st.length){const[i,c]=st.pop();for(const[a,b]of nbrs(i,c)){const k=a*20+b;if(grid[a][b]!==E&&!seen.has(k)){seen.add(k);st.push([a,b])}}}
 let n=0;for(let i=0;i<ROWS;i++)for(let c=0;c<colsOf(i);c++){if(grid[i][c]!==E&&!seen.has(i*20+c)){if(!silent)falls.push({x:cx(i,c),y:cy(i),vx:rnd(-60,60),vy:rnd(-250,-80),c:grid[i][c],d:n*.03});sfxFall(n);grid[i][c]=E;n++}}
 return n}
function sfxFall(n){if(n<8)sfx.fall(n)}
/* flow */
function startLevel(L){level=L;score=0;streak=0;miss=0;shotNo=0;usedRevive=0;parts=[];falls=[];pops=[];rings=[];fly=null;held=null;
 build(L);cur=mkBubble();nxt=mkBubble();state='play';hideAll();updHud();
 bigToast('Level '+L+' - '+PNAME[(L-1)%10]);window.KroszPlaygama?.gameplayStart()}
function hideAll(){['start','levels','end'].forEach(i=>$(i).classList.remove('show'))}
function updHud(){$('lvl').textContent=level;$('score').textContent=score;$('shots').textContent=shots;
 const s=starsNow();$('starv').textContent='★'.repeat(s)+'☆'.repeat(3-s)}
function starsNow(){const r=shots/shots0;return r>=.3?3:r>=.12?2:1}
function bigToast(s){const t=$('toast');t.textContent=s;t.classList.remove('on');void t.offsetWidth;t.classList.add('on')}
function total(){let n=0;for(const r of grid)for(const v of r)if(v!==E)n++;return n}
function win(){state='win';const s=starsNow();prog.stars[level]=Math.max(prog.stars[level]||0,s);if(level<MAXL)prog.unlocked=Math.max(prog.unlocked,level+1);saveProg();
 sfx.win();window.KroszPlaygama?.gameplayStop();
 $('etitle').textContent='Level '+level+' Complete!';$('estars').textContent='★'.repeat(s)+'☆'.repeat(3-s);
 $('etext').textContent='Score '+score+(level>=MAXL?' - You finished all 60 levels!':'');$('reviveBtn').style.display='none';
 $('primary').style.display='';$('primary').dataset.action=level>=MAXL?'levels':'next';$('primary').textContent=level>=MAXL?'LEVELS':'NEXT LEVEL';
 $('end').classList.add('show')}
function lose(why){if(state!=='play')return;state='lose';sfx.lose();window.KroszPlaygama?.gameplayStop();
 $('etitle').textContent=why==='shots'?'Out of Bubbles!':'Bubbles Reached the Bottom!';$('estars').textContent='';$('etext').textContent='Score '+score;
 $('reviveBtn').style.display='';$('primary').style.display='none';$('end').classList.add('show')}
/* shooting */
function shoot(){if(state!=='play'||fly||!cur||shots<=0)return;
 const sp=900;fly={x:W/2,y:SHY,vx:Math.cos(aim)*sp,vy:Math.sin(aim)*sp,b:cur,trail:[]};shots--;sfx.shoot();if(cur.fire)sfx.fire();
 if(cur.fire&&held){cur=held;held=null}else{cur=nxt;nxt=mkBubble()}updHud()}
function swap(){if(state!=='play'||fly)return;if(cur.fire)return;const t=cur;cur=nxt;nxt=t;sfx.swap()}
function stepFly(dt){
 const f=fly,dist=Math.hypot(f.vx,f.vy)*dt,n=Math.ceil(dist/5);
 for(let s=0;s<n;s++){f.x+=f.vx*dt/n;f.y+=f.vy*dt/n;
  if(f.x<R){f.x=R;f.vx=Math.abs(f.vx);sfx.bounce()}if(f.x>W-R){f.x=W-R;f.vx=-Math.abs(f.vx);sfx.bounce()}
  let hit=f.y<=R;
  if(!hit){const i0=Math.max(0,Math.round((f.y-R)/RH)-2),i1=Math.min(ROWS-1,i0+4);
   for(let i=i0;i<=i1&&!hit;i++)for(let c=0;c<colsOf(i);c++){if(grid[i][c]!==E){const dx=cx(i,c)-f.x,dy=cy(i)-f.y;if(dx*dx+dy*dy<(R*1.85)*(R*1.85)){hit=true;break}}}}
  if(hit){land(f);fly=null;return}}
 f.trail.push([f.x,f.y]);if(f.trail.length>12)f.trail.shift();
 if(f.b.fire&&Math.random()<.8)parts.push({x:f.x,y:f.y,vx:rnd(-40,40),vy:rnd(-40,40),l:.4,L:.4,c:Math.random()<.5?'#ffb23d':'#ff4d2d',s:rnd(3,7)})}
function snap(x,y){let best=null,bd=1e9;const i0=Math.max(0,Math.round((y-R)/RH)-2),i1=Math.min(ROWS-1,i0+4);
 for(let i=i0;i<=i1;i++)for(let c=0;c<colsOf(i);c++){if(grid[i][c]!==E)continue;const d=(cx(i,c)-x)**2+(cy(i)-y)**2;if(d<bd){bd=d;best=[i,c]}}return best}
function burstAt(x,y,c,n,sp){const col=c===STONE?'#aab':c<0?'#fff':COL[c][0];for(let i=0;i<n;i++){const a=Math.random()*6.28,s=rnd(.3,1)*sp;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rnd(.3,.7),L:.7,c:col,s:rnd(2,4.5)})}rings.push({x,y,r:R*.6,l:.3,c:col})}
function popCell(i,c,pts){const v=grid[i][c];if(v===E)return 0;grid[i][c]=E;burstAt(cx(i,c),cy(i),v,8,200);return 1}
function popup(x,y,s,col){pops.push({x,y,s,l:1,c:col||'#fff'})}
function land(f){
 const b=f.b;
 if(b.fire){sfx.boom();shake=12;let n=0;const x=f.x,y=f.y;
  for(let i=0;i<ROWS;i++)for(let c=0;c<colsOf(i);c++)if(grid[i][c]!==E&&Math.hypot(cx(i,c)-x,cy(i)-y)<=4.2*R)n+=popCell(i,c);
  for(let k=0;k<40;k++)parts.push({x,y,vx:rnd(-500,500),vy:rnd(-500,500),l:.8,L:.8,c:Math.random()<.5?'#ffcf3d':'#ff5a2d',s:rnd(3,8)});
  rings.push({x,y,r:R,l:.5,c:'#ffb23d',big:1});
  const fl=floatCheck();const pts=n*20+fl*40;score+=pts;streak++;popup(x,y,'+'+pts,'#ffd93d');if(fl)popup(x,y+22,'DROP BONUS!','#8ff');afterShot(true);return}
 const p=snap(f.x,f.y);if(!p){afterShot(false);return}
 const[i,c]=p;let col=b.c;
 if(b.rb){/* rainbow: pick neighbor colour giving biggest group */
  let bestC=-1,bs=0;const cand=new Set();for(const[a,d]of nbrs(i,c)){const v=grid[a][d];if(v>=0&&v<STONE)cand.add(v)}
  for(const k of cand){grid[i][c]=k;const g=group(i,c,k).length;if(g>bs){bs=g;bestC=k}}
  col=bestC>=0?bestC:randColor();grid[i][c]=E;rings.push({x:cx(i,c),y:cy(i),r:R,l:.4,c:'#fff',big:1})}
 grid[i][c]=col;sfx.stick();
 const g=group(i,c,col);let popped=0,fl=0;
 if(g.length>=3){streak++;const mult=Math.min(streak,8);
  g.forEach(([a,d],k)=>{popped+=popCell(a,d)});sfx.pop(Math.min(streak,10));
  fl=floatCheck();let pts=popped*10*mult+fl*30*mult;score+=pts;miss=0;
  popup(cx(i,c),cy(i),'+'+pts,'#fff');
  if(fl)popup(cx(i,c),cy(i)+24,'DROP x'+fl+'!','#8ff');
  if(streak>=2)bigToast('COMBO x'+mult+'!');if(popped>=6)shake=6}
 else{streak=0;miss++;if(i>=LIM){grid[i][c]=col}}
 afterShot(false)}
function group(i,c,k){const seen=new Set([i*20+c]),st=[[i,c]],out=[];while(st.length){const[a,b]=st.pop();out.push([a,b]);for(const[x,y]of nbrs(a,b)){const v=grid[x][y];const key=x*20+y;if(!seen.has(key)&&v===k){seen.add(key);st.push([x,y])}}}return out}
function afterShot(){
 updHud();
 if(dropEvery&&miss>=dropEvery){miss=0;ceilingDrop()}
 delayT=.45;delayFn=resolve}
function ceilingDrop(){const pc=present().length?present():[0];const row=new Array(COLS).fill(E);off^=1;const n=colsOf(0);for(let c=0;c<n;c++)row[c]=pc[Math.floor(Math.random()*pc.length)];grid.pop();grid.unshift(row);shake=8;tone(150,.3,'sawtooth',.12,.5);bigToast('Ceiling drops!')}
function resolve(){
 if(state!=='play')return;
 let low=false;for(let i=LIM;i<ROWS;i++)for(let c=0;c<COLS;c++)if(grid[i][c]!==E)low=true;
 if(total()===0){win();return}
 if(low){lose('bottom');return}
 if(!present().length&&total()>0){/* only stones left: they all hang from ceiling - clear them */for(let i=0;i<ROWS;i++)for(let c=0;c<COLS;c++)popCell(i,c);delayT=.5;delayFn=resolve;return}
 if(shots<=0&&!fly)lose('shots')}
/* rewards */
function grant(id){
 if(state==='menu'||state==='levels')return;
 if(id==='plus_5_bubbles'){if(state!=='play'&&state!=='lose')return;shots+=5;updHud();bigToast('+5 BUBBLES!');if(state==='lose')resume()}
 else if(id==='rainbow_fireball'){if(state!=='play')return;if(!cur.fire){held=cur;cur={fire:true,c:0}}if(shots<=0)shots=1;updHud();bigToast('RAINBOW FIREBALL!')}
 else if(id==='revive'){if(state!=='play'&&state!=='lose')return;
  const rowsOcc=[];for(let i=0;i<ROWS;i++)if(grid[i].some(v=>v!==E))rowsOcc.push(i);
  rowsOcc.slice(-2).forEach(i=>{for(let c=0;c<COLS;c++)popCell(i,c)});floatCheck();
  shots+=6;shake=8;updHud();bigToast('REVIVED! +6 BUBBLES');if(state==='lose')resume()}
 sfx.rw()}
function resume(){state='play';miss=0;$('end').classList.remove('show');window.KroszPlaygama?.gameplayStart();if(!cur)cur=mkBubble();delayT=.3;delayFn=resolve;updHud()}
/* ui events */
function showLevels(){
 const g=$('grid');g.innerHTML='';
 for(let L=1;L<=MAXL;L++){const b=document.createElement('button');const st=prog.stars[L]||0;b.innerHTML=L+'<small>'+(st?'★'.repeat(st)+'☆'.repeat(3-st):'&nbsp;')+'</small>';
  if(L>prog.unlocked)b.className='lock';else{if(L===prog.unlocked)b.className='cur';b.dataset.level=L}g.appendChild(b)}
 hideAll();$('levels').classList.add('show');if(state==='play'){window.KroszPlaygama?.gameplayStop();state='menu2'}}
document.addEventListener('click',e=>{
 const rb=e.target.closest('[data-reward]');
 if(rb){const id=rb.dataset.reward;if(rb.classList.contains('busy')||(state!=='play'&&state!=='lose'))return;rb.classList.add('busy');
  const KP=window.KroszPlaygama;const p=KP?KP.showRewarded(id):Promise.resolve(true);
  Promise.resolve(p).then(ok=>{if(ok)grant(id)}).catch(()=>{}).then(()=>rb.classList.remove('busy'));return}
 const lv=e.target.closest('[data-level]');if(lv){ac()&&ac().resume&&ac().resume();startLevel(+lv.dataset.level);return}
 const a=e.target.closest('[data-action]');if(!a)return;const act=a.dataset.action;
 const A=ac();if(A&&A.resume)A.resume();
 if(act==='start')startLevel(Math.min(prog.unlocked,MAXL));
 else if(act==='levels')showLevels();
 else if(act==='closelevels'){hideAll();if(state==='menu2'){state='play';window.KroszPlaygama?.gameplayStart()}else $('start').classList.add('show')}
 else if(act==='retry'){const k=window.KroszPlaygama;const go=()=>startLevel(level);if(state==='lose'&&k)Promise.resolve(k.showInterstitial('game_over')).then(go,go);else go()}
 else if(act==='next'){const k=window.KroszPlaygama;const go=()=>startLevel(Math.min(level+1,MAXL));if(k)Promise.resolve(k.showInterstitial('level_complete')).then(go,go);else go()}
});
$('menuBtn').onclick=()=>{if(state==='play'||state==='menu2')showLevels()};
$('mute').onclick=()=>{muted=!muted;localStorage.setItem('bp_mute',muted?'1':'0');$('mute').style.opacity=muted?.4:1};$('mute').style.opacity=muted?.4:1;
function pt(e){const r=cv.getBoundingClientRect();return[((e.clientX-r.left)-ox)/S,((e.clientY-r.top)-oy)/S]}
function setAim(e){const[x,y]=pt(e);let a=Math.atan2(y-SHY,x-W/2);if(a>-.12&&a<=Math.PI/2)a=-.12;if(a<-Math.PI+.12||a>Math.PI/2)a=-Math.PI+.12;aim=a}
cv.addEventListener('pointerdown',e=>{const[x,y]=pt(e);swapHit=Math.hypot(x-(W/2-64),y-(SHY+4))<26;if(!swapHit)setAim(e)});
cv.addEventListener('pointermove',e=>{if(!swapHit)setAim(e)});
cv.addEventListener('pointerup',e=>{if(swapHit){swapHit=false;swap();return}setAim(e);shoot()});
addEventListener('keydown',e=>{if(e.key==='ArrowLeft')aim=Math.max(-Math.PI+.12,aim-.05);else if(e.key==='ArrowRight')aim=Math.min(-.12,aim+.05);else if(e.key===' '||e.key==='Enter'||e.key==='ArrowUp'){if(e.key===' ')swap();else shoot();e.preventDefault()}else if(e.key==='s'||e.key==='S')swap();else if(e.key==='ArrowDown'){shoot();e.preventDefault()}});
addEventListener('krosz:pause',()=>{paused=true;try{ac()&&ac().suspend()}catch(e){}});
addEventListener('krosz:resume',()=>{paused=false;last=performance.now();try{ac()&&!muted&&ac().resume()}catch(e){}});
/* render */
function resize(){const r=cv.parentElement.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);CW=r.width;CH=r.height;cv.width=CW*dpr;cv.height=CH*dpr;S=Math.min(CW/(W+16),CH/H);ox=(CW-W*S)/2;oy=(CH-H*S)/2}
addEventListener('resize',resize);
function bubble(c,x,y,r,t){
 const k=c.k;r=Math.max(r,1.5);
 if(k==='rb'){const g=ctx.createLinearGradient(x-r,y-r,x+r,y+r);const o=(t*.4)%1;['#ff4d6d','#ffd93d','#4dff88','#4dabff','#b36bff','#ff4d6d'].forEach((s,i)=>g.addColorStop(Math.min(1,Math.max(0,(i/5+o)%1)),s));
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
 else if(k==='fire'){const g=ctx.createRadialGradient(x,y,2,x,y,r*1.3);g.addColorStop(0,'#fff');g.addColorStop(.4,'#ffd93d');g.addColorStop(1,'#ff4d2d');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*(1.05+.08*Math.sin(t*20)),0,7);ctx.fill()}
 else if(k==='stone'){const g=ctx.createRadialGradient(x-r*.3,y-r*.3,1,x,y,r);g.addColorStop(0,'#b9bfd0');g.addColorStop(1,'#4f566c');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
  ctx.strokeStyle='rgba(20,20,40,.5)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x-r*.5,y-r*.2);ctx.lineTo(x-r*.1,y+r*.1);ctx.lineTo(x-r*.2,y+r*.5);ctx.moveTo(x-r*.1,y+r*.1);ctx.lineTo(x+r*.4,y-r*.1);ctx.stroke()}
 else{const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.25,COL[c.v][0]);g.addColorStop(1,COL[c.v][1]);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
 ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(x,y,r-.6,0,7);ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.65)';ctx.beginPath();ctx.ellipse(x-r*.35,y-r*.45,r*.28,r*.14,-.7,0,7);ctx.fill();
 ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(x+r*.3,y+r*.4,r*.12,0,7);ctx.fill()}
const spec=v=>v===STONE?{k:'stone'}:{k:'c',v};
const bspec=b=>b.fire?{k:'fire'}:b.rb?{k:'rb'}:{k:'c',v:b.c};
function traj(){const pts=[];let x=W/2,y=SHY,vx=Math.cos(aim),vy=Math.sin(aim),bounces=0,acc=0;
 for(let s=0;s<1500;s++){x+=vx*4;y+=vy*4;if(x<R){x=R;vx=Math.abs(vx);bounces++}if(x>W-R){x=W-R;vx=-Math.abs(vx);bounces++}
  if(y<=R)break;let hit=false;const i0=Math.max(0,Math.round((y-R)/RH)-2),i1=Math.min(ROWS-1,i0+4);
  for(let i=i0;i<=i1&&!hit;i++)for(let c=0;c<colsOf(i);c++)if(grid[i][c]!==E&&(cx(i,c)-x)**2+(cy(i)-y)**2<(R*1.85)**2){hit=true;break}
  if(hit)break;acc+=4;if(acc>=16){acc=0;pts.push([x,y])}}
 return{pts,end:[x,y]}}
let T=0;
function render(now){
 T=now/1000;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,CW,CH);
 const sh=shake?rnd(-shake,shake)*.4:0;ctx.translate(ox+sh,oy+sh);ctx.scale(S,S);
 const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'rgba(255,255,255,.16)');bg.addColorStop(1,'rgba(255,255,255,.04)');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(-4,0,4,H);ctx.fillRect(W,0,4,H);ctx.fillStyle='#8fd0ff';ctx.fillRect(0,-4,W,4);
 const ly=cy(LIM)-R;ctx.save();ctx.setLineDash([8,7]);ctx.strokeStyle=miss>=dropEvery-1&&dropEvery?`rgba(255,80,80,${.6+.4*Math.sin(T*10)})`:'rgba(255,120,120,.5)';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(0,ly);ctx.lineTo(W,ly);ctx.stroke();ctx.restore();
 if(state==='play'||state==='lose'||state==='win'||state==='menu2'){
  for(let i=0;i<ROWS;i++)for(let c=0;c<colsOf(i);c++){const v=grid[i][c];if(v!==E)bubble(spec(v),cx(i,c),cy(i),R-.5,T)}
 }
 for(const r of rings){ctx.globalAlpha=Math.max(0,r.l*3);ctx.strokeStyle=r.c;ctx.lineWidth=3;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,7);ctx.stroke()}ctx.globalAlpha=1;
 for(const f of falls){if(f.d>0)continue;ctx.globalAlpha=Math.max(0,1-Math.max(0,f.y-H+40)/60);bubble(spec(f.c),f.x,f.y,R-.5,T)}ctx.globalAlpha=1;
 if(state==='play'&&!fly&&cur&&shots>0){const t=traj();ctx.fillStyle='rgba(255,255,255,.85)';t.pts.forEach(([x,y],i)=>{ctx.globalAlpha=Math.max(.25,1-i/60);ctx.beginPath();ctx.arc(x,y,2.8,0,7);ctx.fill()});ctx.globalAlpha=.35;ctx.beginPath();ctx.arc(t.end[0],t.end[1],R-2,0,7);ctx.stroke();ctx.globalAlpha=1}
 /* shooter */
 ctx.save();ctx.translate(W/2,SHY);ctx.fillStyle='#223c91';ctx.beginPath();ctx.arc(0,6,30,0,7);ctx.fill();ctx.strokeStyle='#8fd0ff';ctx.lineWidth=3;ctx.stroke();
 ctx.rotate(aim+Math.PI/2);ctx.fillStyle='#ffd93d';ctx.beginPath();ctx.moveTo(-7,-14);ctx.lineTo(0,-40);ctx.lineTo(7,-14);ctx.fill();ctx.restore();
 if(cur&&(state==='play'||state==='lose')&&!fly)bubble(bspec(cur),W/2,SHY,R,T);
 if(nxt&&state==='play'){ctx.globalAlpha=.9;bubble(bspec(nxt),W/2-64,SHY+4,R*.7,T);ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText('SWAP',W/2-64,SHY+30)}
 ctx.fillStyle='#fff';ctx.font='bold 14px sans-serif';ctx.textAlign='left';
 if(dropEvery&&state==='play'){ctx.textAlign='right';ctx.fillStyle='rgba(255,255,255,.8)';ctx.fillText('Ceiling drop: '+Math.max(0,dropEvery-miss),W-6,SHY+30)}
 if(fly){for(let i=0;i<fly.trail.length;i++){ctx.globalAlpha=i/fly.trail.length*.4;bubble(bspec(fly.b),fly.trail[i][0],fly.trail[i][1],R*.8*(i/fly.trail.length),T)}ctx.globalAlpha=1;bubble(bspec(fly.b),fly.x,fly.y,R,T)}
 for(const p of parts){ctx.globalAlpha=Math.max(0,p.l/p.L);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,7);ctx.fill()}ctx.globalAlpha=1;
 ctx.textAlign='center';ctx.font='bold 20px Trebuchet MS,sans-serif';
 for(const p of pops){ctx.globalAlpha=Math.min(1,p.l*1.5);ctx.fillStyle='#000';ctx.fillText(p.s,p.x+1,p.y+2);ctx.fillStyle=p.c;ctx.fillText(p.s,p.x,p.y)}ctx.globalAlpha=1}
let last=performance.now();
function update(dt){
 if(fly)stepFly(dt);
 if(delayT>0){delayT-=dt;if(delayT<=0&&delayFn){const f=delayFn;delayFn=null;f()}}
 for(const p of parts){p.vy+=350*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}parts=parts.filter(p=>p.l>0);
 for(const f of falls){if(f.d>0){f.d-=dt;continue}f.vy+=1400*dt;f.x+=f.vx*dt;f.y+=f.vy*dt}falls=falls.filter(f=>f.y<H+40);
 for(const r of rings){r.l-=dt;r.r+=dt*(r.big?260:90)}rings=rings.filter(r=>r.l>0);
 for(const p of pops){p.l-=dt*.9;p.y-=35*dt}pops=pops.filter(p=>p.l>0);
 shake=Math.max(0,shake-dt*30)}
function loop(now){requestAnimationFrame(loop);let dt=(now-last)/1000;last=now;if(dt>.05)dt=.05;if(!paused)update(dt);render(now)}
resize();emptyGrid();updHud();requestAnimationFrame(loop);
window.__bp={get state(){return state},get grid(){return grid},get shots(){return shots},get level(){return level},grant,startLevel,shoot,set aim(a){aim=a},total,get fly(){return fly},get cur(){return cur}};
})();
