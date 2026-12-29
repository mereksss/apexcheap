/* Loose coins and shards that fall, bounce, roll and pile up. Used on the custom build stage and inside each amount card.
   Every piece is real to the others: it lands on the headline, on the floor and on the pieces under it, and a pointer pushes it aside.
   Coins and Exotic Shards are drawn from 36 turned views of their 3D models, Mythic Shards from the crystals of theirs. */
window.AC_PILE=(()=>{
"use strict";
const V="?v=470",A=matchMedia("(max-width:1020px)").matches?"./assets/build-m/":"./assets/build/",N=36,CELL=160;
const img=s=>{const i=new Image();i.decoding="async";i.src=A+s+V;i.decode&&i.decode().then(()=>{i.ok=true;all.forEach(p=>p.wake())}).catch(()=>{});i.onload=()=>{i.ok=true;all.forEach(p=>p.wake())};return i};
const all=new Set();let art=null;
const load=()=>art||(art={coin:img("coins.webp"),exo:img("exotics.webp"),shard:[1,2,3,4,5].map(k=>img(`shard-${k}.webp`))});
/* the crystals: length and half width for a piece of size 1 */
const LEN=[4.5,4.1,4.3,3.2,2.9],HW=[.36,.34,.36,.28,.28];
const area=t=>t==="shard"?2.5:2,cl=(x,a,b)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+Math.random()*(b-a);
const dark=(()=>{let c;return()=>{if(c)return c;c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),r=g.createRadialGradient(32,32,8,32,32,32);r.addColorStop(0,"rgba(3,4,8,.62)");r.addColorStop(.6,"rgba(3,4,8,.34)");r.addColorStop(1,"rgba(3,4,8,0)");g.fillStyle=r;g.fillRect(0,0,64,64);return c}})();

/* ---------- sound, off until the visitor turns it on ---------- */
const snd=(()=>{let ctx=null,out=null,on=false,B={},last=0;
 const ring=(f,parts,d,click)=>{const sr=ctx.sampleRate,n=Math.floor(sr*d*3),b=ctx.createBuffer(1,n,sr),x=b.getChannelData(0);for(const[m,g,k]of parts){const w=2*Math.PI*f*m/sr,dd=d*k*sr,ph=Math.random()*6;for(let i=0;i<n;i++)x[i]+=g*Math.sin(w*i+ph)*Math.exp(-i/dd)}for(let i=0;i<n;i++){x[i]*=Math.min(1,i/(sr*.0008));if(i<sr*.004)x[i]+=click*(Math.random()*2-1)*(1-i/(sr*.004))}return b};
 function start(){if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;ctx=new C();const c=ctx.createDynamicsCompressor();c.threshold.value=-20;c.ratio.value=8;out=ctx.createGain();out.gain.value=.5;out.connect(c);c.connect(ctx.destination);
   B.coin=[3150,3480,3720,4100].map(f=>ring(f,[[1,.5,1],[1.47,.34,.7],[2.09,.22,.5],[2.56,.12,.35]],.075,.10));B.shard=[1720,1960,2240,2600].map(f=>ring(f,[[1,.5,1],[2.32,.22,.6],[4.25,.1,.3]],.06,.16));B.exo=[1180,1320,1480,1660].map(f=>ring(f,[[1,.6,1],[2.0,.24,.7],[3.01,.1,.4]],.085,.05))}ctx.resume();return true}
 return{get on(){return on},toggle(v){on=v&&start();return on},hit(t,s,pan){if(!on||!ctx||ctx.state!=="running")return;const now=ctx.currentTime;if(now-last<.018)return;last=now;const b=B[t],n=ctx.createBufferSource();n.buffer=b[Math.random()*b.length|0];n.playbackRate.value=rnd(.93,1.08);const g=ctx.createGain();g.gain.value=cl(s,.03,1)*.42;n.connect(g);if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=cl(pan,-1,1)*.6;g.connect(p);p.connect(out)}else g.connect(out);n.start()}}})();

