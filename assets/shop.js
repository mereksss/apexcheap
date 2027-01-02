/* Shop filters, picture categories, and the full account view. */
(()=>{
"use strict";
const $=id=>document.getElementById(id),R=Math,E=marketEscape,{ART,look,money,lines,turn,box,still,FACE,legSrc,legName,face,fit,isGun,PW,arrive,LITE,SM}=AC,legH=l=>`./assets/legends/${l}-h${LITE?"s":""}.webp?v=750`;
const LEG={raptor:"Raptor's Claw",shards:"Shards",bangalore:"Bangalore",horizon:"Horizon",wraith:"Wraith",valkyrie:"Valkyrie",bloodhound:"Bloodhound",lifeline:"Lifeline",pathfinder:"Pathfinder",octane:"Octane",mirage:"Mirage",caustic:"Caustic",gibraltar:"Gibraltar",revenant:"Revenant",rampart:"Rampart",wattson:"Wattson",crypto:"Crypto",loba:"Loba",seer:"Seer",ash:"Ash",fuse:"Fuse",buster:"Buster Sword"};
let list=[],own="",season=0,price="",plat="";
const has=(a,g)=>{const L=look(a.id);return L.all.some(x=>x.group===g)||L.also.includes(g)};
window.acFits=a=>{const p=Number(a.price),[lo,hi]=price?price.split("-").map(Number):[0,1e9];
 return (!own||has(a,own))&&(!season||!!APEX.seasons(a)[season])&&p>=lo&&p<=hi&&APEX.runsOn(a,plat)};
const draw=()=>{paint();marketAnimate()};
function paint(){$("legends").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.g===own)));
 $("fPrice").value=price;$("fSeason").value=String(season);$("fPlat").value=plat;["fPrice","fPlat"].forEach(i=>$(i).classList.toggle("on",!!$(i).value));$("fSeason").classList.toggle("on",!!season)}
function setKind(k){document.querySelector(`[data-market-filter="${k}"]`).click()}
window.acCount=n=>{const active=own||season||price||plat||marketFilter!=="all"||marketQuery;$("barCount").textContent=active?`${n} of ${list.length} accounts`:"";$("barClear").hidden=!active};
function clear(){own="";season=0;price="";plat="";marketQuery="";$("marketSearch").value="";paint();setKind("all")}
$("barClear").onclick=clear;
$("legends").onclick=e=>{const b=e.target.closest("button");if(b){own=own===b.dataset.g?"":b.dataset.g;draw()}};
$("fPrice").onchange=e=>{price=e.target.value;draw()};$("fSeason").onchange=e=>{season=Number(e.target.value);draw()};$("fPlat").onchange=e=>{plat=e.target.value;draw()};
document.addEventListener("click",e=>{if(e.target.closest("[data-clear]"))clear();const c=e.target.closest("[data-cat]");if(!c)return;own="";season=0;plat="";price=c.dataset.cat==="cheap"?"0-200":"";paint();setKind(c.dataset.cat==="cheap"?"all":c.dataset.cat);$("accounts").scrollIntoView({behavior:still?"auto":"smooth"})});
function setup(){
 const groups=["wraith",...new Set(list.flatMap(a=>look(a.id).all.map(x=>x.group)).filter(g=>g&&LEG[g]))].filter((g,i,l)=>l.indexOf(g)===i&&list.some(a=>has(a,g)));
 $("legends").replaceChildren(...groups.map(g=>{const art=ART.find(x=>x.group===g),b=document.createElement("button");b.type="button";b.dataset.g=g;b.innerHTML=`<img src="${SM(art.src)}" alt="" loading="lazy" decoding="async"><span>${LEG[g]}</span>`;return b}));$("own").hidden=!groups.length;
 const S=new Set();list.forEach(a=>Object.keys(APEX.seasons(a)).forEach(n=>S.add(Number(n))));
 $("fSeason").innerHTML='<option value="0">Any ranked season</option>'+[...S].sort((a,b)=>b-a).map(n=>`<option value="${n}">Season ${n} badge</option>`).join("");
 const cheap=list.filter(a=>a.price<=200),count=(k,n)=>{const el=document.querySelector(`[data-cat="${k}"] small`);if(el)el.textContent=`${n} account${n===1?"":"s"}`;const t=document.querySelector(`[data-cat="${k}"]`);if(t)t.disabled=!n};
 count("predator",list.filter(marketIsPredator).length);count("mythics",list.filter(a=>Number(a.mythics)>0).length);count("cheap",cheap.length);paint();
}

