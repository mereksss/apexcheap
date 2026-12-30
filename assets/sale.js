/* The New Year sale. Prices and cuts come from the server; this file shows them, counts down and draws the night.
   It ends by itself: after the last second nothing of it is on the page any more. */
window.AC_SALE=(()=>{"use strict";
const END=Date.parse("2027-01-02T05:00:00Z"),FROM=Date.parse("2026-12-30T05:00:00Z"),API="https://apexcheap-backend-production.up.railway.app",H=document.documentElement,calm=matchMedia("(prefers-reduced-motion:reduce)").matches,PH=matchMedia("(max-width:760px),(hover:none) and (pointer:coarse)").matches;
let skew=0,off=false;try{off=sessionStorage.getItem("ac_sale")==="off"}catch(e){}
const now=()=>Date.now()+skew,on=()=>!off&&now()<END,put=()=>H.classList.toggle("ny",on());put();
const usd=n=>"$"+Number(n||0).toLocaleString("en-US",{maximumFractionDigits:2});
/* the cut wears the rarity colours of the game: blue, purple, gold, red */
const cut=o=>o>0?`<i class="cut ${o>=55?"my":o>=45?"le":o>=35?"ep":"ra"}">&minus;${o}%</i>`:"",old=w=>w?`<s><span class="sr-only">before </span>${usd(w)}</s>`:"";
const price=a=>a.was>a.price?`${old(a.was)}<span class="now">${usd(a.price)}${cut(a.off)}</span>`:usd(a.price);
/* the server has the last word on whether it runs, and on what time it is */
if(on())fetch(API+"/api/sale",{cache:"no-store"}).then(async r=>{if(r.status===404)throw 0;if(!r.ok)return;const d=await r.json();if(!d.on)throw 0;const s=Date.parse(d.now)-Date.now();if(Math.abs(s)>5e3)skew=s;put();tick()}).catch(e=>{if(e!==0)return;off=true;try{sessionStorage.setItem("ac_sale","off")}catch(x){}put()});
else if(off&&Date.now()<END)setTimeout(()=>fetch(API+"/api/sale",{cache:"no-store"}).then(r=>r.ok?r.json():{}).then(d=>{if(d.on){sessionStorage.removeItem("ac_sale");location.reload()}}).catch(()=>{}),4e3);
const two=n=>String(n).padStart(2,"0");let clock=0;
function tick(){const l=Math.max(0,END-now()),s=Math.floor(l/1e3),d=Math.floor(s/86400),h=Math.floor(s/3600)%24,t=`${two(h)}:${two(Math.floor(s/60)%60)}:${two(s%60)}`,k=Math.min(1,l/(END-FROM));
 document.querySelectorAll("[data-ny-d]").forEach(e=>{const v=d?`${d} day${d>1?"s":""}`:"";if(e.textContent!==v)e.textContent=v});document.querySelectorAll("[data-ny-t]").forEach(e=>e.textContent=t);
 document.querySelectorAll("[data-ny-ring]").forEach(e=>e.style.strokeDashoffset=(100-k*100).toFixed(2));
 if(!l&&clock){clearInterval(clock);clock=0;put();if(!document.querySelector("dialog[open]"))location.reload()}}
addEventListener("DOMContentLoaded",()=>{if(!on())return;tick();clock=setInterval(tick,1e3);night()});
/* ---------- the night: fireworks that write the new year ---------- */
function night(){const sec=document.getElementById("newyear");if(!sec)return;const cv=sec.querySelector("canvas"),g=cv.getContext("2d");if(!g)return;
 const R=Math,MAX=PH?620:1300,X=new Float32Array(MAX),Y=new Float32Array(MAX),VX=new Float32Array(MAX),VY=new Float32Array(MAX),TX=new Float32Array(MAX),TY=new Float32Array(MAX),A=new Float32Array(MAX),L=new Float32Array(MAX),K=new Uint8Array(MAX),M=new Uint8Array(MAX);
 let W=0,Hh=0,next=0,raf=0,last=0,seen=false,plan=0,pts=[],rockets=[];
 const spr=["255,214,140","255,120,92","150,205,255","255,244,222"].map(c=>{const s=document.createElement("canvas");s.width=s.height=16;const q=s.getContext("2d"),r=q.createRadialGradient(8,8,0,8,8,8);r.addColorStop(0,`rgba(${c},1)`);r.addColorStop(.28,`rgba(${c},.75)`);r.addColorStop(1,`rgba(${c},0)`);q.fillStyle=r;q.fillRect(0,0,16,16);return s});
 function size(){const b=cv.getBoundingClientRect();if(!b.width)return;W=cv.width=R.round(b.width);Hh=cv.height=R.round(b.height);
  const o=document.createElement("canvas"),w=PH||W<900?W*.86:R.min(W*.46,Hh*.86),f=w/2.75;o.width=W;o.height=Hh;const q=o.getContext("2d",{willReadFrequently:true});q.font=`800 ${f}px Archivo,sans-serif`;try{q.fontStretch="expanded"}catch(e){}q.textAlign="center";q.textBaseline="middle";q.fillStyle="#fff";const cx=PH||W<900?W*.5:W*.69,cy=PH||W<900?Hh*.24:Hh*.185;q.fillText("2027",cx,cy,w);
  const d=q.getImageData(0,0,W,Hh).data,all=[],st=PH?3:4;for(let y=0;y<Hh;y+=st)for(let x=0;x<W;x+=st)if(d[(y*W+x)*4+3]>140){let edge=0;for(const[a,b2]of[[st,0],[-st,0],[0,st],[0,-st]]){const i=((y+b2)*W+x+a)*4+3;if(!(d[i]>140))edge=1}all.push([x,y,edge])}
  /* the outline first, so the digits stay sharp with few points */
  const e=all.filter(p=>p[2]),r=all.filter(p=>!p[2]);for(const z of[e,r])for(let i=z.length;i-->1;){const j=R.random()*(i+1)|0;[z[i],z[j]]=[z[j],z[i]]}const n=PH?420:900;pts=[...e.slice(0,n*.7|0),...r].slice(0,n)}
 const add=(x,y,vx,vy,life,k,m,tx,ty)=>{const i=next;next=(next+1)%MAX;X[i]=x;Y[i]=y;VX[i]=vx;VY[i]=vy;L[i]=life;A[i]=0;K[i]=k;M[i]=m;TX[i]=tx||0;TY[i]=ty||0};
 function shell(x,y,k,n,v){for(let i=0;i<n;i++){const a=i/n*6.283+R.random()*.1,s=v*(i%3?1:.55)*(.92+R.random()*.16);add(x,y,R.cos(a)*s,R.sin(a)*s,2.3+R.random()*.8,i%5?k:3,1)}}
 function write(){const x=PH||W<900?W*.5:W*.7,y=Hh*.22;pts.forEach((p,i)=>{const a=R.random()*6.283,s=40+R.random()*90;add(x+(p[0]-x)*.25,y+(p[1]-y)*.25,R.cos(a)*s,R.sin(a)*s,6.2+R.random()*1.1,p[2]?0:i%4?0:3,2,p[0],p[1])})}
 function step(dt,t){
  if(t>plan){const c=(night.n=(night.n||0)+1);if(c%5===1){write();plan=t+6.6}else{const side=PH||W<900?.12+R.random()*.76:.4+R.random()*.56;rockets.push({x:W*side,y:Hh*.8,ty:Hh*(.14+R.random()*.24),k:[0,1,2][R.random()*3|0]});plan=t+1.25+R.random()*.7}}
  rockets=rockets.filter(r=>{r.y+=(r.ty-r.y)*R.min(1,dt*2.6)-dt*20;add(r.x+(R.random()-.5)*2,r.y,0,14,.5,0,0);if(r.y<=r.ty+8){shell(r.x,r.y,r.k,PH?56:84,(PH?78:112)*(.85+R.random()*.35));return false}return true});
  g.globalCompositeOperation="destination-out";g.fillStyle="rgba(0,0,0,.2)";g.fillRect(0,0,W,Hh);g.globalCompositeOperation="lighter";
  for(let i=0;i<MAX;i++){if(L[i]<=0)continue;A[i]+=dt;const a=A[i],l=L[i];if(a>=l){L[i]=0;continue}
   if(M[i]===2){const q=l-1.7;if(a<q){const f=R.min(1,a*1.5);VX[i]+=((TX[i]-X[i])*9-VX[i]*5)*dt*f*1.6;VY[i]+=((TY[i]-Y[i])*9-VY[i]*5)*dt*f*1.6}else{VX[i]*=1-dt*.8;VY[i]+=34*dt}}else if(M[i]===1){const d=1-dt*1.25;VX[i]*=d;VY[i]=VY[i]*d+26*dt}
   X[i]+=VX[i]*dt;Y[i]+=VY[i]*dt;const o=R.min(1,a/.28)*R.min(1,(l-a)/(M[i]===2?1.5:l*.7))*(M[i]===2?.86:.8),s=M[i]===2?(PH?4.4:6):M[i]===1?5.5:4;if(o<.02)continue;g.globalAlpha=o;g.drawImage(spr[K[i]],X[i]-s/2,Y[i]-s/2,s,s)}
  g.globalAlpha=1}
 function still(){g.globalCompositeOperation="lighter";for(const p of pts)g.drawImage(spr[0],p[0]-3,p[1]-3,6,6)}
 let T=0;function loop(t){raf=0;if(!seen||document.hidden||!on())return;raf=requestAnimationFrame(loop);if(t-last<30)return;const dt=R.min(.05,(t-last)/1e3);last=t;T+=dt;step(dt,T)}
 const go=()=>{if(calm||raf||!seen)return;last=performance.now();raf=requestAnimationFrame(loop)};
 (document.fonts&&document.fonts.load?document.fonts.load("800 80px Archivo"):Promise.resolve()).catch(()=>{}).then(()=>{let ready=false;new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen&&!ready){ready=true;size();if(calm)still()}go()},{rootMargin:"80px"}).observe(sec)});
 document.addEventListener("visibilitychange",go);let rz=0,ow=innerWidth;addEventListener("resize",()=>{if(innerWidth===ow)return;ow=innerWidth;clearTimeout(rz);rz=setTimeout(()=>{L.fill(0);size();if(calm)still()},250)});
 deals(sec)}
