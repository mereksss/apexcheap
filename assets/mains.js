/* "Who do you main?" The game's own Legend select, as a shop window: pick a Legend, tap what the account should have, and the price follows.
   Every Legend walks in with their own ability (AC.arrive), in front of the map they belong to. */
(()=>{
"use strict";
const box=document.getElementById("mains");if(!box||!window.AC_MAINS)return;
const D=window.AC_MAINS;for(const l in D)D[l].items=D[l].items.filter(x=>x[3]!=="rare");const {ART,PW,arrive,FACE,legSrc,legName,LITE,SM,fit,isGun,still}=AC,$=s=>box.querySelector(s),R=Math,ALL=Object.keys(D),legH=l=>`./assets/legends/${l}-h${LITE?"s":""}.webp?v=750`,usd=n=>"$"+R.round(n).toLocaleString("en-US");
const API="https://apexcheap-backend-production.up.railway.app";
const stage=$(".mn-stage"),legs=$(".mn-legs"),things=$(".mn-things"),slots=$(".mn-slots"),roster=$(".mn-roster"),bg=$(".mn-bg");
const src=a=>`./assets/${a[0]==="a"?"art":"build"}/${a.slice(2)}?v=750`,art=new Map(ART.map(x=>[x.src.split("/").pop().split("?")[0],x]));
const PH=matchMedia("(max-width:760px),(hover:none) and (pointer:coarse)").matches;let cur="",base=25,live=new Map(),shown=25,near=false,on={},leg=null,raf=0,last=0;
try{const s=localStorage.getItem("ac_main");if(D[s])cur=s}catch(e){}
const first=l=>{const i=D[l].items;return(i.find(x=>x[3]==="heirloom")||i.find(x=>x[3]==="uni")||i[0])[1]};
const picks=l=>on[l]||(on[l]=[first(l)]);
/* the shop's own price when it has one, the same rule as the custom build */
function cost(x){let p=null;for(const id of[x[1],...x[6]])if(live.has(id)){const y=live.get(id);if(y.available===false)return null;if(y.off>0)return Number(y.price);if(Number(y.price)>0){p=Number(y.price);break}}p=p===null?x[5]:p;return R.max({heirloom:70,uni:60,prestige:60}[x[3]]||0,p)}
const KIND={heirloom:"Heirloom",prestige:"Prestige skin",uni:"Universal melee",collab:"Collab skin",rare:"Skin"},skin=x=>x[3]!=="heirloom"&&x[3]!=="uni";
const code=l=>"a"+D[l].items.filter(x=>picks(l).includes(x[1])&&cost(x)!==null).map(x=>x[0]).sort((a,b)=>a-b).map(i=>i.toString(36).padStart(2,"0")).join("");
/* ---- the stage ---- */
const tall=()=>matchMedia("(max-width:900px),(max-aspect-ratio:1/1)").matches;
function layLeg(im,l){const W=stage.clientWidth,H=stage.clientHeight,t=tall(),h=t?R.min(H*1.18,W*.98):R.min(H*1.02,W*.6),k=h/630,x=W*(t?.6:.715)-(FACE[l][0]*.6+224)*k,y=t?H*.02:H-h*1.0+H*.02;
 im.style.cssText=`width:${(1120*k).toFixed(1)}px;height:${h.toFixed(1)}px;left:${x.toFixed(1)}px;top:${y.toFixed(1)}px`;return{leg:l,w:1120*k,h,x:x+560*k,y:y+h/2}}
function step(){const W=stage.clientWidth,H=stage.clientHeight,q=leg.q,A=arrive(leg.e,q,W,H),s=leg.im.style;if(q>=1){s.opacity=1;s.clipPath="none";s.transform="none";leg.gate=null;return}
 if(leg.again){const S=R.sin(q*R.PI),m=PW[leg.l][0],k=leg.e.h;let dx=0,dy=0,sc=1,op=1;if(m===8){op=1-.72*R.pow(S,.6);dx=.03*W*R.sin(q*R.PI*2)}else if(m===2||m===3||m===7)dy=-.08*k*S;else if(m===10)dx=-.05*W*S;else if(m===6){dx=.05*W*S;dy=-.08*k*S}else sc=1+.025*S;s.opacity=op;s.clipPath="none";s.transform=`translate(${dx}px,${dy}px) scale(${sc})`}
 else{s.opacity=A.op;s.clipPath=A.clip;s.transform=`translate(${A.dx}px,${A.dy}px) rotate(${A.rz}deg) scale(${A.sc})`}leg.gate=A.gate}
let glow=null;
function run(){if(raf||still)return;last=performance.now();raf=requestAnimationFrame(frame)}
function frame(now){raf=0;const dt=R.min(.1,(now-last)/1000);last=now;if(!leg||leg.q>=1){if(glow)glow.want=0;return}
 if(leg.im.complete&&leg.im.naturalWidth){leg.q=R.min(1,leg.q+dt/leg.d);if(glow&&glow.want!==1){glow.want=1;glow.c=.5;FX.kick()}step()}raf=requestAnimationFrame(frame)}
function useQ(){if(still||!leg||leg.q<1)return;leg.q=0;leg.again=true;run()}
/* where a picked thing stands: the last one in front, the others behind the Legend's shoulder */
function spot(el,n,x){const W=stage.clientWidth,H=stage.clientHeight,t=tall(),A=!skin(x)&&art.get(x[4].slice(2));let X,Y,w,h;
 if(n===0){X=W*(t?.3:.505);Y=H*(t?.52:.4);w=W*(t?.5:.235);h=H*(t?.7:.56)}else{const P=t?[[.88,.24],[.9,.66],[.12,.16],[.62,.12],[.1,.86]]:[[.93,.2],[.95,.55],[.55,.14],[.82,.1],[.56,.8]],p=P[(n-1)%5];X=W*p[0];Y=H*p[1];w=W*(t?.24:.1);h=H*(t?.3:.24)}
 let dw,dh,deg=0;if(A){const f=fit({...A,src:""},X,Y,w,h,isGun(A)?[-12]:[-42,42],9);dw=f.w;dh=f.h;deg=f.deg}else{const im=el.firstChild,r=(im.naturalWidth||3)/(im.naturalHeight||4);dw=R.min(w,h*r);dh=dw/r}
 const B=el.__w||(el.__w=n===0?dw:dw*(t?2.1:2.6)),k=dw/B;el.style.width=B.toFixed(1)+"px";el.style.height=(B*dh/dw).toFixed(1)+"px";el.style.zIndex=n===0?3:1;el.classList.toggle("back",n>0);
 el.style.setProperty("--x",(X-B/2).toFixed(1)+"px");el.style.setProperty("--y",(Y-B*dh/dw/2).toFixed(1)+"px");el.style.setProperty("--k",k.toFixed(4));el.style.setProperty("--r",deg.toFixed(1)+"deg")}
function stock(){const l=cur,ids=picks(l).slice().reverse(),keep=new Map();[...things.children].forEach(e=>{if(e.dataset.out)return;ids.includes(e.dataset.id)&&e.dataset.l===l?keep.set(e.dataset.id,e):gone(e)});
 ids.forEach((id,n)=>{const x=D[l].items.find(i=>i[1]===id);let e=keep.get(id);if(e){spot(e,n,x);return}
  e=document.createElement("div");e.className="mn-thing"+(skin(x)?" fig":"");e.dataset.id=id;e.dataset.l=l;const im=new Image();im.alt="";im.decoding="async";e.append(im);
  const set=()=>{if(e.dataset.out)return;const i=picks(cur).slice().reverse().indexOf(id);if(i<0||e.dataset.l!==cur)return;spot(e,i,x);if(!still)im.animate([{opacity:0,transform:"translate(-34%,26%) rotate(-24deg) scale(.86)"},{opacity:1,offset:.5},{opacity:1,transform:"none"}],{duration:900,delay:leg&&leg.q<.5?420:0,easing:"cubic-bezier(.16,1,.3,1)",fill:"backwards"});e.style.visibility="visible"};
  im.onload=set;im.onerror=()=>e.remove();things.append(e);im.src=LITE||n?SM(src(x[4])):src(x[4])})}
function gone(e){e.dataset.out=1;if(still){e.remove();return}e.firstChild.animate([{opacity:1,transform:"none"},{opacity:0,transform:"translate(20%,14%) rotate(10deg)"}],{duration:340,easing:"cubic-bezier(.5,0,.85,.4)",fill:"forwards"}).finished.then(()=>e.remove(),()=>e.remove())}
function world(m){const o=bg.lastElementChild,u=`./assets/maps/${m}${LITE?"-s":""}.webp`;if(o&&o.dataset.m===m)return;const im=new Image();im.alt="";im.decoding="async";im.dataset.m=m;im.onload=()=>{im.classList.add("in");setTimeout(()=>{while(bg.firstElementChild&&bg.firstElementChild!==im&&im.isConnected)bg.firstElementChild.remove()},still?0:1100)};im.src=u;bg.append(im)}
/* ---- price and list ---- */
let baseWas=0;const was0=x=>{for(const id of[x[1],...x[6]])if(live.has(id))return live.get(id).off>0?Number(live.get(id).was):0;return 0},before=x=>{const w=was0(x);return w?`<s>${usd(w)}</s>`:""};
let pr=0;
function total(){const s=picks(cur).reduce((t,id)=>{const c=cost(D[cur].items.find(x=>x[1]===id));return t+(c||0)},base),b=$(".mn-price b"),w=picks(cur).reduce((t,id)=>{const x=D[cur].items.find(y=>y[1]===id),c=cost(x);return t+(c?was0(x)||c:0)},baseWas||base);{let e=$(".mn-price s");if(w>s){if(!e){e=document.createElement("s");$(".mn-price").prepend(e)}e.textContent=usd(w)}else if(e)e.remove()}cancelAnimationFrame(pr);if(still||!near){shown=s;b.textContent=usd(s)}else{const a=shown,t0=performance.now();const f=t=>{const k=R.min(1,(t-t0)/520),e=1-R.pow(1-k,3);shown=a+(s-a)*e;b.textContent=usd(shown);if(k<1)pr=requestAnimationFrame(f)};pr=requestAnimationFrame(f)}
 $(".mn-go").href="./custom-build.html"+(code(cur).length>1?"?b="+code(cur):"")}
function list(){const p=picks(cur);slots.innerHTML=D[cur].items.map(x=>{const c=cost(x),y=p.includes(x[1]);return`<li><button type="button" data-id="${x[1]}" aria-pressed="${y}"${c===null?" disabled":""} class="${skin(x)?"fig":""}"><span class="mn-pic"><img src="${SM(src(x[4]))}" alt="" decoding="async"></span><span class="mn-txt"><b>${x[2].replace(/</g,"&lt;")}</b><small>${KIND[x[3]]}</small></span><em>${c===null?"Sold out":before(x)+"+"+usd(c)}</em></button></li>`}).join("")}
function mark(){slots.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(picks(cur).includes(b.dataset.id))))}
function show(l,say){if(l===cur&&leg)return;const from=ALL.indexOf(cur),d=ALL.indexOf(l)>=from?1:-1;cur=l;
 [...legs.children].forEach(x=>{if(x.dataset.out)return;x.dataset.out=1;if(still){x.remove();return}x.animate([{opacity:getComputedStyle(x).opacity,translate:"0 0"},{opacity:0,translate:`${-d*6}% 0`}],{duration:360,easing:"cubic-bezier(.5,0,.8,.4)",fill:"forwards"}).finished.then(()=>x.remove(),()=>x.remove())});
 const im=new Image();im.alt="";im.onerror=()=>{im.remove();if(leg&&leg.im===im)leg.q=1};const e=layLeg(im,l);const quick=still||PH&&!say;im.src=legH(l);legs.append(im);leg={l,im,e,q:quick?1:0,d:PW[l][3]>7?2.1:1.5};if(!quick)im.style.opacity=0;run();
 world(D[l].map);list();stock();total();
 const n=$(".mn-name");n.textContent=legName(l);n.style.setProperty("--n",1);n.style.setProperty("--n",R.min(1,(tall()?box.clientWidth-36:box.clientWidth*.42)/(n.scrollWidth||1)).toFixed(3));$(".mn-q span").textContent=PW[l][4];$(".mn-q i").style.setProperty("--ic",`url("${new URL(`./assets/abilities/${l}.svg`,location.href).href}")`);$(".mn-go").textContent=`Build your ${legName(l)} account`;
 if(!still&&near)[n,$(".mn-q"),slots].forEach((x,i)=>x.animate([{opacity:0,translate:`${d*(34-i*8)}px 0`},{opacity:1,translate:"0 0"}],{duration:640,delay:i*70,easing:"cubic-bezier(.16,1,.3,1)",fill:"backwards"}));
 roster.querySelectorAll("button").forEach(b=>{const y=b.dataset.l===l;b.setAttribute("aria-checked",String(y));b.tabIndex=y?0:-1;if(y&&roster.scrollWidth>roster.clientWidth+4)roster.scrollTo({left:b.offsetLeft-roster.clientWidth/2+b.offsetWidth/2,behavior:still||!say?"auto":"smooth"})});
 if(say)try{localStorage.setItem("ac_main",l)}catch(e){}}