function make(cv,{still=false,host=cv.parentElement,cup=false,origin=null,floors=null,onPour=null}={}){
 load();const g=cv.getContext("2d");let W=0,H=0,dpr=1,U=12,Ut=12,bodies=[],kinds=new Map(),boxes=[],seen=true,busy=0,T=0,acc=0,dead=false,ptr=null,odd=0,quiet=0,room=200,phase=Math.random()*6;
 const P=()=>{const o=[];for(const b of bodies)if(!b.out)for(const p of b.p)o.push(p);return o};
 function size(){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth||r.width,h=cv.clientHeight||r.height;if(!w||!h)return false;if(w!==W||h!==H||d!==dpr){const kx=W?w/W:1,dy=H?h-H:0;for(const b of bodies)for(const p of b.p){p.x*=kx;p.y+=dy;p.px=p.x;p.py=p.y}W=w;H=h;dpr=d;cv.width=Math.round(w*d);cv.height=Math.round(h*d);if(floors)boxes=floors();busy=1}return true}
 /* how big one piece is: many pieces are smaller, so a full amount fills the space and never hides everything */
 function fit(){let a=0;for(const k of kinds.values())a+=k.n*area(k.t)*k.m*k.m;if(!a)return;Ut=cup?Math.min(Math.sqrt(W*H*.72/room),Math.min(W,H)*.105):cl(Math.sqrt(W*H*.17/a),Math.min(W,H)*.024,Math.min(W,H)*.05);if(!bodies.length)U=Ut}
 function born(k,at){const i=k.made++,t=k.t,s=t==="shard"?i%5:0,sz=k.m*(t==="shard"?rnd(.92,1.08):1),b={k,t,s,sz,g:still?1:.35,a:t==="coin"?rnd(-.5,.5):rnd(-.6,.6),sp:rnd(-3,3),th:rnd(0,N),tv:rnd(22,46)*(Math.random()<.5?-1:1),rest:18+(Math.random()<.3?rnd(-13,13):rnd(-8,9)),hit:0,out:0,p:[],look:0,z:Math.random()};
  let[x,y,vx,vy]=at;if(t==="shard"){const L=LEN[s]*U*sz*.5-HW[s]*U,a=rnd(0,6.28);for(const m of[-1,0,1])b.p.push({x:x+Math.cos(a)*L*m,y:y+Math.sin(a)*L*m,vx:vx,vy:vy,b,c:0})}else b.p.push({x,y,vx,vy,b,c:0});for(const p of b.p){p.px=p.x;p.py=p.y;p.r=1}if(sz>1.2){const i=bodies.findIndex(q=>q.sz<sz);bodies.splice(i<0?bodies.length:i,0,b)}else bodies.push(b);b.w=sz*sz;return b}
 const mouth=()=>{const o=origin&&origin.at&&0;return cup?[W*(.5+.3*Math.sin(T*5.2+phase))+rnd(-4,4),-U*2,rnd(-30,30),H*.7]:null};
 function spawn(k){let at=k.at&&k.at.length?null:mouth();if(!at){const c=k.at&&k.at.shift();if(c){const b=born(k,[c[0]+rnd(-3,3),c[1],c[2]?rnd(-.4,.4)*W:rnd(-.05,.05)*W,-H*(c[2]?rnd(.25,.7):.3)]);b.g=.2;b.hit=0;return}const o=origin?origin(k.of):null;at=o?[o[0]+rnd(-6,6),o[1],rnd(-.62,.62)*W,-H*rnd(.55,1.25)]:[W*rnd(.3,.7),-U*2,rnd(-60,60),H*.4]}born(k,at)}
 function step(h,L){const G=H*(cup?5.2:3.7)*(cup?Math.min(1,260/H)+.15:1),n=L.length;
  for(const p of L){const b=p.b;p.r=(b.t==="shard"?HW[b.s]*.92:b.t==="exo"?.76:.73)*U*b.sz*b.g;p.px=p.x;p.py=p.y;p.vy+=G*h;p.x+=p.vx*h;p.y+=p.vy*h;p.c=0;p.n=null}
  for(let i=1;i<n;i++){const p=L[i];let j=i-1;while(j>=0&&L[j].x>p.x){L[j+1]=L[j];j--}L[j+1]=p}
  const C=[],touch=(p,nx,ny,o,mu,first)=>{const cap=Math.min(o,p.r*.45);p.x+=nx*cap;p.y+=ny*cap;const tx=-ny,ty=nx,d=(p.x-p.px)*tx+(p.y-p.py)*ty,f=cl(d,-mu*(o+.02),mu*(o+.02));p.x-=tx*f;p.y-=ty*f;p.c++;if(first)C.push([p,null,nx,ny,p.vx*nx+p.vy*ny])};
  for(let it=0;it<2;it++){
   for(const b of bodies)if(b.t==="shard"&&!b.out){const D=(LEN[b.s]*.5-HW[b.s])*U*b.sz*b.g,[p,q,r]=b.p;for(const[u,v,d]of[[p,q,D],[q,r,D],[p,r,D*2]]){const dx=v.x-u.x,dy=v.y-u.y,l=Math.hypot(dx,dy)||1e-3,e=(l-d)/l*.5;u.x+=dx*e;u.y+=dy*e;v.x-=dx*e;v.y-=dy*e}}
   for(let i=0;i<n;i++){const p=L[i],far=p.x+p.r+U*1.2;for(let j=i+1;j<n;j++){const q=L[j];if(q.x>far)break;if(q.b===p.b)continue;const dx=q.x-p.x,dy=q.y-p.y,s=p.r+q.r;if(dx*dx+dy*dy>=s*s)continue;const l=Math.hypot(dx,dy)||1e-3,nx=dx/l,ny=dy/l,o=Math.min(s-l,s*.22)*.5,wp=2*q.b.w/(p.b.w+q.b.w),wq=2-wp;
     p.x-=nx*o*wp;p.y-=ny*o*wp;q.x+=nx*o*wq;q.y+=ny*o*wq;const tx=-ny,ty=nx,rt=((q.x-q.px)-(p.x-p.px))*tx+((q.y-q.py)-(p.y-p.py))*ty,f=cl(rt,-.5*o,.5*o)*.5;p.x+=tx*f;p.y+=ty*f;q.x-=tx*f;q.y-=ty*f;p.c++;q.c++;if(!it)C.push([p,q,nx,ny,(q.vx-p.vx)*nx+(q.vy-p.vy)*ny])}}
   for(const p of L){if(p.x<p.r)touch(p,1,0,p.r-p.x,.3,!it);else if(p.x>W-p.r)touch(p,-1,0,p.x-W+p.r,.3,!it);if(p.y>H-p.r)touch(p,0,-1,p.y-H+p.r,.55,!it);
    for(const[x0,y0,x1,y1]of boxes){const cx=cl(p.x,x0,x1),cy=cl(p.y,y0,y1);let dx=p.x-cx,dy=p.y-cy;const d2=dx*dx+dy*dy;if(d2>=p.r*p.r)continue;if(d2<1e-6){touch(p,0,-1,Math.min(p.y-y0+p.r,p.r*.45),.4,!it);continue}const l=Math.sqrt(d2);touch(p,dx/l,dy/l,p.r-l,.55,!it)}}}
  const M=H*4.5;for(const p of L){p.vx=cl((p.x-p.px)/h,-M,M);p.vy=cl((p.y-p.py)/h,-M,M)}
  for(const[p,q,nx,ny,v0]of C){const lim=H*.16;if(!q){if(v0>-lim)continue;const v=p.vx*nx+p.vy*ny,w=-v0*(p.b.t==="shard"?.24:.36)-v;if(w>0){p.vx+=nx*w;p.vy+=ny*w}hit(p,-v0)}else{if(v0>-lim)continue;const v=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny,w=(-v0*.26-v)*.5;if(w>0){p.vx-=nx*w;p.vy-=ny*w;q.vx+=nx*w;q.vy+=ny*w}hit(Math.abs(p.vy)>Math.abs(q.vy)?p:q,-v0)}}
  let live=0;const lazy=H*.03,tire=quiet>1?Math.min(.35,(quiet-1)*.12):0;for(const p of L){if(p.c){const v=Math.hypot(p.vx,p.vy);if(v<lazy){p.x=p.px+(p.x-p.px)*.25;p.y=p.py+(p.y-p.py)*.25;p.vx=p.vy=0}else{const f=1-1.6*h-tire;p.vx*=f;p.vy*=f;live++}}else live++}return live}
 let beat=0;const hit=(p,v)=>{if(!p.b.hit)p.b.hit=1;if(v>H*.45&&T-beat>.012){beat=T;snd.hit(p.b.t,Math.pow(cl(v/(H*2.4),0,1),1.4),p.x/W*2-1)}};
 function turn(b,dt){const p=b.p[1]||b.p[0];let c=0;for(const q of b.p)c+=q.c||0;b.g=Math.min(1,b.g+dt*4.5);
  if(b.t!=="shard"){if(c)b.sp+=(p.vx/(U*.8)-b.sp)*(1-Math.exp(-dt*9));b.a+=b.sp*dt;if(b.hit){b.tv*=Math.exp(-dt*5);const d=((b.rest-b.th)%N+N*1.5)%N-N/2;b.th+=b.tv*dt+d*(1-Math.exp(-dt*(c?8:1.5)))}else b.th+=b.tv*dt;b.moving=Math.abs(b.tv)>.4||Math.abs(((b.rest-b.th)%N+N*1.5)%N-N/2)>.06}
  let w=0;if(ptr&&ptr.on){const dx=ptr.x-p.x,dy=ptr.y-p.y,d=Math.hypot(dx,dy),R=U*7;if(d<R)w=(1-d/R)*cl(dy/U/2,-1,1)*5}b.look+=(w-b.look)*(1-Math.exp(-dt*9));if(Math.abs(b.look)>.05||Math.abs(w)>.05)return 1;return b.moving?1:0}
 function shape(b,x,y,s,al,blink){const u=U*b.sz*s;if(b.t==="shard"){const im=art.shard[b.s];if(!im.ok)return;const l=LEN[b.s]*u,w=l*im.naturalWidth/im.naturalHeight;g.setTransform(dpr,0,0,dpr,x*dpr,y*dpr);g.rotate(b.a);g.globalAlpha=al;g.drawImage(im,-w/2,-l/2,w,l);if(blink>0){g.globalCompositeOperation="lighter";g.globalAlpha=al*blink;g.drawImage(im,-w/2,-l/2,w,l);g.globalCompositeOperation="source-over"}return}
  const im=art[b.t];if(!im.ok)return;const f=((b.th+b.look)%N+N)%N,i=Math.floor(f),r=f-i,d=u*2.24;g.setTransform(dpr,0,0,dpr,x*dpr,y*dpr);g.rotate(b.a);const D=(k,a)=>{g.globalAlpha=al*a;g.drawImage(im,k%6*CELL,(k/6|0)*CELL,CELL,CELL,-d/2,-d/2,d,d)};if(r<.5){D(i,1);if(r>.04)D((i+1)%N,r)}else{D((i+1)%N,1);if(r<.96)D(i,1-r)}}
 function paint(){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);const sh=dark();
  for(const b of bodies){const c=b.p[1]||b.p[0];let x=c.x,y=c.y,s=b.g,al=1;if(b.t==="shard")b.a=Math.atan2(b.p[2].y-b.p[0].y,b.p[2].x-b.p[0].x)+Math.PI/2;
   if(b.out){const e=b.out,k=e*e*e,o=b.to;x+=(o[0]-x)*k+Math.sin(Math.PI*e)*b.side*U*3;y+=(o[1]-y)*k-Math.sin(Math.PI*Math.min(1,e*1.4))*U*1.2*(1-e);s*=1-.8*k;al=1-Math.pow(e,6)}
   const u=U*b.sz*s;g.globalAlpha=.85*al;if(b.t==="shard"){const l=LEN[b.s]*u;g.setTransform(dpr,0,0,dpr,(x+u*.12)*dpr,(y+u*.3)*dpr);g.rotate(b.a);g.drawImage(sh,-u*.75,-l*.58,u*1.5,l*1.16)}else{g.setTransform(dpr,0,0,dpr,x*dpr,(y+u*.24)*dpr);const c1=Math.abs(Math.sin(((b.th%N+N)%N+.5)*Math.PI/N));g.rotate(b.a);g.scale(1,.35+.65*c1);g.drawImage(sh,-u*1.42,-u*1.42,u*2.84,u*2.84)}
   shape(b,x,y,s,al,b.t==="shard"&&!still?.10+.16*Math.sin(T*1.7+b.z*20):b.t==="shard"?.1:0)}
  g.globalAlpha=1}
 /* the number of pieces asked for against the number in the room */
 function flow(dt){let more=0;for(const k of kinds.values()){if(k.hold>0){k.hold-=dt;more=1;continue}const live=bodies.filter(b=>b.k===k&&!b.out);let d=k.n-live.length;if(d>0){more=1;k.w=(k.w||0)+dt*cl(d*2.2,cup?22:16,cup?70:46);let c=0;while(k.w>=1&&d>0&&c<3){k.w--;d--;c++;spawn(k)}if(c&&onPour)onPour(k.of)}else{k.w=1;if(d<0){more=1;k.q=(k.q||0)+dt*cl(-d*3,16,140);if(k.q>=1){live.sort((a,b)=>a.p[0].y-b.p[0].y);let i=0;while(k.q>=1&&d<0){k.q--;d++;const b=live[i++],o=!cup&&origin?origin(k.of)||k.o:null;k.o=o||k.o;b.out=1e-3;b.side=rnd(-1,1);b.to=o||[W/2,-U*3]}}}}if(!k.n&&!bodies.some(b=>b.k===k))kinds.delete(k.key)}return more}
 function frame(dt){if(!size())return false;T+=dt;let act=flow(dt);if(Math.abs(Ut-U)>.02){U+=(Ut-U)*(1-Math.exp(-dt*5));act=1}
  for(const b of bodies)if(b.out){b.out+=dt*2.3;act=1}bodies=bodies.filter(b=>b.out<1);
  if(ptr&&ptr.on){const R=U*2.6;for(const b of bodies)if(!b.out)for(const p of b.p){const dx=p.x-ptr.x,dy=p.y-ptr.y,d=Math.hypot(dx,dy);if(d<R&&ptr.v>30){quiet=0;const k=(1-d/R);p.vx+=(ptr.vx*.55+dx/(d||1)*ptr.v*.35-p.vx*.3)*k*dt*22;p.vy+=(ptr.vy*.55+dy/(d||1)*ptr.v*.35-p.vy*.3)*k*dt*22;busy=1}}ptr.vx*=Math.exp(-dt*14);ptr.vy*=Math.exp(-dt*14);ptr.v=Math.hypot(ptr.vx,ptr.vy);if(ptr.v>5)act=1}
  quiet=act?0:quiet+dt;if(quiet>4.5)busy=0;if(act||busy>0){acc+=dt;const L=P();let live=0,k=0;while(acc>=1/60&&k<3){acc-=1/60;k++;for(let s=0;s<4;s++)live=step(1/240,L)}if(k===3)acc=0;if((live||act)&&quiet<4.5)busy=.5;else busy-=dt}
  let mv=0;for(const b of bodies)if(!b.out)mv+=turn(b,dt);
  const glow=!PH&&bodies.some(b=>b.t==="shard")&&!still;odd^=1;if(act||busy>0||mv||glow&&odd)paint();return act||busy>0||mv||glow}
 /* ten small pieces close up into one bigger piece, or a bigger one breaks into ten: the pile always adds up */
 function trade(){for(const lo of kinds.values()){const hi=[...kinds.values()].find(k=>k.of===lo.of&&k.tier===lo.tier+1&&lo.tier<2);if(!hi)continue;const up=hi.n-hi.was,dn=lo.n-lo.was;if(up>0&&dn<0){const A=bodies.filter(b=>b.k===lo&&!b.out),L=A.sort((a,b)=>a.p[0].y-b.p[0].y).slice(0,Math.max(0,Math.min(-dn,A.length-lo.n)));if(L.length<6)continue;const x=L.reduce((t,b)=>t+b.p[0].x,0)/L.length,y=Math.min(...L.map(b=>b.p[0].y))-U*3;L.forEach(b=>{b.out=1e-3;b.side=rnd(-1,1);b.to=[x,y]});hi.at=Array.from({length:Math.min(up,4)},()=>[x,y,0]);if(!(hi.hold>0))hi.hold=.34}
   else if(up<0&&dn>0){const L=bodies.filter(b=>b.k===hi&&!b.out).sort((a,b)=>a.p[0].y-b.p[0].y).slice(0,-up);if(!L.length)continue;lo.at=[];for(const b of L){b.out=.45;b.side=0;b.to=[b.p[0].x,b.p[0].y];for(let i=0;i<10;i++)lo.at.push([b.p[0].x,b.p[0].y,1])}lo.at.length=Math.min(lo.at.length,30);if(!(lo.hold>0))lo.hold=.12}}}
 const me={cv,wake(){if(quiet>=4.5&&ptr&&ptr.on&&ptr.v<30){}else busy=Math.max(busy,.3);tick()},get seen(){return seen&&!dead},frame,
  set(list,now,most){if(dead)return;size();if(most)room=most;if(floors)boxes=floors();const K=new Set(list.map(x=>x.key));for(const k of kinds.values())if(!K.has(k.key))k.n=0;for(const x of list){let k=kinds.get(x.key);if(!k)kinds.set(x.key,k={key:x.key,of:x.of||x.key,tier:x.tier||0,m:x.m||1,t:x.t,made:0,n:0,w:1});k.was=k.n;k.n=x.n;if(k.tier===3&&k.m!==x.m){k.m=x.m;for(const b of bodies)if(b.k===k)b.sz=k.m}}if(!still&&!now)trade();fit();quiet=0;
   if(!W)return;if(still||now)settle();else me.wake();if(still)paint()},
  hop(x,y){let any=0;for(const b of bodies)if(!b.out)for(const p of b.p){const d=Math.hypot(p.x-x,p.y-y),R=U*7.5;if(d<R){const k=1-d/R;p.vy-=H*(.5+1.9*k)*rnd(.65,1);p.vx+=(p.x-x)/R*H*.8+rnd(-.2,.2)*H*k;b.tv+=rnd(-26,26)*k;b.hit=k>.35?0:b.hit;any=1}}if(any){quiet=0;me.wake()}},
  point(x,y,t){if(still)return;if(!ptr||!ptr.on)ptr={x,y,t,vx:0,vy:0,v:0,on:1};else{const d=Math.max(8,t-ptr.t)/1000;if(d<.1){ptr.vx=ptr.vx*.5+(x-ptr.x)/d*.5;ptr.vy=ptr.vy*.5+(y-ptr.y)/d*.5}const m=H*3.5;ptr.vx=cl(ptr.vx,-m,m);ptr.vy=cl(ptr.vy,-m,m);ptr.v=Math.hypot(ptr.vx,ptr.vy);ptr.x=x;ptr.y=y;ptr.t=t}me.wake()},
  leave(){if(ptr)ptr.on=0;me.wake()},
  kinds:()=>[...kinds.values()].map(k=>[k.key,k.n,bodies.filter(b=>b.k===k&&!b.out).length]),count:()=>Object.fromEntries([...kinds].map(([k,v])=>[k,bodies.filter(b=>b.k===v&&!b.out).length])),info:()=>({U,W,H,n:bodies.length,busy,deep:(()=>{const L=P();let m=0;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(L[i].b!==L[j].b)m=Math.max(m,(L[i].r+L[j].r-Math.hypot(L[i].x-L[j].x,L[i].y-L[j].y))/U);return m})(),top:Math.min(...bodies.map(b=>b.p[0].y)),out:P().filter(p=>p.x<-2||p.x>W+2||p.y>H+2||!isFinite(p.x)).length}),
  destroy(){dead=true;all.delete(me);io.disconnect();ro.disconnect()}};
 /* puts everything in place at once, for a visitor who comes back or who asked for less motion */
 function settle(){U=Ut;bodies=bodies.filter(b=>!b.out);for(const k of kinds.values()){k.at=null;k.hold=0;const live=bodies.filter(b=>b.k===k);live.slice(k.n).forEach(b=>bodies.splice(bodies.indexOf(b),1));for(let i=live.length;i<k.n;i++){const b=born(k,[rnd(.12,.88)*W,H*.55-bodies.length*U*.9/Math.max(1,W/U/2.6)*2,0,0]);b.g=1;b.hit=1;b.th=b.rest;b.tv=0}if(!k.n)kinds.delete(k.key)}const L=P();for(let i=0;i<620;i++)if(!step(1/240,L)&&i>200)break;busy=.2;paint();me.wake()}
 const io=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;if(seen)me.wake()});io.observe(cv);const ro=new ResizeObserver(()=>{if(size())fit();me.wake()});ro.observe(cv);
 all.add(me);return me}
const PH=matchMedia("(max-width:760px),(hover:none) and (pointer:coarse)").matches;
let raf=0,last=0;
function loop(now){raf=0;const dt=Math.min(.05,(now-last)/1000||.016);last=now;let go=0;if(!document.hidden)for(const p of all)if(p.seen&&p.frame(dt))go=1;if(go)raf=requestAnimationFrame(loop)}
function tick(){if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)all.forEach(p=>p.wake())});
return{make,sound:snd}})();
