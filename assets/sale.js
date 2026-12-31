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
/* Bangalore's smoke: three canisters land in a line, the wall of smoke climbs and shapes the year, then the wind takes it.
   Drawn by the graphics chip from noise that is pushed by noise, lit from one side. */
function smoke(cv){let gl;try{gl=cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:"low-power"})}catch(e){}if(!gl)return null;
 const VS="attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}",FS=`precision highp float;uniform sampler2D M,N;uniform vec2 R,C,Q;uniform float F,T,P;uniform vec2 E;uniform vec4 L[3];uniform vec3 K[3];
vec4 n(vec2 p){return texture2D(N,p);}
float S(float a,float b,float x){return smoothstep(a,b,x);}
float lo,di,rise;vec3 px;
float dens(vec2 u){vec2 w=n(u*.21+vec2(.012,.050)*T).rg-.5,x=n(u*.62+vec2(-.020,.085)*T).gb-.5;
 vec2 y=n(u*1.9+vec2(.03,.16)*T).ba-.5;vec2 q=u+w*(.13+1.05*lo+1.25*di)+x*(.115+.30*lo+.42*di)+y*.075;q.y+=di*.62;q.x-=di*.22;
 vec2 m=texture2D(M,q*Q+.5).rg;float ink=S(.22,.86,m.r)*1.42+S(.10,.85,m.g)*.34*S(.42,.8,n(u*.8+vec2(.02,.10)*T).g);
 float front=mix(1.55,-1.15,rise),up=S(front-.10,front+.62,u.y+w.x*1.3);ink*=up*(1.-.35*lo);
 float col=0.;for(int i=0;i<3;i++){float c=(float(i)-1.)*.86,wd=.13+.40*rise+max(0.,.9-u.y)*.16,d=(u.x-c+w.x*.95+x.x*.35)/wd,top=mix(1.75,-.95,S(0.,1.,P/(2.3+float(i)*.35)));col+=exp(-d*d)*S(top-.05,top+.55,u.y+w.y*1.1);}
 col*=1.-S(2.2,5.4,P);
 float bank=S(.42,1.30,u.y+w.y*.9+x.y*.3)*exp(-u.x*u.x*.16)*S(.15,2.6,P)*(1.-S(10.4,14.2,P))*.92;
 float det=n(u*1.25+vec2(-.03,.12)*T+w*.35).b*.62+n(u*2.9+vec2(.05,.20)*T).a*.38;
 float d=(ink+col*1.25+bank)*(.16+1.42*det)-.10*(1.+di*2.4);
 return max(0.,d)*(1.-S(12.2,14.8,P));}
void main(){vec2 u=(vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)-C)/F;lo=1.-S(.6,4.1,P);di=S(10.6,14.6,P);rise=S(.1,3.7,P);
 float d=dens(u);if(d<.012){gl_FragColor=vec4(0.);return;}
 float a=dens(u+vec2(-.040,-.058)),b=dens(u+vec2(-.115,-.155)),shade=exp(-a*.62-b*.50),rim=clamp((d-a)*.9,0.,1.);
 vec3 c=mix(vec3(.20,.225,.285),vec3(.93,.925,.915),clamp(shade*1.12+rim*.34,0.,1.));
 for(int i=0;i<3;i++){vec2 e=u-L[i].xy;c+=K[i]*L[i].z*exp(-dot(e,e)*.55)*(.35+.65*shade);}
 float o=1.-exp(-d*3.1);o*=S(E.x,E.y,gl_FragCoord.x/R.x)*S(0.,.05,1.-gl_FragCoord.x/R.x)*S(0.,.16,gl_FragCoord.y/R.y);
 gl_FragColor=vec4(c*o,o);}`;
 const sh=(t,x)=>{const s=gl.createShader(t);gl.shaderSource(s,x);gl.compileShader(s);return gl.getShaderParameter(s,gl.COMPILE_STATUS)?s:null},v=sh(gl.VERTEX_SHADER,VS),f=sh(gl.FRAGMENT_SHADER,FS);if(!v||!f)return null;
 const pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const ap=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
 const U=k=>gl.getUniformLocation(pr,k),u={};for(const k of["M","N","R","C","Q","F","T","P","L","K","E"])u[k]=U(k);
 const tex=(unit,w,h,d,rep)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,d);for(const[k,x]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,rep?gl.REPEAT:gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,rep?gl.REPEAT:gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x)};
 /* four sheets of seamless cloud noise */
 {const Z=256,d=new Uint8Array(Z*Z*4);let sd=2027;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let ch=0;ch<4;ch++){const acc=new Float32Array(Z*Z);let amp=1,sum=0;for(let c=ch===3?8:4;c<=(ch===3?64:32);c*=2){const g=new Float32Array(c*c).map(rnd),st=Z/c;for(let y=0;y<Z;y++){const gy=y/st|0,fy=y/st-gy,ty=fy*fy*fy*(fy*(fy*6-15)+10),y1=(gy+1)%c;for(let x=0;x<Z;x++){const gx=x/st|0,fx=x/st-gx,tx=fx*fx*fx*(fx*(fx*6-15)+10),x1=(gx+1)%c,A=g[gy*c+gx],B=g[gy*c+x1],E=g[y1*c+gx],G=g[y1*c+x1];acc[y*Z+x]+=amp*((A+(B-A)*tx)*(1-ty)+(E+(G-E)*tx)*ty)}}sum+=amp;amp*=.55}let lo=1e9,hi=-1e9;for(const q of acc){if(q<lo)lo=q;if(q>hi)hi=q}for(let i=0;i<Z*Z;i++)d[i*4+ch]=255*(acc[i]-lo)/(hi-lo)}tex(1,Z,Z,d,true)}
 let W=0,H=0,sc=1;
 return{ok:()=>!gl.isContextLost(),size(w,h,cx,cy,fs){sc=Math.min(1,(PH?430:760)/w);W=cv.width=Math.round(w*sc);H=cv.height=Math.round(h*sc);cv.style.height=h+"px";gl.viewport(0,0,W,H);
   /* the year, sharp in red and soft in green */
   const mw=512,mh=256,c=document.createElement("canvas");c.width=mw;c.height=mh;const q=c.getContext("2d",{willReadFrequently:true}),k=mw/3.6;q.font=`800 ${k}px Archivo,sans-serif`;try{q.fontStretch="expanded"}catch(e){}q.textAlign="center";q.textBaseline="middle";q.fillStyle="#fff";q.fillText("2027",mw/2,mh/2,mw*.9);
   const s=q.getImageData(0,0,mw,mh).data,blur=(src,r)=>{let a=src;for(let t=0;t<3;t++){for(const[ax,ay]of[[1,0],[0,1]]){const o=new Float32Array(mw*mh),L=ax?mw:mh,O=ax?mh:mw,i=(l,o2)=>ax?o2*mw+l:l*mw+o2;for(let o2=0;o2<O;o2++){let z=0;for(let l=-r;l<=r;l++)z+=a[i(Math.max(0,Math.min(L-1,l)),o2)];for(let l=0;l<L;l++){o[i(l,o2)]=z/(2*r+1);z+=a[i(Math.min(L-1,l+r+1),o2)]-a[i(Math.max(0,l-r),o2)]}}a=o}}return a},base=new Float32Array(mw*mh);for(let i=0;i<mw*mh;i++)base[i]=s[i*4+3];const r1=blur(base,3),r2=blur(base,15),d=new Uint8Array(mw*mh*4);for(let i=0;i<mw*mh;i++){d[i*4]=r1[i];d[i*4+1]=Math.min(255,r2[i]*1.6);d[i*4+3]=255}tex(0,mw,mh,d,false);
   gl.uniform1i(u.M,0);gl.uniform1i(u.N,1);gl.uniform2f(u.R,W,H);gl.uniform2f(u.C,cx*sc,cy*sc);gl.uniform1f(u.F,fs*sc);cx>w*.55?gl.uniform2f(u.E,.27,.42):gl.uniform2f(u.E,-.05,.04);gl.uniform2f(u.Q,k/mw,k/mh);this.g=[cx,cy,fs]},
  draw(T,P,lights){const l=new Float32Array(12),k=new Float32Array(9);lights.slice(-3).forEach((o,i)=>{l.set([(o.x-this.g[0])/this.g[2],(o.y-this.g[1])/this.g[2],o.v,0],i*4);k.set(o.c,i*3)});gl.uniform1f(u.T,T);gl.uniform1f(u.P,P);gl.uniform4fv(u.L,l);gl.uniform3fv(u.K,k);gl.drawArrays(gl.TRIANGLES,0,3)},
  clear(){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}}}