/* ---- full account view: every item takes its turn in front, with the Legend it belongs to ---- */
const modal=$("accountModal"),insp=$("inspect"),itemBox=$("spItem"),legBox=$("spLegs"),strip=$("spStrip"),word=$("spWord");
let openId=0,spot=null,at=0,items=[],home="wraith",scene=null,hold=false;
const code=a=>(String(a.title).match(/#(\d{2,6})/)||[])[1]||"";
const cap1=t=>t.charAt(0).toUpperCase()+t.slice(1);
const whose=it=>{const l=(it.id.match(/^p-(.+)$/)||it.id.match(/-([a-z]+)-tier/)||[])[1];return l?legName(l):""};
/* what it is, whose it is, and the big word behind it */
function about(it){
 if(it.note)return{word:"",kind:it.note,leg:it.group?home:""};
 if(it.sort==="H")return{word:"Mythic",kind:"Mythic melee",leg:home};
 if(it.on)return{word:gunny(it)?"":it.on||"",kind:`${it.on} ${it.kind}`,leg:""};
 if(gunny(it))return{word:"",kind:/^void-disruption/.test(it.id)?"R-301 mythic weapon":"Reactive skin",leg:""};
 if(FACE[it.group])return{word:legName(it.group),kind:`${legName(it.group)} heirloom`,leg:it.group};
 if(it.group==="shards")return{word:"Shards",kind:"Unlocks a mythic of your choice in the game's store",leg:home};
 if(it.group==="buster")return{word:"Sword",kind:"Mythic melee",leg:home};
 if(it.group)return{word:"Mythic",kind:"Mythic melee",leg:home};
 if(tall(it))return{word:whose(it),kind:`${whose(it)} prestige skin`.trim(),leg:""};
 return{word:it.label||"",kind:"Reactive skin",leg:home};
}
window.acShows=a=>look(a.id).items.some(x=>x.label&&!/badge$/i.test(x.label));
/* guns get the stage to themselves, the way the game shows them */
const gunny=it=>!!it.shot&&it.sort!=="P"&&it.sort!=="H"||!it.group&&!!it.w&&it.ang!=null&&R.abs(it.ang)<=30&&it.w>it.hh*1.6;
const rank=x=>x.group?0:x.sort==="M"||x.sort==="P"||/^(void-disruption|apex-|[pm]-)/.test(x.id)?1:x.sort==="L"||/legendary|collab|Prime/.test(x.note||"")?3:2;
const tall=it=>it.sort==="P"||/^(apex|p)-/.test(it.id);
/* free space for the item: from the top of the banner down to its name */
function room(){const g=$("spGap").getBoundingClientRect(),c=insp.querySelector(".sp-cap").getBoundingClientRect(),h=Math.max(g.height,c.top-g.top-8);return{left:g.left,top:g.top,width:g.width,height:h}}
function place(it){
 const o=insp.getBoundingClientRect(),g=room(),slim=innerWidth<=760||innerWidth<innerHeight*.9,W=o.width,H=o.height,gx=g.left-o.left,gy=g.top-o.top,gun=gunny(it);
 if(it.sort==="H")return fit(it,gx+g.width*(slim?.5:.3),gy+g.height*.5,g.width*(slim?.8:.5),g.height*(slim?1:.98),[it.ang||0],1.4);
 if(gun)return fit(it,gx+g.width*(slim?.5:.52),gy+g.height*(slim?.54:.5),g.width*(slim?.96:.93),g.height*(slim?.94:.92),[it.ang],1.5);
 if(tall(it))return fit(it,gx+g.width*(slim?.5:.55),gy+g.height*.52,g.width*.62,g.height*(slim?1.04:1.06),[0]);
 if(slim&&it.group==="shards")return fit(it,gx+g.width*.75,gy+g.height*.70,g.width*.50,g.height*.52,[0],1.2);
 const wants=isGun(it)?[-12]:[-46,46],mw=g.width*(slim?.92:.52),mh=g.height*(slim?.66:.9);
 return fit(it,gx+g.width*(slim?.54:.36),gy+g.height*(slim?.65:.5),R.min(mw,760),mh,wants,1.5);
}
/* the Legend in the scene: comes in with the ability on their Q, and can use it again */
let leg=null,base=null,move=null,arf=0,alast=0,later=0;
function layLeg(im,l){
 const o=insp.getBoundingClientRect(),g=room(),slim=innerWidth<=760||innerWidth<innerHeight*.9,H=slim?g.height*1.25:R.min(o.height*1.30,o.width*.82),k=H/630,x=(g.left-o.left)+g.width*(slim?.5:.76)-(FACE[l][0]*.6+224)*k,y=slim?g.top-o.top-g.height*.12:R.min(o.height*.02,o.height*.27-FACE[l][1]*k);
 im.style.width=1120*k+"px";im.style.height=H+"px";im.style.left=x+"px";im.style.top=y+"px";return{leg:l,w:1120*k,h:H,x:x+560*k,y:y+H/2};
}
function drawLeg(){
 const W=insp.clientWidth,H=insp.clientHeight,q=leg.q,A=arrive(leg.e,q,W,H),st=leg.im.style;
 if(leg.again){const m=PW[leg.l],own=m[3]>7,s=R.sin(q*R.PI),k=leg.e.h;if(!own){A.gate.x-=A.dx/H;if(m[3]!==3)A.gate.y+=A.dy/H}
  let dx=0,dy=0,op=1,sc=1;if(m[0]===2)dy=-.09*k*R.sin(R.pow(q,.7)*R.PI);else if(m[0]===3)dy=-.1*k*s;else if(m[0]===8){op=1-.72*R.pow(s,.6);dx=.03*W*R.sin(q*R.PI*2)}else if(m[0]===10)dx=-.05*W*s;else if(m[0]===6){dx=.05*W*s;dy=-.08*k*s}else if(m[0]===7)dy=-.05*k*s;else sc=1+.025*s;
  st.opacity=op;st.clipPath="none";st.transform=`translate(${dx}px,${dy}px) scale(${sc})`}
 else{st.opacity=A.op;st.clipPath=A.clip;st.transform=`translate(${A.dx}px,${A.dy}px) rotate(${A.rz}deg) scale(${A.sc})`}
 leg.gate=A.gate;if(q>=1){st.opacity=1;st.clipPath="none";st.transform="none"}
}
function legend(l){
 if(leg&&leg.l===l)return;const old=leg;leg=null;
 [...legBox.children].forEach(x=>{if(x.dataset.out)return;x.dataset.out=1;if(still){x.remove();return}x.animate([{opacity:getComputedStyle(x).opacity,translate:"0 0"},{opacity:0,translate:"-5% 0"}],{duration:380,easing:"cubic-bezier(.5,0,.8,.4)",fill:"forwards"}).finished.then(()=>x.remove(),()=>x.remove())});
 const b=$("spQ");b.hidden=!l;if(!l)return;b.querySelector("span").textContent=PW[l][4];b.querySelector("i").style.setProperty("--ic",`url("${new URL(`./assets/abilities/${l}.svg`,location.href).href}")`);b.title=`${legName(l)}'s ability`;
 const im=new Image();im.alt="";im.dataset.l=l;im.onerror=()=>{im.remove();if(leg&&leg.im===im)leg.q=1};im.src=legH(l);const e=layLeg(im,l);legBox.append(im);leg={l,im,e,q:still||PH?1:0,d:PW[l][3]>7?2.1:1.5};if(!still&&!PH)im.style.opacity=0;run();
}
function useQ(){if(still||!leg||leg.q<1)return;leg.q=0;leg.again=true;run()}
/* the item in front */
function build(it,css){const el=document.createElement("div"),im=new Image();el.className="sp-it"+(/^p-/.test(it.id)?" bust":"");el.style.cssText=css;im.alt="";im.decoding="async";im.src=it.src;el.append(im);return el}
const PH=matchMedia("(max-width:760px),(hover:none) and (pointer:coarse)").matches;
function run(){if(arf||still)return;alast=performance.now();arf=requestAnimationFrame(frame)}
function frame(now){
 arf=0;const dt=R.min(.1,(now-alast)/1000);alast=now;if(!openId)return;let busy=false;
 if(leg&&leg.q<1){if(leg.im.complete&&leg.im.naturalWidth){leg.q=R.min(1,leg.q+dt/leg.d);const v=glowQ;if(v&&v.want!==1){v.want=1;v.c=.5;FX.kick()}}drawLeg();busy=true}else if(glowQ&&glowQ.want){glowQ.want=0}
 if(busy)arf=requestAnimationFrame(frame);
}
let glowQ=null;
function sizeWord(t){word.textContent=t;word.style.fontSize="100px";const g=$("spGap"),w=word.scrollWidth||1;word.style.fontSize=R.min(100*(innerWidth<=760?insp.clientWidth*.94:g.clientWidth*1.02)/w,insp.clientHeight*.5)+"px"}
/* the cover runs through the heirlooms. Everything else waits for a tap */
function loop(){for(const k of[0,1,9]){const l=items.map((x,i)=>rank(x)<=k?i:-1).filter(i=>i>=0);if(l.length>1)return l}return[]}
const inLoop=it=>loop().includes(items.indexOf(it));
/* the same item in a view of its own, with everything else on this account behind the arrows */
/* bring item i to the front; d is the way it travels */
function put(i,d){
 const it=items[i];if(!it)return;at=i;const n=about(it),p=spot=base=place(it),v=itemBox.__view;
 [...itemBox.children].forEach(o=>{if(o.dataset.out)return;o.dataset.out=1;if(still||!d){o.remove();return}o.animate([{opacity:1,translate:"0 0"},{opacity:0,translate:`${-d*46}% 6%`,rotate:`${-d*10}deg`}],{duration:380,easing:"cubic-bezier(.55,0,.85,.4)",fill:"forwards"}).finished.then(()=>o.remove(),()=>o.remove())});
 const im=build(it,p.css);itemBox.prepend(im);
 if(!still){im.animate(tall(it)?[{opacity:0,translate:"0 16%"},{opacity:1,translate:"0 0"}]:[{opacity:0,translate:`${(d||1)*62}% -8%`,rotate:`${(d||1)*16}deg`},{opacity:1,offset:.45},{opacity:1,translate:"0 0",rotate:"0deg"}],{duration:820,delay:d?110:240,easing:"cubic-bezier(.16,1,.3,1)",fill:"backwards"})}
 if(v){v.c=0;v.done=false;v.world=FX.pick(it);v.want=0;clearTimeout(v.lag);v.lag=setTimeout(()=>{v.want=PH?0:calm(it);if(!PH)FX.kick()},still?0:620)}
 insp.classList.toggle("armory",gunny(it));insp.classList.toggle("solo",!inLoop(it));legend(n.leg);sizeWord(n.word);if(!still)word.animate([{opacity:0,translate:`${(d||1)*-7}% 0`},{opacity:1,translate:"0 0"}],{duration:900,easing:"cubic-bezier(.16,1,.3,1)"});
 $("spName").textContent=it.label;$("spKind").textContent=cap1(n.kind);$("spCount").textContent=items.length>1?`${i+1} of ${items.length}`:"";
 if(!still&&d)["spName","spKind"].forEach((k,q)=>$(k).animate([{opacity:0,translate:`${d*26}px 0`},{opacity:1,translate:"0 0"}],{duration:520,delay:120+q*60,easing:"cubic-bezier(.16,1,.3,1)",fill:"backwards"}));
 strip.querySelectorAll("button").forEach((b,k)=>{b.setAttribute("aria-pressed",String(k===i));if(k===i){const l=b.offsetLeft-strip.clientWidth/2+b.offsetWidth/2;if(strip.scrollWidth>strip.clientWidth+4)strip.scrollTo({left:l,behavior:still||!d?"auto":"smooth"})}});
 $("inspectTabs").querySelectorAll("[data-i]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.i)===i)));
 /* have the next one ready before its turn */
 const lp=loop(),nx=items[lp.includes(i)?lp[(lp.indexOf(i)+1)%lp.length]:(i+1)%items.length];if(nx&&nx!==it){new Image().src=nx.src;const l=about(nx).leg;if(l)new Image().src=legH(l)}
}
const calm=it=>gunny(it)||it.sort==="H"?0:.2;
const pause=x=>{insp.classList.toggle("paused",x);$("spPlay").setAttribute("aria-label",x?"Play":"Pause")};
const turnTo=(i,stop)=>{if(i===at)return;const n=items.length;if(stop)pause(true);put((i+n)%n,i>at?1:-1)};
strip.addEventListener("animationend",e=>{if(e.animationName!=="sp-run"||!openId||!inLoop(items[at]))return;const l=loop(),i=l[(l.indexOf(at)+1)%l.length];if(i!==at)put(i,1)});
strip.onclick=e=>{const b=e.target.closest("button");if(b)turnTo(Number(b.dataset.i),true)};
$("spPlay").onclick=()=>pause(!insp.classList.contains("paused"));
insp.addEventListener("pointerdown",e=>{if(e.target.closest("button,a,.sp-bar"))return;hold=performance.now();insp.classList.add("held");const v=itemBox.__view;if(v&&!PH&&calm(items[at])){v.want=.8;FX.kick()}});
["pointerup","pointercancel","pointerleave"].forEach(n=>insp.addEventListener(n,()=>{if(!hold)return;hold=false;insp.classList.remove("held");const v=itemBox.__view;if(v)v.want=PH?0:calm(items[at])}));
$("spQ").onclick=useQ;
if(!still&&matchMedia("(hover:hover)").matches)insp.addEventListener("pointermove",e=>{const r=insp.getBoundingClientRect();insp.style.setProperty("--mx",((e.clientX-r.left)/r.width*2-1).toFixed(3));insp.style.setProperty("--my",((e.clientY-r.top)/r.height*2-1).toFixed(3))});
new IntersectionObserver(es=>insp.classList.toggle("off",!es[0].isIntersecting),{threshold:.35}).observe(insp);
function show(a){
 openId=Number(a.id);const L=look(a.id),s=APEX.seasons(a),kind=rank,names=["Mythics","Mythic weapons and prestige skins","Reactive skins","Legendary skins"],extra=APEX.named(a).filter(n=>/\(|\d/.test(n)||!L.items.some(x=>x.label&&n.toLowerCase().includes(x.label.toLowerCase()))),also=extra.length?`<p>Also on it: ${extra.map(E).join(", ")}</p>`:"";
 home=L.leg;{const l=L.all.filter(x=>x.label),f=l[0];items=l.map((x,i)=>[x,i]).sort((p,q)=>(q[0]===f)-(p[0]===f)||kind(p[0])-kind(q[0])||p[1]-q[1]).map(x=>x[0])}
 const known=window.acShows(a);insp.classList.toggle("bare",!known);if(!known)items=L.items.slice(0,1).map(x=>({...x,label:x.label||""}));
 {const w=AC.words(a),c0=code(a);$("accountModalTitle").innerHTML=(c0?`<small>#${c0}</small>`:"")+E(w.own.join(", ")||w.rk[0]||a.title)+(w.rk.length&&w.own.length?`<span>${E(w.rk.join(" "))}</span>`:"")}
 $("inspectLeads").innerHTML=APEX.leads(a.id).slice(0,1).map(t=>`<li>${t}</li>`).join("");
 $("inspectTrack").innerHTML=APEX.stats(a).map(t=>`<div${t.best?' class="top"':""}><dd>${t.text}</dd><dt>${t.label}${t.best?", best in the shop":""}</dt></div>`).join("");
 $("inspectSeas").innerHTML=Object.keys(s).length?acSeasonList(a,40):"";$("inspectSeas").classList.toggle("many",Object.keys(s).length>4);
 /* the account's own video */
 {const v=APEX.video(a),b=$("accountModalShowcase"),t=$("spVid"),name=`${code(a)?"#"+code(a)+" ":""}${lines(a).join(" ")}`,go=e=>{if(v.yt||v.file){e.preventDefault();play(v,name)}};b.hidden=!v;t.hidden=!v||!(v.yt||v.file);if(v){b.href=v.url;b.innerHTML='<span class="lg">Watch video</span><span class="sm">Video</span>';b.onclick=go;t.onclick=go;const im=t.querySelector("img");im.hidden=!v.yt;if(v.yt){im.onload=()=>{if(im.naturalWidth<200&&!im.dataset.lo){im.dataset.lo=1;im.src=`https://i.ytimg.com/vi/${v.yt}/hqdefault.jpg`}};delete im.dataset.lo;im.src=`https://i.ytimg.com/vi/${v.yt}/maxresdefault.jpg`}}}
 $("inspectWorks").innerHTML="<h3>Works on</h3>"+acWorks(a);
 document.querySelectorAll("#accountModalDescription .ac-desc-sec").forEach(d=>{const h=d.querySelector("h4");if(h){const t=h.textContent.trim().toUpperCase();if(t==="RANKED")d.remove();else h.textContent=t.charAt(0)+t.slice(1).toLowerCase()}});
 $("spText").open=!LITE;$("spText").hidden=!$("accountModalDescription").textContent.trim();
 document.querySelectorAll("#accountModalDescription li,#accountModalDescription p").forEach(x=>{if(/https?:\/\/\S*youtu/i.test(x.textContent))x.remove()});
 const near=APEX.similar(a,x=>look(x.id).all.filter(y=>y.group).map(y=>y.group),3);$("inspectLike").innerHTML=near.length?`<h3>Similar accounts</h3><div>${near.map(b=>`<button type="button" data-like="${b.id}" ><i style="${face(look(b.id).leg,150,104,230)}"></i><span>${E(lines(b).join(" "))}</span><b>${money(b.price)}</b></button>`).join("")}</div>`:"";
 $("inspectPacks").hidden=!L.all.some(x=>x.group&&x.group!=="raptor");
 const wallEl=$("inspectTabs");
 wallEl.innerHTML=(known&&items.length>1?names.map((t,g)=>{const l=items.filter(x=>kind(x)===g);return l.length?`<h3>${t}</h3><div class="mw${g>1?" low":""}">${l.map(x=>`<button type="button" data-i="${items.indexOf(x)}"><i></i><span>${E(x.label)}</span></button>`).join("")}</div>`:""}).join(""):"")+also;
 strip.innerHTML=items.length>1?items.map((x,i)=>`<button type="button" data-i="${i}"${i&&(rank(x)>0)!==(rank(items[i-1])>0)?' class="cut"':""} title="${E(x.label)}" aria-label="${E(x.label)}"><img src="${SM(x.src)}" alt="" decoding="async"><i></i></button>`).join(""):"";$("spPlay").hidden=items.length<2;
 FX.drop(scene);FX.drop(itemBox.__view);FX.drop(glowQ);clearTimeout(later);move=null;leg=null;base=null;itemBox.replaceChildren();legBox.replaceChildren();spot=null;pause(still||PH);insp.classList.remove("held");
 scene=FX.view(insp,{world:L.world,modal:true});scene.on=true;
 glowQ=FX.view($("spLight"),{world:L.world,bare:true,modal:true,q:()=>leg&&leg.q<1&&leg.gate||null});glowQ.on=true;
 {const v=itemBox.__view=FX.view(itemBox,{world:L.world,bare:true,modal:true,over:$("spGlow"),items:()=>spot?[spot]:[]});v.on=true}
 requestAnimationFrame(()=>{put(0,0);FX.kick()});
 let hot=null;FX.drop(wallEl.__view);wallEl.__view=null;wallEl.__lay=null;
 if(wallEl.querySelector("[data-i]")){const lay=()=>{wallEl.querySelectorAll("[data-i]").forEach(b=>{const it=items[b.dataset.i],h=b.firstChild,W=h.clientWidth,H=h.clientHeight,g=gunny(it)||isGun(it),p=fit(it,W/2,H/2,W*(g?.92:.8),H*.86,it.shot?[it.ang||0]:gunny(it)?[it.ang]:g?[-12]:[-56,56]);h.innerHTML="";const im=new Image();im.loading="lazy";im.src=LITE?SM(it.src):it.src;im.alt="";im.decoding="async";im.style.cssText=p.css;h.append(im);b.__p=p;b.__it=it})};requestAnimationFrame(lay);
  const v=wallEl.__view=FX.view(wallEl,{world:L.world,bare:true,modal:true,items:()=>{if(!hot||!hot.__p)return[];const h=hot.firstChild,r=h.getBoundingClientRect(),o=wallEl.getBoundingClientRect();return[{...hot.__p,x:hot.__p.x+r.left-o.left,y:hot.__p.y+r.top-o.top,world:FX.pick(hot.__it)}]}});v.on=true;
  wallEl.onpointerover=e=>{const b=e.target.closest("[data-i]");if(b&&b!==hot&&!PH){hot=b;v.c=Math.min(v.c,.15);v.want=.8;FX.kick()}};wallEl.onpointerleave=()=>{v.want=0};wallEl.onfocusin=wallEl.onpointerover;wallEl.__lay=lay}
 wallEl.onclick=e=>{const b=e.target.closest("[data-i]");if(!b)return;turnTo(Number(b.dataset.i),true);insp.scrollIntoView({behavior:still?"auto":"smooth",block:"start"})};
 /* a sold one can't be bought: its button leads to building one like it */
 {const b=$("accountModalBuy"),o=$("pastGo"),n=document.querySelector(".account-buy-note");document.querySelectorAll(".gone-note").forEach(x=>x.remove());if(a.sold){b.hidden=true;$("accountModalPrice").innerHTML=`<small class="past-p">Sold<span class="lg">${a.when?" "+a.when:""}</span> for</small>${money(a.price)}`;if(n)n.hidden=true;if(!o){const l=document.createElement("a");l.id="pastGo";l.className="go";l.href="./custom-build.html";l.innerHTML='<span class="lg">Build one like it</span><span class="sm">Build similar</span>';b.after(l)}else o.hidden=false}else{b.hidden=false;if(n)n.hidden=false;if(o)o.hidden=true}modal.classList.toggle("past",!!a.sold)}
 const c=code(a);if(c)history.replaceState(null,"","#"+c);
}
/* video window: the account's own video, or the item in the game */
const tv=$("tv");let before=null,was=false;
function play(v,title){if(window.PULSE)PULSE("video",(String(title).match(/#\d{2,6}/)||[""])[0]);
 before=document.activeElement;was=insp.classList.contains("paused");pause(true);$("tvTitle").textContent=title;$("tvOut").href=v.url;$("tvOut").textContent=v.yt?"Open on YouTube":"Open in a new tab";const box=$("tvBox");box.replaceChildren();
 if(v.yt){const f=document.createElement("iframe");f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";f.title=title;f.src=`https://www.youtube-nocookie.com/embed/${v.yt}?autoplay=1&rel=0&playsinline=1${v.at?`&start=${v.at}`:""}`;box.append(f)}
 else{const m=document.createElement("video");m.src=v.file;m.controls=true;m.autoplay=true;m.playsInline=true;box.append(m)}
 tv.hidden=false;$("tvClose").focus();
}
function stop(){if(tv.hidden)return;tv.hidden=true;$("tvBox").replaceChildren();if(!was&&!still)pause(false);before&&before.isConnected&&before.focus()}
window.acPlay=play;
$("tvClose").onclick=stop;tv.onclick=e=>{if(e.target===tv)stop()};
addEventListener("keydown",e=>{
 if(!tv.hidden){if(e.key==="Escape"){e.stopImmediatePropagation();e.preventDefault();stop()}else if(e.key==="Tab"){e.preventDefault();e.stopImmediatePropagation();const f=[$("tvClose"),$("tvOut")];f[(f.indexOf(document.activeElement)+1)%2].focus()}else e.stopImmediatePropagation();return}
 if(!openId||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)||$("checkoutModal").classList.contains("open"))return;
 if(e.code==="KeyQ")useQ();else if((e.key==="ArrowRight"||e.key==="ArrowLeft")&&acGalleryImages.length<2&&items.length>1){const d=e.key==="ArrowRight"?1:-1;pause(true);put((at+d+items.length)%items.length,d)}
},true);
const fill=window.ac15PopulateModal;window.ac15PopulateModal=a=>{fill&&fill(a);show(a)};
const shut=()=>{if(location.hash&&/^#\d+$/.test(location.hash))history.replaceState(null,"",location.pathname+location.search)};
new MutationObserver(()=>{if(!modal.classList.contains("open")&&openId){openId=0;FX.drop(scene);scene=null;FX.drop(itemBox.__view);itemBox.__view=null;FX.drop(glowQ);glowQ=null;leg=null;strip.replaceChildren();stop();FX.drop($("inspectTabs").__view);$("inspectTabs").__view=null;shut();FX.kick()}}).observe(modal,{attributes:true,attributeFilter:["class"]});
const step=d=>{const S=openId>=1e6?window.AC_SOLD||[]:list,i=S.findIndex(a=>Number(a.id)===openId);if(i>=0){openAccountDetails(S[(i+d+S.length)%S.length].id);modal.scrollTop=0}};
$("inspectLike").onclick=e=>{const b=e.target.closest("[data-like]");if(b){openAccountDetails(b.dataset.like);modal.scrollTop=0}};
$("inspectPrev").onclick=()=>step(-1);$("inspectNext").onclick=()=>step(1);
/* the account's own link, which shows its picture where it is posted */
const own1=()=>{const c=(location.hash.match(/^#(\d{2,6})$/)||[])[1];return c&&(window.AC_SHARE||[]).includes(c)?new URL(`./a/${c}.html`,location.href).href:location.href};
$("inspectLink").onclick=async e=>{const b=e.currentTarget,u=own1();if(matchMedia("(pointer:coarse)").matches&&navigator.share){try{await navigator.share({title:$("accountModalTitle").textContent,url:u});return}catch(x){if(x.name==="AbortError")return}}try{await navigator.clipboard.writeText(u);b.textContent="Link copied"}catch(x){b.textContent=location.hash}setTimeout(()=>b.textContent="Copy link",1800)};
let rz=0,lw=innerWidth;addEventListener("resize",()=>{if(PH&&innerWidth===lw)return;lw=innerWidth;clearTimeout(rz);rz=setTimeout(()=>{if(!openId)return;const w=$("inspectTabs"),im=itemBox.querySelector(".sp-it:not([data-out])");w.__lay&&w.__lay();if(items[at]&&im){spot=base=place(items[at]);im.style.cssText=spot.css;sizeWord(word.textContent);const l=legBox.lastElementChild;if(l&&leg)leg.e=layLeg(l,l.dataset.l)}},120)});
function fromHash(){const m=location.hash.match(/^#(\d{2,6})$/);if(!m)return;const a=list.find(x=>code(x)===m[1]);if(a)openAccountDetails(a.id);else if(window.AC_PAST)AC_PAST.open(m[1]).catch(()=>{})}
addEventListener("hashchange",fromHash);
document.querySelectorAll(".cat[data-world]").forEach(c=>FX.view(c,{world:c.dataset.world}));
window.acReady=l=>{const first=!list.length;list=l;if(!l.length)return;setup();window.acCount(document.querySelectorAll(".acard").length);if(first)fromHash()};
})();
