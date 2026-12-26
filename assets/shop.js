/* Shop filters, picture categories, and the full account view. */
(()=>{
"use strict";
const $=id=>document.getElementById(id),R=Math,E=marketEscape,{ART,look,money,lines,turn,box,still,FACE,legSrc,legName,face,fit,isGun}=AC;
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
 $("legends").replaceChildren(...groups.map(g=>{const art=ART.find(x=>x.group===g),b=document.createElement("button");b.type="button";b.dataset.g=g;b.innerHTML=`<img src="${art.src}" alt=""><span>${LEG[g]}</span>`;return b}));$("own").hidden=!groups.length;
 const S=new Set();list.forEach(a=>Object.keys(APEX.seasons(a)).forEach(n=>S.add(Number(n))));
 $("fSeason").innerHTML='<option value="0">Any ranked season</option>'+[...S].sort((a,b)=>b-a).map(n=>`<option value="${n}">Season ${n} badge</option>`).join("");
 const cheap=list.filter(a=>a.price<=200),count=(k,n)=>{const el=document.querySelector(`[data-cat="${k}"] small`);if(el)el.textContent=`${n} account${n===1?"":"s"}`;const t=document.querySelector(`[data-cat="${k}"]`);if(t)t.disabled=!n};
 count("predator",list.filter(marketIsPredator).length);count("mythics",list.filter(a=>Number(a.mythics)>0).length);count("cheap",cheap.length);paint();
}

/* ---- full account view ---- */
const modal=$("accountModal"),insp=$("inspect");let openId=0,spot=null;
{const set=w=>{if(insp.__view){insp.__view.want=w;FX.kick()}};insp.addEventListener("pointerdown",()=>set(1));["pointerup","pointercancel","pointerleave"].forEach(n=>insp.addEventListener(n,()=>set(.3)))}
const code=a=>(String(a.title).match(/#(\d{2,6})/)||[])[1]||"";
function show(a){
 openId=Number(a.id);const L=look(a.id),items=L.all.filter(x=>x.label),s=APEX.seasons(a);let at=0;
 /* the mythic wall: everything we can show, biggest things first. Point at one and it powers up, click and it goes in the Legend's place */
 const wallEl=$("inspectTabs"),kind=x=>x.group?0:/^(void-disruption|apex-)/.test(x.id)?1:2,names=["Mythics","Mythic weapons and prestige skins","Reactive skins"],extra=APEX.named(a);
 wallEl.innerHTML=items.length>1?names.map((t,g)=>{const l=items.filter(x=>kind(x)===g);return l.length?`<h3>${t}</h3><div class="mw${g===2?" low":""}">${l.map(x=>`<button type="button" data-i="${items.indexOf(x)}" aria-pressed="${items.indexOf(x)===0}"><i></i><span>${E(x.label)}</span></button>`).join("")}</div>`:""}).join("")+(extra.length?`<p>Also on it: ${extra.map(E).join(", ")}</p>`:""):(items[0]?`<p>${E(items[0].label)}</p>`:"")+(extra.length?`<p>Also on it: ${extra.map(E).join(", ")}</p>`:"");
 const put=(i,d)=>{const it=(items[i]||L.items[0]),W=insp.clientWidth,H=insp.clientHeight,CX=W*(W>560?.68:.62),CY=H*(W>560?.56:.62),deg=turn(it.ang,it.ang!=null&&R.abs(it.ang)<=30?[-14]:[-46,46]),[bw,bh,ox,oy]=box(it,deg),k=R.min(W*(W>560?.56:.7)/bw,H*(W>560?.74:.56)/bh,1.6),im=new Image();im.src=it.src;im.alt=it.label||"";im.style.width=it.w*k+"px";im.style.left=CX+"px";im.style.top=CY+"px";const base=`translate(-50%,-50%) translate(${-ox*k}px,${-oy*k}px)`;im.style.transform=`${base} rotate(${deg}deg)`;
  spot={src:it.src,ang:it.ang,deg,w:it.w*k,h:it.hh*k,x:CX-ox*k,y:CY-oy*k};if(insp.__view){insp.__view.c=0;insp.__view.done=false}const old=insp.querySelector("img:not(.fx-world):not(.insp-leg):not(.gone)");old&&old.classList.add("gone");insp.insertBefore(im,insp.querySelector(".fx-energy"));if(old)still||!d?old.remove():old.animate([{opacity:1},{opacity:0,translate:`${-d*45}% 0`}],{duration:380,easing:"cubic-bezier(.5,0,.8,.4)"}).finished.then(()=>old.remove());
  if(!still)im.animate([{translate:`${(d||1)*60}% 0`,opacity:0,rotate:`${(d||1)*24}deg`},{translate:"0 0",opacity:1,rotate:"0deg"}],{duration:720,easing:"cubic-bezier(.16,1,.3,1)"});at=i};
 FX.drop(insp.__view);insp.replaceChildren();spot=null;{const v=insp.__view=FX.view(insp,{world:L.world,items:()=>spot?[spot]:[],modal:true});v.want=.3;v.on=true}
 {const g=new Image();g.className="insp-leg";g.alt=legName(L.leg);g.onerror=()=>g.remove();g.src=legSrc(L.leg);insp.append(g);const lay=()=>{const W=insp.clientWidth,H=insp.clientHeight,k=H*1.02/630;g.style.width=1120*k+"px";g.style.height=630*k+"px";g.style.left=W*(W>560?.32:.4)-(FACE[L.leg][0]*.6+224)*k+"px";g.style.top=H*.04+"px"};requestAnimationFrame(lay)}
 requestAnimationFrame(()=>{put(0,0);FX.kick()});
 let hot=null;FX.drop(wallEl.__view);if(items.length>1){const lay=()=>{wallEl.querySelectorAll("[data-i]").forEach(b=>{const it=items[b.dataset.i],h=b.firstChild,W=h.clientWidth,H=h.clientHeight,p=fit(it,W/2,H/2,W*(isGun(it)?.92:.8),H*.84,isGun(it)?[-14]:[-56,56]);h.innerHTML="";const im=new Image();im.src=it.src;im.alt="";im.loading="lazy";im.decoding="async";im.style.cssText=p.css;h.append(im);b.__p=p;b.__it=it})};requestAnimationFrame(lay);
  const v=wallEl.__view=FX.view(wallEl,{world:L.world,bare:true,modal:true,items:()=>{if(!hot||!hot.__p)return[];const h=hot.firstChild,r=h.getBoundingClientRect(),o=wallEl.getBoundingClientRect();return[{...hot.__p,x:hot.__p.x+r.left-o.left,y:hot.__p.y+r.top-o.top,world:FX.pick(hot.__it)}]}});v.on=true;
  wallEl.onpointerover=e=>{const b=e.target.closest("[data-i]");if(b&&b!==hot){hot=b;v.c=Math.min(v.c,.15);v.want=.8;FX.kick()}};wallEl.onpointerleave=()=>{v.want=0};wallEl.onfocusin=wallEl.onpointerover;wallEl.__lay=lay}
 $("inspectTabs").onclick=e=>{const b=e.target.closest("[data-i]");if(!b||Number(b.dataset.i)===at)return;const i=Number(b.dataset.i);wallEl.querySelectorAll("[data-i]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));put(i,i>at?1:-1);const r=insp.getBoundingClientRect();if(r.bottom<innerHeight*.45)insp.scrollIntoView({behavior:still?"auto":"smooth",block:"start"})};
 {const l=lines(a),c0=code(a);$("accountModalTitle").innerHTML=(c0?`<small>#${c0}</small>`:"")+E(l[0]||a.title)+(l[1]?`<span>${E(l.slice(1).join(" "))}</span>`:"")}
 $("inspectLeads").innerHTML=APEX.leads(a.id).map(t=>`<li>${t}</li>`).join("");
 $("inspectTrack").innerHTML=APEX.stats(a).map(t=>`<div${t.best?' class="top"':""}><dt>${t.label}</dt><dd>${t.text}</dd><i style="--v:${t.share.toFixed(3)}"></i></div>`).join("");
 $("inspectWorks").innerHTML="<h3>Works on</h3>"+acWorks(a);
 const near=APEX.similar(a,x=>look(x.id).all.map(y=>y.group||y.src),3);$("inspectLike").innerHTML=near.length?`<h3>Similar accounts</h3><div>${near.map(b=>`<button type="button" data-like="${b.id}" ><i style="${face(look(b.id).leg,150,104,230)}"></i><span>${E(lines(b).join(" "))}</span><b>${money(b.price)}</b></button>`).join("")}</div>`:"";
 document.querySelectorAll("#accountModalDescription .ac-desc-sec").forEach(d=>{const h=d.querySelector("h4");if(h){const t=h.textContent.trim().toUpperCase();if(t==="RANKED")d.remove();else h.textContent={MYTHICS:"Mythics",COLLECTION:"Collection",DELIVERY:"Delivery"}[t]||h.textContent}});
 const n=Object.keys(s).length;$("inspectSeas").innerHTML=n?`<h3>Ranked record</h3>${acSeasonList(a,40)}`:"";
 const heir=L.all.some(x=>x.group&&x.group!=="raptor");$("inspectPacks").hidden=!heir;
 const c=code(a);if(c)history.replaceState(null,"","#"+c);
}
const fill=window.ac15PopulateModal;window.ac15PopulateModal=a=>{fill&&fill(a);show(a)};
const shut=()=>{if(location.hash&&/^#\d+$/.test(location.hash))history.replaceState(null,"",location.pathname+location.search)};
new MutationObserver(()=>{if(!modal.classList.contains("open")&&openId){openId=0;FX.drop(insp.__view);insp.__view=null;FX.drop($("inspectTabs").__view);$("inspectTabs").__view=null;shut();FX.kick()}}).observe(modal,{attributes:true,attributeFilter:["class"]});
const step=d=>{const i=list.findIndex(a=>Number(a.id)===openId);if(i>=0){openAccountDetails(list[(i+d+list.length)%list.length].id);modal.scrollTop=0}};
$("inspectLike").onclick=e=>{const b=e.target.closest("[data-like]");if(b){openAccountDetails(b.dataset.like);modal.scrollTop=0}};
$("inspectPrev").onclick=()=>step(-1);$("inspectNext").onclick=()=>step(1);
$("inspectLink").onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(location.href);b.textContent="Link copied"}catch(x){b.textContent=location.hash}setTimeout(()=>b.textContent="Copy link",1800)};
addEventListener("resize",()=>{const w=$("inspectTabs");if(openId&&w.__lay)w.__lay()});
function fromHash(){const m=location.hash.match(/^#(\d{2,6})$/);if(!m)return;const a=list.find(x=>code(x)===m[1]);if(a)openAccountDetails(a.id)}
addEventListener("hashchange",fromHash);
document.querySelectorAll(".cat[data-world]").forEach(c=>FX.view(c,{world:c.dataset.world}));
window.acReady=l=>{const first=!list.length;list=l;if(!l.length)return;setup();window.acCount(document.querySelectorAll(".acard").length);if(first)fromHash()};
})();