roster.innerHTML=ALL.map(l=>`<button type="button" role="radio" aria-checked="false" tabindex="-1" data-l="${l}" aria-label="${legName(l)}" title="${legName(l)}"><img src="./assets/roster/${l}.webp" alt="" loading="lazy" decoding="async"><span>${legName(l)}</span></button>`).join("");
roster.onclick=e=>{const b=e.target.closest("button");if(b)show(b.dataset.l,true)};
roster.onkeydown=e=>{const cols=R.max(1,R.round(roster.scrollWidth/roster.firstChild.offsetWidth)),d={ArrowRight:1,ArrowLeft:-1,ArrowDown:14,ArrowUp:-14}[e.key];if(!d)return;e.preventDefault();const l=ALL[(ALL.indexOf(cur)+d+ALL.length)%ALL.length];show(l,true);roster.querySelector(`[data-l="${l}"]`).focus({preventScroll:true})};
roster.addEventListener("pointerover",e=>{const b=e.target.closest("button");if(b&&e.pointerType==="mouse"&&!b.dataset.w){b.dataset.w=1;new Image().src=legH(b.dataset.l)}});
slots.onclick=e=>{const b=e.target.closest("button");if(!b)return;const p=picks(cur),i=p.indexOf(b.dataset.id);i<0?p.push(b.dataset.id):p.splice(i,1);mark();stock();total()};
$(".mn-q").onclick=useQ;
if(!still&&matchMedia("(hover:hover)").matches)box.addEventListener("pointermove",e=>{const r=box.getBoundingClientRect();box.style.setProperty("--mx",((e.clientX-r.left)/r.width*2-1).toFixed(3));box.style.setProperty("--my",((e.clientY-r.top)/r.height*2-1).toFixed(3))});
let rz=0,lw=innerWidth;addEventListener("resize",()=>{if(PH&&innerWidth===lw)return;lw=innerWidth;clearTimeout(rz);rz=setTimeout(()=>{if(!leg)return;leg.e=layLeg(leg.im,leg.l);if(leg.q>=1){leg.im.style.opacity=1}[...things.children].forEach(e=>{delete e.__w});if(!still){}picks(cur).slice().reverse().forEach((id,n)=>{const e=[...things.children].find(c=>c.dataset.id===id&&!c.dataset.out);if(e)spot(e,n,D[cur].items.find(x=>x[1]===id))})},160)});
/* nothing loads until the visitor is close to it */
const go=new IntersectionObserver(es=>{if(!es.some(x=>x.isIntersecting))return;go.disconnect();if(FX.ok)glow=FX.view($(".mn-light"),{world:"rift",bare:true,q:()=>leg&&leg.q<1&&leg.gate||null});const l=cur||"wraith";cur="";leg=null;show(l,false);
 fetch(API+"/api/builder/pricing",{cache:"no-store"}).then(r=>r.ok?r.json():0).then(d=>{if(!d||!Array.isArray(d.items))return;live=new Map(d.items.filter(i=>i&&i.id).map(i=>[i.id,i]));if(Number(d.base_price)>=0){base=Number(d.base_price);baseWas=Number(d.base_was)||0}for(const l in on)on[l]=on[l].filter(id=>cost(D[l].items.find(x=>x[1]===id))!==null);list();total()}).catch(()=>{});
 near=true},{rootMargin:"0px 0px -25% 0px"});
go.observe(box);
/* for the film about how it is made: this Legend with what is picked here, and a few more things people often add */
function film(){const l=cur||"wraith",k=x=>skin(x)?"fig":"melee",P=picks(l).map(id=>D[l].items.find(x=>x[1]===id)).filter(Boolean).slice(0,3),pr=D[l].items.find(x=>x[3]==="prestige"&&!P.includes(x)),I=P.map(x=>({src:src(x[4]),kind:k(x)}));I.sort((a,b)=>(a.kind==="fig")-(b.kind==="fig"));
 I.push({src:"./assets/art/shards-heirloom.webp",kind:"gem"});if(pr&&I.length<4)I.push({src:src(pr[4]),kind:"fig"});if(I.length<4)I.push({src:"./assets/build/m-void-disruption.webp",kind:"gun"});return{leg:l,items:I}}
window.MAINS={film,show,get cur(){return cur},get q(){return leg?leg.q:1},picks:()=>picks(cur),done(){if(leg){leg.q=1;step()}}};
})();