/* the biggest cuts of this moment, straight from the price list */
function deals(sec){const box=sec.querySelector(".ny-deals"),D=window.AC_MAINS;if(!box||!D)return;const eye=new IntersectionObserver(async e=>{if(!e[0].isIntersecting)return;eye.disconnect();try{const r=await fetch(API+"/api/builder/pricing",{cache:"no-store"});if(!r.ok)return;const d=await r.json(),P=new Map(d.items.map(i=>[i.id,i])),L=[];
  for(const l in D)for(const x of D[l].items){if(x[3]!=="heirloom"&&x[3]!=="prestige"||!/^a:|^b:/.test(x[4]))continue;const y=P.get(x[1]);if(y&&y.off&&y.available!==false&&!L.some(o=>o.x[1]===x[1]))L.push({l,x,y})}
  L.sort((a,b)=>b.y.off-a.y.off||(b.y.was-b.y.price)-(a.y.was-a.y.price));const pick=[],legs=new Set;for(const o of L){if(legs.has(o.l)||o.x[3]!=="heirloom")continue;legs.add(o.l);pick.push(o);if(pick.length===4)break}if(pick.length<4)return;
  const src=a=>({a:"./assets/art/",b:"./assets/build/"})[a[0]]+a.slice(2),cap=s=>s.split("-").map(w=>w[0].toUpperCase()+w.slice(1)).join(" "),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  box.innerHTML=pick.map(({l,x,y})=>`<li><a href="./custom-build.html?add=${encodeURIComponent(x[1])}"><img src="${src(x[4]).replace(/assets\/(art|build)\//,"assets/$1-m/")}" alt="" loading="lazy" decoding="async"><span><b>${esc(x[2])}</b><small>${esc(cap(l))}</small></span><em>${price({was:y.was,price:y.price,off:y.off})}</em></a></li>`).join("");box.hidden=false}catch(x){}},{rootMargin:"300px"});eye.observe(sec)}
return{on,cut,old,price,usd}})();
