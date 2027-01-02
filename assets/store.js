/* Matches each listing to its own item art, then runs the stage, the stock rows and the wall. */
(()=>{
"use strict";
const $=id=>document.getElementById(id),R=Math,mq=q=>matchMedia(q).matches;
const still=mq("(prefers-reduced-motion: reduce)");
/* a phone: nothing moves by itself, a picture that stands still costs no battery and never holds up your finger */
const PH=mq("(max-width:760px),(hover:none) and (pointer:coarse)"),amb=still||PH?0:1;
const ART=(window.AC_ART||[]).map(a=>({src:"./"+a[0],name:new RegExp(a[1],"i"),legend:a[2]?new RegExp(a[2],"i"):null,h:a[3],w:a[4],hh:a[5],ang:a[6],s:a[7],label:a[8],note:a[9]||"",id:a[0].split("/").pop().replace(/\.webp.*/,""),group:/^assets\/(?!skins|build\/[pmxs]-)/.test(a[0])?a[0].split("/")[2].split("-")[0]:""}));
const RANK={predator:{label:"Predator badge",src:"./studio-art/ranked-tier7-apex-predator.webp",h:22,w:400,hh:400,ang:null},master:{label:"Master badge",src:"./studio-art/ranked-tier6-master.webp",h:300,w:400,hh:400,ang:null}};
const looks=new Map();
/* "Lifeline: Revolutionary, Health Drain" are skins of that Legend. A weapon skin that has the same name is not what the line means */
let legLine=null,legId=null;
function find(a){
 if(!legLine){const n=Object.keys(FACE).map(k=>k==="mad-maggie"?"(?:mad[ -])?maggie":k).join("|");legLine=new RegExp(`^[^a-z\\n]*(?:${n})[ \\t]*[:\u2013\u2014"\u201c-][^\\n]*`,"gim");legId=new RegExp(`(?:^|-)(?:${n})(?:-|$)`)}
 const details=String(a.details||""),title=String(a.title||"");
 const all=(title+"\n"+details).replace(/[^·•\n]*\bkills?\b[^·•\n]*/gi," ")+"\n"+APEX.shown(a),no=APEX.not(a);
 const gear=all.replace(legLine,m=>" ".repeat(m.length)),where=x=>x.group||legId.test(x.id)?all:gear;
 const myth=title+"\n"+APEX.section(a,"MYTHICS");
 const named=ART.map(x=>({x,at:where(x).search(x.name)})).filter(o=>o.at>=0).sort((p,q)=>(q.x.group?1:0)-(p.x.group?1:0)||p.at-q.at).map(o=>o.x);
 const groups=new Set(named.map(x=>x.group).filter(Boolean));
 const byLegend=ART.filter(x=>x.legend&&!groups.has(x.group)).map(x=>({x,at:myth.search(x.legend)})).filter(o=>o.at>=0).sort((p,q)=>p.at-q.at).map(o=>o.x);
 const heir=named.filter(x=>x.group),rest=named.filter(x=>!x.group);
 const text=(title+"\n"+details).toLowerCase(),own=APEX.skins(a).map((x,i)=>[x,text.includes(x.label.toLowerCase())?i-99:i]).sort((p,q)=>p[1]-q[1]).map(p=>p[0]);
 const top=x=>x.group?0:x.sort==="M"||x.sort==="P"||/^(void-disruption|apex-|p-|m-)/.test(x.id)?1:2;
 return [...heir,...byLegend,...own,...rest.filter(x=>!own.some(o=>o.label.toLowerCase().includes(x.label.toLowerCase())))].filter(x=>!no.includes(x.group)).filter((x,i,l)=>l.findIndex(y=>y.src===x.src||y.label&&x.label&&y.label===x.label)===i).map((x,i)=>[x,i]).sort((p,q)=>top(p[0])-top(q[0])||p[1]-q[1]).map(p=>p[0]);
}
/* official Legend art: where the face is inside the 1120 x 630 picture */
const FACE={bangalore:[562,131],horizon:[480,108],pathfinder:[562,195],wraith:[597,174],revenant:[534,127],octane:[571,135],ash:[549,155],valkyrie:[599,146],bloodhound:[539,160],crypto:[528,183],loba:[543,122],caustic:[569,174],alter:[653,157],axle:[515,150],ballistic:[630,110],catalyst:[560,105],conduit:[572,152],fuse:[589,111],gibraltar:[525,140],lifeline:[565,262],"mad-maggie":[566,117],mirage:[572,152],newcastle:[548,157],rampart:[420,157],seer:[560,152],sparrow:[519,146],vantage:[560,146],wattson:[572,146]};
/* the head in the same picture: its middle, the middle of the face, the top of the hair */
const HEAD={"alter":[600,215,88],"ash":[541,150,44],"axle":[455,170,28],"ballistic":[680,118,56],"bangalore":[548,165,75],"bloodhound":[538,165,50],"catalyst":[528,165,76],"caustic":[556,148,72],"conduit":[551,165,93],"crypto":[522,195,112],"fuse":[510,108,41],"gibraltar":[522,165,70],"horizon":[482,112,42],"lifeline":[535,310,247],"loba":[548,135,34],"mad-maggie":[572,110,40],"mirage":[560,152,58],"newcastle":[525,140,68],"octane":[578,142,80],"pathfinder":[552,200,162],"rampart":[418,160,66],"revenant":[525,135,73],"seer":[562,170,68],"sparrow":[485,150,67],"valkyrie":[603,178,77],"vantage":[550,150,66],"wattson":[590,148,70],"wraith":[600,165,26]};
const KIN={vk:"valkyrie",bh:"bloodhound"},SPARE=["revenant","bloodhound","loba","crypto","caustic","lifeline","seer","fuse","gibraltar","wattson","mirage","rampart","newcastle","catalyst","alter","ballistic","conduit","vantage","sparrow","mad-maggie","axle","octane","pathfinder"];
/* phones get the lighter copies of the pictures */
const LITE=matchMedia("(max-width:760px)").matches,SM=s=>s.replace(/assets\/(art|build)\//,"assets/$1-m/");
const legSrc=(l,small)=>`./assets/legends/${l}${small||LITE?"-s":""}.webp`,legName=l=>l.replace("mad-maggie","mad maggie").replace(/\b\w/g,c=>c.toUpperCase());
/* who stands on the account: the Legend its heirloom belongs to, then the Legend it is played on most. An item any Legend can use can be shown with any of them. */
function cast(a,items,used){
 const t=String(a.title).toLowerCase().replace(/\bvalk\b/,"valkyrie"),d=String(a.details||""),own=[...new Set(items.map(x=>x.group).filter(g=>FACE[g]))].sort((p,q)=>(t.includes(q)?1:0)-(t.includes(p)?1:0)||(t.indexOf(p)-t.indexOf(q)));
 const kills=[...[...d.matchAll(/([\d,]+)\s+([A-Z][a-z]+(?: Maggie)?)\s+kills/g)].map(m=>[m[1],m[2]]),...[...d.matchAll(/([A-Z][a-z]+(?: Maggie)?)\s*[:\u2013-]\s*([\d,]+)\s+kills/gi)].map(m=>[m[2],m[1]])].map(m=>[Number(m[0].replace(/,/g,"")),m[1].toLowerCase().replace(" ","-")]).filter(k=>FACE[k[1]]).sort((p,q)=>q[0]-p[0]).map(k=>k[1]);
 const any=items.some(x=>!FACE[x.group]),free=l=>!used.has(l);
 return own.find(free)||kills.find(free)||(any||!items.length?SPARE.find(free):null)||own[0]||kills[0]||"wraith";
}
/* the one or two accounts that cost about twice as much as the usual one */
function golden(list){const p=list.map(a=>Number(a.price)||0).sort((x,y)=>x-y),mid=p[p.length>>1]||0;return new Set(list.length<2?[]:[...list].sort((x,y)=>y.price-x.price).slice(0,list.length<5?1:2).filter(a=>a.price>=400&&a.price>=mid*1.9).map(a=>Number(a.id)))}
function assign(list){
 const rich=golden(list),dear=[...list].sort((p,q)=>q.price-p.price||q.id-p.id).map(a=>a.id);
 looks.clear();const used=new Set(),worlds=new Set(),legs=new Set(),spare=["predator","reactor","hex","smoke","dive","portal","volt","toxic","rift","magma","frost","gravity","dawn"];
 for(const a of [...list].sort((p,q)=>q.id-p.id)){
  let items=find(a);const leg=cast(a,items,legs);legs.add(leg);
  /* the item in front is the one this Legend would hold */
  const at=f=>items.findIndex(x=>!FACE[x.group]&&f(x)),big=x=>x.group||/void disruption/i.test(x.label),k=[items.findIndex(x=>x.group===leg),at(x=>big(x)&&!used.has(x.label||x.src)),at(big),at(x=>!used.has(x.label||x.src)),at(()=>true)].find(n=>n>=0);
  if(k>0)items=[items[k],...items.filter((_,i)=>i!==k)];
  if(!items.length){const r=ac8Rank(a);items=[RANK[r]||{src:(ac19ImageList(a)[0]||"./assets/icon-cube-512.png"),h:345,w:1120,hh:630,ang:null}]}
  used.add(items[0].label||items[0].src);
  const preds=Object.values(APEX.seasons(a)).filter(x=>x.kind==="predator").length;
  const eve=AC_SALE.on(),world=[...(eve?a.id===dear[0]?["frost"]:a.id===dear[1]?["rift"]:[]:[]),FX.pick(items[0]),...(preds>2?["predator"]:[]),...items.slice(1).map(FX.pick),...spare].find(w=>!worlds.has(w)&&!(eve&&w==="frost"&&a.id!==dear[0]))||FX.pick(items[0]);worlds.add(world);
  looks.set(Number(a.id),{all:items,items,world,leg,gold:rich.has(Number(a.id)),also:APEX.not(a),melee:items.filter(x=>x.group&&x.group!=="shards")});
 }
}
/* a sold account has the same view as one for sale. Its id is its number plus a million */
const past=new Map();function pastLook(id){let L=past.get(id);if(L)return L;const a=(window.AC_SOLD||[]).find(x=>Number(x.id)===id);if(!a)return null;let items=find(a);const leg=cast(a,items,new Set()),k=[items.findIndex(x=>x.group===leg),items.findIndex(x=>!FACE[x.group]&&(x.group||/void disruption/i.test(x.label)))].find(n=>n>=0);if(k>0)items=[items[k],...items.filter((_,i)=>i!==k)];if(!items.length)items=[RANK[ac8Rank(a)]||{src:"./assets/icon-cube-512.png",h:345,w:112,hh:112,ang:null}];
 L={all:items,items,world:FX.pick(items[0]),leg,gold:false,also:APEX.not(a),melee:items.filter(x=>x.group&&x.group!=="shards")};past.set(id,L);return L}
const look=id=>looks.get(Number(id))||Number(id)>=1e6&&pastLook(Number(id))||{items:[],all:[],world:"predator",leg:"wraith"};
window.acHue=()=>258;
/* smallest turn that lays the long axis on one of the wanted angles */
function turn(ang,wants){if(ang==null)return 0;let best=999;for(const w of wants){const d=((w-ang+90)%180+180)%180-90;if(R.abs(d)<R.abs(best))best=d}return best}
/* size of the item itself once turned, and how far its middle sits from the picture's middle */
function reach(s,d){d=((d%360)+360)%360/15;const i=R.floor(d)%24,f=d-R.floor(d);return s[i]*(1-f)+s[(i+1)%24]*f}
function box(it,deg){if(!it.s)return[it.w,it.hh,0,0];const r=reach(it.s,-deg),l=reach(it.s,180-deg),b=reach(it.s,90-deg),t=reach(it.s,270-deg);return[r+l,b+t,(r-l)/2,(b-t)/2]}
/* these are drawn point down */
const FLIP=/wraith-(kunai|hope-dawn)|fuse-razor|raptor|death-duet/;
/* puts an item in a space: where its picture goes, and where the energy has to follow it */
function fit(it,X,Y,rw,rh,wants,max=9){const deg=turn(it.ang,wants),[bw,bh,ox,oy]=box(it,deg),k=R.min(rw/bw,rh/bh,max),w=it.w*k,h=it.hh*k,x=X-ox*k,y=Y-oy*k;return{src:it.src,ang:it.ang,deg,w,h,x,y,css:`width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;left:${(x-w/2).toFixed(1)}px;top:${(y-h/2).toFixed(1)}px;transform:rotate(${deg.toFixed(2)}deg)`}}
const isGun=it=>it.ang!=null&&!FACE[it.group]&&R.abs(it.ang)<=30&&it.w>it.hh*1.8;
/* heirlooms spread behind the Legend like a hand of cards: angle from straight up, size, turn */
function spread(items,arc,len,wide){const n=items.length;return items.map((it,i)=>{const th=n<2?0:arc[0]+(arc[1]-arc[0])*i/(n-1),up=it.ang==null?0:turn(it.ang,[-90])+(FLIP.test(it.id)?180:0),[bw,bh]=box(it,up),k=R.min(len/bh,wide/bw);return{it,th,deg:up+(it.ang==null?th*.45:th),w:it.w*k,h:it.hh*k}})}
const money=n=>"$"+Number(n||0).toLocaleString("en-US",{maximumFractionDigits:2});
const lines=a=>acSplitTitle(a.title).name.replace(/\s+/g," ").replace(/\s+,/g,",").split(/\s*[•|·]\s*/).filter(Boolean);
window.acFacts=function(a){
 const rank=String(a.ranks||"").replace(/\((#[\d,]+)\)/,"$1").replace(/\s*\([^)]*\)/g,"").replace(/\s[–-]\s/g," ").trim(),m=Number(a.mythics||0);
 return[(a.level?`Level ${Number(a.level).toLocaleString("en-US")}`:"")+(m?`${a.level?" with ":""}${m} mythic${m>1?"s":""}`:""),rank,String(a.platform||"").replace(/\s*·\s*/g,", ")].filter(Boolean);
};

/* ---------------------------------------------------------------- rows */
window.acSeasonList=function(a,max){
 const all=Object.entries(APEX.seasons(a)).map(([n,v])=>({n:Number(n),...v})).sort((p,q)=>(q.kind==="predator")-(p.kind==="predator")||q.n-p.n),show=all.slice(0,max);
 return show.length?`<ul class="seas">${show.map(s=>`<li title="Season ${s.n}${APEX.NAMES[s.n]?": "+APEX.NAMES[s.n]:""}"><img src="${APEX.badge(s.kind,s.n)}" alt="${s.kind==="predator"?"Predator":"Master"}" loading="lazy" width="46" height="46"><span>S${s.n}${s.place?` <b>#${s.place}</b>`:""}</span></li>`).join("")}${all.length>max?`<li class="more">+${all.length-max}</li>`:""}</ul>`:"";
};
window.acTracks=(a,n)=>`<dl class="tracks">${APEX.trackers(a,n).map(t=>`<div${t.best?' class="top"':""}><dt>${t.label}</dt><dd>${t.text}</dd></div>`).join("")}</dl>`;
window.acWorks=a=>`<ul class="works" aria-label="Works on">${APEX.works(a).map(w=>`<li${w.ok?"":' class="no"'}>${w.t}${w.ok?"":'<span class="sr-only"> not supported</span>'}</li>`).join("")}</ul>`;
/* face crop used in the Legend bar: the head fills the tile */
const face=(l,w,h,z=205)=>{const k=h/z,[x,y]=FACE[l];return`background-image:url(${legSrc(l,1)});background-size:${(1120*k).toFixed(1)}px ${(630*k).toFixed(1)}px;background-position:${(w/2-x*k).toFixed(1)}px ${(h*.47-y*k).toFixed(1)}px`};
window.acFace=face;
window.acCardHtml=function(a){
 const id=Number(a.id),L=look(id),l=lines(a),e=marketEscape,lead=APEX.leads(id)[0],kinds=Object.values(APEX.seasons(a)).map(s=>s.kind),gold=L.gold,trim=(kinds.includes("predator")?"predator":kinds.length?"master":"")+(gold?" gold":""),code=(String(a.title).match(/#(\d{2,6})/)||[])[1];
 return `<article class="acard bn live-account-card ${trim}" data-account-id="${id}" tabindex="0" style="view-transition-name:b${id}" aria-label="View ${e(a.title)}, ${money(a.price)}">`+
 `<div class="bn-frame"><div class="bn-pic">${gold?'<div class="bn-fan" aria-hidden="true"></div>':""}<img class="bn-leg" src="./assets/legends/${L.leg}-h${gold&&!LITE?"":"s"}.webp?v=740" alt="" loading="lazy" decoding="async" onerror="this.remove()"><div class="bn-shade"></div><div class="band-art" aria-hidden="true"></div></div>${lead?`<span class="lead">${lead}</span>`:""}${APEX.video(a)?'<span class="bn-vid">Video</span>':""}${acSeasonList(a,gold?6:3)}</div>`+
 `<div class="bn-in"><h2>${e(l[0]||"Apex account")}${l[1]?`<small${/master/i.test(l[1])&&!/pred/i.test(l[1])?' class="ms"':""}>${e(l.slice(1).join(" "))}</small>`:""}</h2>${acTracks(a,gold?5:3)}`+
 `<div class="acard-buy"><span class="acard-price">${AC_SALE.price(a)}</span><button type="button" class="go live-buy" data-buy-id="${id}">${gold?"Buy account":"Buy"}</button></div></div></article>`;
};
function hang(){
 if(document.body.classList.contains("few"))return;
 FX.tidy();document.querySelectorAll(".acard").forEach(b=>{
  const pic=b.querySelector(".bn-pic"),host=b.querySelector(".band-art"),leg=b.querySelector(".bn-leg"),W=pic.clientWidth,H=pic.clientHeight,L=look(b.dataset.accountId),it=L.items[0];
  if(leg){const k=H*.97/630,[fx]=FACE[L.leg],cx=(fx*.65+560*.35)*k;leg.style.width=1120*k+"px";leg.style.height=630*k+"px";leg.style.left=W*.5-cx+"px";leg.style.top=H*.035+"px"}
  FX.drop(b.__view);host.replaceChildren();const spots=[];
  {const gun=isGun(it),p=L.gold?fit(it,W*.5,H*.64,W*.42,H*.36,[-24,24]):fit(it,W*.5,H*.6,W*(gun?.96:.78),H*.37,gun?[-16]:[-50,50]),im=new Image();im.src=LITE?SM(it.src):it.src;im.alt="";im.loading="lazy";im.decoding="async";im.style.cssText=p.css;host.append(im);spots.push(p)}
  if(L.gold){const f=b.querySelector(".bn-fan"),its=L.melee.filter(x=>x!==it).slice(0,12),D=R.min(H*.43,W*.4);f.style.left=W/2+"px";f.style.top=H*.6+"px";
   f.replaceChildren(...spread(its,[-84,84],R.min(H*.42,W*.36),H*.24).map((e,n)=>{const im=new Image();im.src=SM(e.it.src);im.alt="";im.loading="lazy";im.decoding="async";im.style.cssText=`width:${e.w}px;height:${e.h}px;margin:${-e.h/2}px 0 0 ${-e.w/2}px;--th:${e.th}deg;--r:${-D}px;--deg:${e.deg-e.th}deg;transition-delay:${n*14}ms`;return im}))}
  b.__view=FX.view(pic,{world:L.world,tall:!L.gold,big:L.gold,items:()=>spots});
  if(!b.__wired){b.__wired=1;const up=()=>{b.__view.want=.8;FX.kick()},down=()=>{b.__view.want=0;b.style.setProperty("--mx",0);b.style.setProperty("--my",0)};
   if(mq("(hover:hover)")){b.addEventListener("pointerenter",up);b.addEventListener("pointerleave",down);if(!still)b.addEventListener("pointermove",e=>{const r=pic.getBoundingClientRect();b.style.setProperty("--mx",((e.clientX-r.left)/r.width*2-1).toFixed(3));b.style.setProperty("--my",R.max(-1,R.min(1,(e.clientY-r.top)/r.height*2-1)).toFixed(3))})}
   b.addEventListener("focus",up);b.addEventListener("blur",down)}
 });
}
/* phones have no hover: the card in the middle of the screen powers up instead */
const centre=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target.__view;if(v){v.want=e.isIntersecting?.42:0;FX.kick()}}),{rootMargin:"-42% 0px -42% 0px"});
window.acAfterRender=function(){
 {const g=document.querySelector(".live-account-grid");if(g)g.classList.toggle("front",marketSort==="recent")}
 hang();if(window.acCount)window.acCount(document.querySelectorAll(".acard").length);
 if(!mq("(hover:hover)")&&!still&&!PH){centre.disconnect();document.querySelectorAll(".acard").forEach(c=>centre.observe(c))}
};

/* ---------------------------------------------------------------- the lineup */
/* every Legend comes in with the ability on their Q: how they move, its two colours, which light to draw, its name in the game */
const PW={wraith:[8,[.22,.5,1],[.78,.92,1],8,"Into the Void"],ash:[9,[.05,.78,.85],[.8,1,.98],9,"Arc Snare"],alter:[0,[.85,.2,.8],[1,.8,1],0,"Void Passage"],loba:[9,[1,.58,.12],[1,.9,.62],17,"Burglar's Best Friend"],mirage:[5,[1,.6,.15],[1,.9,.6],5,"Psyche Out"],seer:[9,[.35,.45,1],[.9,.95,1],15,"Focus of Attention"],gibraltar:[9,[.25,.6,1],[.85,.95,1],12,"Dome of Protection"],fuse:[9,[1,.4,.08],[1,.85,.45],19,"Knuckle Cluster"],
bangalore:[1,[.36,.34,.31],[.74,.71,.66],1,"Smoke Launcher"],caustic:[1,[.16,.34,.08],[.6,.82,.28],1,"Nox Gas Trap"],catalyst:[9,[.06,.06,.1],[.7,.74,.95],18,"Piercing Spikes"],
horizon:[2,[.38,.42,1],[.85,.8,1],2,"Gravity Lift"],conduit:[9,[.95,.8,.1],[1,1,.75],16,"Radiant Transfer"],octane:[10,[.3,.9,.2],[.9,1,.6],10,"Stim"],axle:[3,[.7,.3,1],[.95,.8,1],3,"Nitro Gate"],"mad-maggie":[9,[1,.35,.1],[1,.8,.5],19,"Riot Drill"],
revenant:[4,[1,.08,.06],[1,.6,.35],4,"Shadow Pounce"],rampart:[9,[1,.42,.08],[1,.86,.5],14,"Amped Cover"],bloodhound:[5,[1,.25,.08],[1,.75,.5],5,"Eye of the Allfather"],crypto:[5,[.15,.9,.5],[.8,1,.9],5,"Surveillance Drone"],newcastle:[9,[.2,.5,1],[.85,.95,1],12,"Mobile Shield"],wattson:[9,[.25,.65,1],[1,.95,.7],13,"Perimeter Security"],ballistic:[9,[1,.25,.12],[1,.8,.55],19,"Whistler"],vantage:[7,[.2,.8,.8],[.85,1,1],7,"Echo Relocation"],
pathfinder:[6,[.42,.46,.5],[.9,.93,.96],6,"Grappling Hook"],sparrow:[5,[1,.6,.2],[1,.88,.65],5,"Tracker Dart"],valkyrie:[7,[1,.45,.12],[1,.88,.65],11,"Missile Swarm"],lifeline:[9,[.2,.7,1],[.85,.97,1],16,"D.O.C. Heal Drone"]};
const eo=x=>1-R.pow(1-x,3),eb=x=>1+2.2*R.pow(x-1,3)+1.2*R.pow(x-1,2),io=x=>x<.5?4*x*x*x:1-R.pow(-2*x+2,3)/2,cl=x=>R.max(0,R.min(1,x));
/* where the Legend is at moment q of its arrival, and what the light has to do */
function arrive(e,q,W,H){
 const m=(PW[e.leg]||PW.wraith),o={dx:0,dy:0,rz:0,sc:1,op:1,clip:"none"},k=e.h/630,bx=FACE[e.leg][0]*.75+560*.25,by=350;let rx=0,ry=0;
 if(m[0]===0){const a=eo(cl(q/.5)),b=io(cl((q-.42)/.58));rx=e.h*.29*a*(1+b*4.6);ry=e.h*.47*a*(1+b*1.9);o.sc=.93+.07*eo(q);o.clip=q>=1?"none":`ellipse(${rx.toFixed(1)}px ${ry.toFixed(1)}px at ${(bx*k).toFixed(1)}px ${(by*k).toFixed(1)}px)`}
 else if(m[0]===1){o.op=cl((q-.16)/.3);rx=e.h*.6;ry=e.h*.62}
 else if(m[0]===2){o.dy=e.h*.62*(1-eb(q));o.op=cl(q*5);rx=e.h*.36}
 else if(m[0]===3){const a=eb(cl(q/.85));o.dy=e.h*.85*(1-a);o.rz=-13*(1-a);o.op=cl(q*7);ry=e.h*.44}
 else if(m[0]===4){const a=io(cl(q/.92));o.clip=q>=1?"none":`inset(${((1-a)*100).toFixed(1)}% -10% 0 -10%)`;ry=e.h*(a-.5)+(by-315)*k}
 else if(m[0]===5){const a=io(cl(q/.95));o.clip=q>=1?"none":`inset(-10% ${((1-(.16+a*.68))*100).toFixed(1)}% 0 0)`;rx=(.16+a*.68)*e.w-bx*k}
 else if(m[0]===6){const a=eb(cl(q/.9));o.dx=W*.42*(1-a);o.dy=-H*.5*(1-a);o.rz=20*(1-a);rx=W*.34-o.dx*.4;ry=H*1.1}
 else if(m[0]===7){const a=eo(cl(q/.8));o.dy=-H*.95*(1-a);o.op=cl(q*6);rx=e.h*.13;ry=e.h*.12}
 else if(m[0]===8){const a=eo(cl(q/.75));o.dx=W*.2*(1-a);o.op=cl((q-.04)/.5)}
 else if(m[0]===10){const a=eo(cl(q/.5));o.dx=-W*.42*(1-a);o.rz=-5*(1-a);o.op=cl(q*7)}
 else{const a=eo(cl(q/.6));o.dy=e.h*.07*(1-a);o.sc=.96+.04*a;o.op=cl(q/.26)}
 const own=m[3]>7;if(own){rx=e.h*.3;ry=e.h*.47}
 o.gate={mode:m[3],k:m[1],l:m[2],rx:rx/H,ry:ry/H,x:(e.x-e.w/2+(m[3]===6?bx+44:bx)*k+(own?0:o.dx))/H,y:1-(e.y-e.h/2+(m[3]===6?95:by)*k+(m[3]===3||own?0:o.dy))/H,q};
 return o;
}
/* The shelf: every account for sale at the same size, all of them in view at once. Rows on a phone, columns on a computer.
   Only pictures and text: nothing here needs the graphics card, so it stands there as soon as the page opens. */
const lu=$("stage"),row=$("lineup"),MAX=6,tallQ=matchMedia("(max-width:900px),(max-aspect-ratio:1/1)");
let list=[],P=[];
const hot=/\b(pred|predator|preds|master|masters)\b/i;
/* what is on the account goes first, its rank goes under it */
function words(a){const l=lines(a),rk=l.filter(t=>hot.test(t)),own=l.filter(t=>!hot.test(t));return{own:own.length?own:[a.title&&!rk.length?"Apex account":""].filter(Boolean),rk}}
/* new on the shelf: listed in the last three days */
const fresh=a=>{const t=Date.parse(String(a.created_at||"").replace(" ","T")+"Z");return t&&Date.now()-t<2592e5};
/* the side of the head where the drawing leaves room (1 is right), and how far down the cube on the chain reaches in the 1120 x 630 picture */
const SIDE={"bangalore":-1,"catalyst":-1,"caustic":-1,"crypto":-1,"gibraltar":-1,"loba":-1,"pathfinder":-1,"rampart":-1,"valkyrie":-1},HANG={"alter":320,"ash":292,"axle":308,"ballistic":236,"bangalore":280,"bloodhound":319,"catalyst":284,"caustic":280,"conduit":288,"crypto":338,"fuse":256,"gibraltar":288,"horizon":293,"lifeline":450,"loba":312,"mad-maggie":273,"mirage":316,"newcastle":274,"octane":268,"pathfinder":290,"rampart":300,"revenant":259,"seer":312,"sparrow":300,"valkyrie":312,"vantage":288,"wattson":278,"wraith":316};
/* a phone in the hand gets its own cut of the Legend: head and chest, three times as fine */
/* the finest picture only for a screen that can show it */
const FINE=(devicePixelRatio||1)*R.max(innerHeight,innerWidth*.5)>1250?"-h":"-hs",handQ=matchMedia("(max-width:600px)"),CUT={"alter":[410,76,320,289],"ash":[351,36,320,301],"axle":[265,20,320,333],"ballistic":[490,0,320,281],"bangalore":[358,36,320,289],"bloodhound":[348,42,320,322],"catalyst":[338,40,320,289],"caustic":[366,36,320,289],"conduit":[361,44,320,289],"crypto":[332,94,320,289],"fuse":[320,12,320,289],"gibraltar":[332,44,320,289],"horizon":[292,34,320,304],"lifeline":[345,206,320,289],"loba":[358,26,320,331],"mad-maggie":[382,29,320,289],"mirage":[370,50,320,311],"newcastle":[335,30,320,289],"octane":[388,24,320,289],"pathfinder":[362,46,320,289],"rampart":[228,56,320,289],"revenant":[335,15,320,289],"seer":[372,60,320,297],"sparrow":[295,56,320,289],"valkyrie":[413,68,320,289],"vantage":[360,44,320,289],"wattson":[400,34,320,289],"wraith":[410,18,320,343]};
/* what stands behind the Legend: long things like rays round the head, or one or two across the back */
function arms(L){
 const long=x=>{if(x.ang==null)return 0;const[w,h]=box(x,turn(x.ang,[-90]));return h/w};
 if(L.melee.length>5){const a=L.melee.map(x=>[x,long(x)]).filter(q=>q[1]>1.7).sort((p,q)=>q[1]-p[1]).slice(0,tallQ.matches?7:11).map(q=>q[0]);if(a.length>4)return{crown:true,show:a}}
 return{crown:false,show:[L.items[0],...L.items.slice(1).filter(x=>x.group).slice(0,1)].filter(x=>x&&x.id)}}
function make(a,i){
 const L=look(a.id),e=marketEscape,w=words(a),v=APEX.video(a),code=(String(a.title).match(/#(\d{2,6})/)||[])[1],lead=APEX.leads(a.id)[0]||(fresh(a)?"New":""),el=document.createElement("article"),tr=APEX.trackers(a,4),{crown,show}=arms(L);
 el.className="sc"+(crown?" crown":"");el.dataset.id=a.id;
 el.innerHTML=`<div class="sc-world" aria-hidden="true"><picture><source media="(max-width:900px),(max-aspect-ratio:1/1)" srcset="./assets/back/${L.world}-r.webp?v=740"><img class="sc-back" src="./assets/back/${L.world}-c.webp?v=740" alt="" decoding="async" fetchpriority="high"></picture></div><div class="sc-art" aria-hidden="true">${show.map(x=>`<img class="sc-it" src="${crown||LITE?SM(x.src):x.src}" alt="" decoding="async">`).join("")}<picture class="sc-who"><source media="(max-width:600px)" srcset="./assets/legends/${L.leg}-b.webp?v=740"><img class="sc-leg" src="./assets/legends/${L.leg}${FINE}.webp?v=740" alt="" decoding="async" fetchpriority="high"></picture><i class="sc-shade"></i></div>`+
 `<button class="sc-hit" type="button" data-more aria-label="${e(a.title)}, ${money(a.price)}. See everything on it"></button>`+
 `<div class="sc-in"><p class="sc-top">${code?`<span>#${code}</span>`:""}${lead?`<b>${lead.replace(/ in the shop$/,"<i>$&</i>")}</b>`:""}</p><h2 class="sc-t"><span>${e(w.own[0])}${w.own[1]?`<i>, ${e(w.own.slice(1).join(", "))}</i>`:""}</span>${w.rk.length?`<em${w.rk.every(t=>/master/i.test(t)&&!/pred/i.test(t))?' class="ms"':""}>${e(w.rk.join(" "))}</em>`:""}</h2>${acSeasonList(a,3)}<dl class="sc-tr">${tr.map(t=>`<div${t.best?' class="top"':""}><dt>${t.label}</dt><dd>${t.text}</dd></div>`).join("")}</dl>`+
 `<div class="sc-buy"><p class="sc-price">${AC_SALE.price(a)}</p><button class="go" data-buy type="button">Buy<i>&nbsp;account</i></button>${v?'<button class="go quiet" data-video type="button" aria-label="Watch the video"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z" fill="currentColor"/></svg><span class="sc-v">Video</span></button>':""}<button class="go quiet sc-more" data-more type="button">Details</button></div></div>`;
 const q=s=>el.querySelector(s),p={a,L,el,v,crown,leg:q(".sc-leg"),info:q(".sc-in"),fan:show.map((it,n)=>({it,im:el.querySelectorAll(".sc-it")[n]}))};
 el.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;const d=b.dataset;if("buy"in d)acBuyFromCard(a.id);else if("video"in d)v.yt||v.file?window.acPlay(v,`${code?"#"+code+" ":""}${[...w.own,...w.rk].join(" ")}`):window.open(v.url,"_blank","noopener");else openAccountDetails(a.id)});
 /* the picture comes up in one piece, when the Legend and what it stands on are both there */
 const big=[q(".sc-back"),p.leg].map(im=>im.decode?im.decode().catch(()=>{}):0);Promise.race([Promise.all(big),new Promise(f=>setTimeout(f,2500))]).then(()=>el.classList.add("in"));
 for(const im of el.querySelectorAll(".sc-it"))im.onerror=()=>im.remove();p.leg.onerror=()=>{p.leg.onerror=null;q(".sc-who source").remove();p.full=1;p.leg.src=legSrc(L.leg);lay(p)};
 return p}
const put=(im,x,y,w,h,r)=>{im.style.cssText=`width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;left:${(x-w/2).toFixed(1)}px;top:${(y-h/2).toFixed(1)}px;--r:${r.toFixed(2)}deg`};
/* the Legend: k is how large the drawing is, the face comes to x, y */
function stand(p,x,y,k){const F=HEAD[p.L.leg];if(handQ.matches&&!p.full){const[a,b,w,h]=CUT[p.L.leg];put(p.leg,x+(a+w/2-F[0])*k,y+(b+h/2-F[1])*k,w*k,h*k,0)}else put(p.leg,x+(560-F[0])*k,y+(315-F[1])*k,1120*k,630*k,0)}
/* an item that points away from x, y at angle th (0 is up): it starts a and ends b away from there, no wider than w */
function ray(f,x,y,th,a,b,w){
 const it=f.it,t=th*R.PI/180;if(it.ang==null){const r=(a+b)/2,k=R.min((b-a)*.92/it.hh,(b-a)*.92/it.w);put(f.im,x+R.sin(t)*r,y-R.cos(t)*r,it.w*k,it.hh*k,th*.12);return}
 const up=turn(it.ang,[-90])+(FLIP.test(it.id)?180:0),[bw,bh,ox,oy]=box(it,up),k=R.min((b-a)/bh,w/bw),r=b-bh*k/2,c=R.cos(t),s=R.sin(t);put(f.im,x+s*r-(ox*c-oy*s)*k,y-c*r-(ox*s+oy*c)*k,it.w*k,it.hh*k,up+th)}
function lay(p){
 const W=p.el.clientWidth,H=p.el.clientHeight,F=HEAD[p.L.leg],hi=F[1]-F[2],down=HANG[p.L.leg]-F[1],n=p.fan.length;if(!W||!H)return;
 if(tallQ.matches){
  /* from just over the edge of the row down to the cube on the chain: every Legend fills its row */
  const u=R.min(H,W*.56),one=p.el===P[0].el,k=R.min((H-16+(one?16:22))/(hi+down),u*2.5/630),x=W-u*.385,y=H-16-down*k,top=y+(one?2:12),far=(t,m)=>R.min(m,top/R.max(.01,R.cos(t*R.PI/180)));stand(p,x,y,k);
  const A=p.crown?[-92,-69,91,-47,-115,68,45]:n>1?[42,-52]:[-56];
  p.fan.forEach((f,i)=>f.it.ang==null?ray(f,x,y+6*k,(n>1&&!i?1:-1)*82,50*k,R.min(214*k,u*.84),170*k):ray(f,x,y+(p.crown?12:44)*k,A[i%A.length],(p.crown?46:8)*k,far(A[i%A.length],(p.crown?206:252)*k),(p.crown?62:84)*k));return}
 const V=H-p.info.offsetHeight-6;p.el.style.setProperty("--t",p.info.offsetHeight+"px");
 const k=R.min(V*1.56,W*1.72)/630,x=W*.5,y=R.max(V*.47,R.min(hi*k+34,V*.56));stand(p,x,y,k);
 if(p.crown){const e=R.min(W*.50,262*k);p.fan.forEach((f,i)=>{const m=(n-1)/2,o=i%2?-R.ceil(i/2):R.ceil(i/2),th=o*(194/(n-1));ray(f,x,y+12*k,th,52*k,R.min(e,(y+12*k)/R.max(.01,R.cos(th*R.PI/180))),e*.40)});return}
 const reach=R.min(W*.80,300*k);p.fan.forEach((f,i)=>f.it.ang==null?ray(f,x,y+10*k,(SIDE[p.L.leg]||1)*78*(i&&p.fan[0].it.ang==null?-1:1),48*k,R.min(224*k,W*.47),176*k):ray(f,x,y+78*k,(n>1&&p.fan.every(g=>g.it.ang!=null)?i?-38:38:n>1?-(SIDE[p.L.leg]||1)*38:38),-60*k,reach,112*k))}
function laySoon(){P.forEach(lay)}
if(mq("(hover:hover)")&&!still){let tx=0,ty=0,x=0,y=0,raf=0;const go=()=>{raf=0;x+=(tx-x)*.09;y+=(ty-y)*.09;row.style.setProperty("--mx",x.toFixed(4));row.style.setProperty("--my",y.toFixed(4));if(R.abs(tx-x)+R.abs(ty-y)>.002)raf=requestAnimationFrame(go)},to=(a,b)=>{tx=a;ty=b;if(!raf)raf=requestAnimationFrame(go)};
 lu.addEventListener("pointermove",e=>{if(e.pointerType==="mouse")to(e.clientX/innerWidth*2-1,R.min(1,e.clientY/innerHeight*2-1))});lu.addEventListener("pointerleave",()=>to(0,0))}
/* called before the rows are drawn, then once after. Dearest account first. The list with filters under it appears once there are more accounts than fit here */
window.acBeforeLoad=l=>{document.body.classList.toggle("few",l.length<=MAX);APEX.load(l);assign(l)};
window.AC={PW,arrive,ART,fit,isGun,look,money,lines,words,turn,box,still,FACE,legSrc,LITE,SM,legName,face,go:id=>{const p=P.find(x=>Number(x.a.id)===Number(id));if(p)p.el.scrollIntoView({block:"center",behavior:still?"auto":"smooth"})},get list(){return list}};
window.acAfterLoad=function(accounts){
 list=[...accounts].sort((a,b)=>Number(b.price)-Number(a.price)||b.id-a.id);P=[];$("stockTitle").textContent=`All ${accounts.length} accounts`;if(window.acReady)window.acReady(list);document.body.classList.add("opened");
 if(!list.length){row.dataset.n=0;row.innerHTML='<div class="lu-none"><h2 class="wide">Next drop soon</h2><p>New accounts are posted on Discord first.</p><a class="go" href="https://discord.gg/apexcheap" target="_blank" rel="noopener noreferrer">Open Discord</a></div>';return}
 P=list.slice(0,MAX).map(make);{const n=P.length;row.dataset.n=n;P.forEach((p,i)=>{const[c,j,m]=n<5?[n,i,n]:n>5?[3,i%3,3]:i<2?[2,i,2]:[3,i-2,3];p.el.classList.toggle("a",!j);p.el.classList.toggle("z",j===m-1||c<2)})}row.replaceChildren(...P.map(p=>p.el));laySoon();if(document.fonts&&document.fonts.status!=="loaded")document.fonts.ready.then(laySoon);
 if(location.hash==="#accounts"&&document.body.classList.contains("few"))scrollTo(0,0)};
window.acFailed=()=>{document.body.classList.add("few","opened");row.dataset.n=0;row.innerHTML='<div class="lu-none"><h2 class="wide">The shop did not load</h2><p>Refresh the page, or see the accounts on Discord.</p><a class="go" href="https://discord.gg/apexcheap" target="_blank" rel="noopener noreferrer">Open Discord</a></div>'};
document.querySelectorAll('a[href="#accounts"]').forEach(a=>a.addEventListener("click",e=>{if(!document.body.classList.contains("few"))return;e.preventDefault();scrollTo({top:0,behavior:still?"auto":"smooth"})}));
/* ---------------------------------------------------------------- squad behind the custom build call */
/* the closing shot: the Legends rise into place as the page ends, the front ones less than the back ones */
const crew=document.querySelector(".crew"),men=crew?[...crew.querySelectorAll('img')]:[];let queued=0;
const thumbs=[...document.querySelectorAll('.thumb [data-at]')].map(a=>[a,$(a.dataset.at)]);
function scrolled(){queued=0;if(PH){if(crew&&!still)men.forEach(m=>m.style.translate='0 0%');if(window.AC_CHAIN)AC_CHAIN.place();return}if(LITE&&thumbs[0]){let on=thumbs[0][0];for(const[a,s]of thumbs)if(s&&s.getBoundingClientRect().top<innerHeight*.55)on=a;for(const[a]of thumbs)a.classList.toggle('on',a===on)}if(!crew||still)return;const b=crew.getBoundingClientRect(),k=R.max(0,R.min(1,(b.bottom-innerHeight*.72)/(b.height+innerHeight*.28)));if(b.top<innerHeight&&b.bottom>0)men.forEach((m,n)=>m.style.translate=`0 ${(k*[34,46,24,12,20,40,50][n]).toFixed(1)}%`);if(window.AC_CHAIN)AC_CHAIN.place()}
if(PH){let w=0;const mark=()=>{let on=thumbs[0]&&thumbs[0][0];for(const[a,s]of thumbs)if(s&&s.getBoundingClientRect().top<innerHeight*.55)on=a;for(const[a]of thumbs)a.classList.toggle("on",a===on)};addEventListener("scroll",()=>{clearTimeout(w);w=setTimeout(mark,110)},{passive:true});mark()}else addEventListener("scroll",()=>{if(!queued)queued=requestAnimationFrame(scrolled)},{passive:true});scrolled();
let rs=0,lw=innerWidth;addEventListener("resize",()=>{clearTimeout(rs);/* the bar of the phone browser comes and goes while you scroll: that is not a new size */rs=setTimeout(()=>{if(PH&&innerWidth===lw)return;laySoon();if(innerWidth!==lw){lw=innerWidth;hang()}scrolled()},140)});

/* menu */
const menu=$("acMenu"),nav=$("acMobileNav");
const set=o=>{menu.setAttribute("aria-expanded",String(o));menu.setAttribute("aria-label",o?"Close menu":"Open menu");nav.hidden=!o};
menu.addEventListener("click",()=>set(nav.hidden));nav.addEventListener("click",e=>{if(e.target.closest("a"))set(false)});
})();