const LX=0.580,LY=0.191;
function night(){const sec=document.getElementById("newyear");if(!sec)return;const fog=smoke(sec.querySelector(".ny-smoke")),squad=sec.querySelector(".ny-squad");const cv=sec.querySelector("canvas"),g=cv.getContext("2d");if(!g)return;
 const R=Math,MAX=PH?620:1300,X=new Float32Array(MAX),Y=new Float32Array(MAX),VX=new Float32Array(MAX),VY=new Float32Array(MAX),TX=new Float32Array(MAX),TY=new Float32Array(MAX),A=new Float32Array(MAX),L=new Float32Array(MAX),K=new Uint8Array(MAX),M=new Uint8Array(MAX);
 let W=0,Hh=0,next=0,raf=0,last=0,seen=false,plan=0,pts=[],rockets=[],gm=null,hit=-1,cans=[],glow=[],from=0;const LIT=[[1,.74,.42],[1,.42,.32],[.45,.68,1]];
 const spr=["255,214,140","255,120,92","150,205,255","255,244,222","150,154,164"].map(c=>{const s=document.createElement("canvas");s.width=s.height=16;const q=s.getContext("2d"),r=q.createRadialGradient(8,8,0,8,8,8);r.addColorStop(0,`rgba(${c},1)`);r.addColorStop(.28,`rgba(${c},.75)`);r.addColorStop(1,`rgba(${c},0)`);q.fillStyle=r;q.fillRect(0,0,16,16);return s});
 function size(){const b=cv.getBoundingClientRect();if(!b.width)return;W=cv.width=R.round(b.width);Hh=cv.height=R.round(b.height);
  const o=document.createElement("canvas"),w=PH||W<900?W*.86:R.min(W*.46,Hh*.86),f=w/2.75;o.width=W;o.height=Hh;const q=o.getContext("2d",{willReadFrequently:true});q.font=`800 ${f}px Archivo,sans-serif`;try{q.fontStretch="expanded"}catch(e){}q.textAlign="center";q.textBaseline="middle";q.fillStyle="#fff";const cx=PH||W<900?W*.5:W*.69,cy=PH||W<900?Hh*.24:Hh*.185;q.fillText("2027",cx,cy,w);
  const d=q.getImageData(0,0,W,Hh).data,all=[],st=PH?3:4;for(let y=0;y<Hh;y+=st)for(let x=0;x<W;x+=st)if(d[(y*W+x)*4+3]>140){let edge=0;for(const[a,b2]of[[st,0],[-st,0],[0,st],[0,-st]]){const i=((y+b2)*W+x+a)*4+3;if(!(d[i]>140))edge=1}all.push([x,y,edge])}
  if(fog){const z=PH||W<900,fs=(z?W*.89:R.min(W*.51,Hh*.9))/2.9,sb=squad.getBoundingClientRect(),bb=cv.getBoundingClientRect(),cx=z?W*.5:sb.left-bb.left+sb.width*.5,cy=R.max(fs*.54,sb.top-bb.top+sb.height*.06-fs*.36);fog.size(W,R.min(Hh,sb.bottom-bb.top-sb.height*.04),cx,cy,fs);gm={cx,cy,fs}}
  /* the outline first, so the digits stay sharp with few points */
  const e=all.filter(p=>p[2]),r=all.filter(p=>!p[2]);for(const z of[e,r])for(let i=z.length;i-->1;){const j=R.random()*(i+1)|0;[z[i],z[j]]=[z[j],z[i]]}const n=PH?420:900;pts=[...e.slice(0,n*.7|0),...r].slice(0,n)}
 const add=(x,y,vx,vy,life,k,m,tx,ty)=>{const i=next;next=(next+1)%MAX;X[i]=x;Y[i]=y;VX[i]=vx;VY[i]=vy;L[i]=life;A[i]=0;K[i]=k;M[i]=m;TX[i]=tx||0;TY[i]=ty||0};
 function shell(x,y,k,n,v){for(let i=0;i<n;i++){const a=i/n*6.283+R.random()*.1,s=v*(i%3?1:.55)*(.92+R.random()*.16);add(x,y,R.cos(a)*s,R.sin(a)*s,2.3+R.random()*.8,i%5?k:3,1)}}
 function write(){const x=PH||W<900?W*.5:W*.7,y=Hh*.22;pts.forEach((p,i)=>{const a=R.random()*6.283,s=40+R.random()*90;add(x+(p[0]-x)*.25,y+(p[1]-y)*.25,R.cos(a)*s,R.sin(a)*s,6.2+R.random()*1.1,p[2]?0:i%4?0:3,2,p[0],p[1])})}
 /* she fires one canister; at the top it opens into three */
 function launch(t){const b=squad.getBoundingClientRect(),o=cv.getBoundingClientRect(),x=b.left-o.left+b.width*LX,y=b.top-o.top+b.height*LY;cans=[{x,y,x0:x,y0:y,x1:gm.cx+(x-gm.cx)*.35,y1:gm.cy-gm.fs*.62,t,d:.62,s:0}];from=t}
 function fly(dt,t){cans=cans.filter(c=>{const k=R.min(1,(t-c.t)/c.d);if(k<0)return true;const e=c.s?k*k:1-(1-k)*(1-k),ox=c.x,oy=c.y;c.x=c.x0+(c.x1-c.x0)*k;c.y=c.y0+(c.y1-c.y0)*e;for(let i=0;i<4;i++){const f=i/4;add(ox+(c.x-ox)*f+(R.random()-.5)*2,oy+(c.y-oy)*f,(R.random()-.5)*7,-4-R.random()*5,.9+R.random()*.7,4,3)}add(c.x,c.y,0,0,.16,3,4);if(k<1)return true;if(!c.s)for(let i=0;i<3;i++)cans.next.push({x:c.x,y:c.y,x0:c.x,y0:c.y,x1:gm.cx+(i-1)*.86*gm.fs,y1:gm.cy+gm.fs*1.22,t:t+i*.05,d:.52,s:1});else if(hit<from)hit=t;return false})}
 function step(dt,t){
  if(fog&&gm){const p=t-hit;if((hit<0?t>.5:p>18.5)&&!cans.length&&from<=R.max(hit,0)&&t-from>2)launch(t);const nx=[];cans.next=nx;const keep=cans;fly(dt,t);if(nx.length)cans=cans.concat(nx)}
  if(t>plan){const c=(night.n=(night.n||0)+1);if(!fog&&c%5===1){write();plan=t+6.6}else{const side=PH||W<900?.12+R.random()*.76:.4+R.random()*.56;rockets.push({x:W*side,y:Hh*.8,ty:Hh*(.14+R.random()*.24),k:[0,1,2][R.random()*3|0]});plan=t+1.25+R.random()*.7}}
  rockets=rockets.filter(r=>{r.y+=(r.ty-r.y)*R.min(1,dt*2.6)-dt*20;add(r.x+(R.random()-.5)*2,r.y,0,14,.5,0,0);if(r.y<=r.ty+8){glow.push({x:r.x,y:r.y,t,c:LIT[r.k]});if(glow.length>3)glow.shift();shell(r.x,r.y,r.k,PH?56:84,(PH?78:112)*(.85+R.random()*.35));return false}return true});
  g.globalCompositeOperation="destination-out";g.fillStyle="rgba(0,0,0,.2)";g.fillRect(0,0,W,Hh);g.globalCompositeOperation="lighter";
  for(let i=0;i<MAX;i++){if(L[i]<=0)continue;A[i]+=dt;const a=A[i],l=L[i];if(a>=l){L[i]=0;continue}
   if(M[i]===2){const q=l-1.7;if(a<q){const f=R.min(1,a*1.5);VX[i]+=((TX[i]-X[i])*9-VX[i]*5)*dt*f*1.6;VY[i]+=((TY[i]-Y[i])*9-VY[i]*5)*dt*f*1.6}else{VX[i]*=1-dt*.8;VY[i]+=34*dt}}else if(M[i]===3){VX[i]*=1-dt*.9;VY[i]*=1-dt*.5}else if(M[i]===1){const d=1-dt*1.25;VX[i]*=d;VY[i]=VY[i]*d+26*dt}
   X[i]+=VX[i]*dt;Y[i]+=VY[i]*dt;const o=R.min(1,a/.28)*R.min(1,(l-a)/(M[i]===2?1.5:l*.7))*(M[i]===2?.86:M[i]===3?.16:.8),s=M[i]===3?4+a*(PH?11:17):M[i]===4?(PH?9:13):M[i]===2?(PH?4.4:6):M[i]===1?5.5:4;if(o<.02)continue;g.globalAlpha=o;g.drawImage(spr[K[i]],X[i]-s/2,Y[i]-s/2,s,s)}
  g.globalAlpha=1;
  if(fog&&gm){const P=t-hit;if(hit>=0&&P<15){fog.draw(t,P,glow.map(o=>{const a=t-o.t;return{x:o.x,y:o.y,c:o.c,v:R.min(1,a/.3)*R.exp(-a*1.15)*.95}}));fog.on=1}else if(fog.on){fog.clear();fog.on=0}}}
 function still(){if(fog&&gm){fog.draw(9,7.5,[]);return}g.globalCompositeOperation="lighter";for(const p of pts)g.drawImage(spr[0],p[0]-3,p[1]-3,6,6)}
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
