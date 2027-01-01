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
function find(a){
 const details=String(a.details||""),title=String(a.title||"");
 const all=(title+"\n"+details).replace(/[^·•\n]*\bkills?\b[^·•\n]*/gi," ")+"\n"+APEX.shown(a),no=APEX.not(a);
 const myth=title+"\n"+APEX.section(a,"MYTHICS");
 const named=ART.map(x=>({x,at:all.search(x.name)})).filter(o=>o.at>=0).sort((p,q)=>(q.x.group?1:0)-(p.x.group?1:0)||p.at-q.at).map(o=>o.x);
 const groups=new Set(named.map(x=>x.group).filter(Boolean));
 const byLegend=ART.filter(x=>x.legend&&!groups.has(x.group)).map(x=>({x,at:myth.search(x.legend)})).filter(o=>o.at>=0).sort((p,q)=>p.at-q.at).map(o=>o.x);
 const heir=named.filter(x=>x.group),rest=named.filter(x=>!x.group);
 const text=(title+"\n"+details).toLowerCase(),own=APEX.skins(a).map((x,i)=>[x,text.includes(x.label.toLowerCase())?i-99:i]).sort((p,q)=>p[1]-q[1]).map(p=>p[0]);
 const top=x=>x.group?0:x.sort==="M"||x.sort==="P"||/^(void-disruption|apex-|p-|m-)/.test(x.id)?1:2;
 return [...heir,...byLegend,...own,...rest.filter(x=>!own.some(o=>o.label.toLowerCase().includes(x.label.toLowerCase())))].filter(x=>!no.includes(x.group)).filter((x,i,l)=>l.findIndex(y=>y.src===x.src||y.label&&x.label&&y.label===x.label)===i).map((x,i)=>[x,i]).sort((p,q)=>top(p[0])-top(q[0])||p[1]-q[1]).map(p=>p[0]);
}
/* official Legend art: where the face is inside the 1120 x 630 picture */
const FACE={bangalore:[562,131],horizon:[480,108],pathfinder:[562,195],wraith:[597,174],revenant:[534,127],octane:[571,135],ash:[549,155],valkyrie:[599,146],bloodhound:[539,160],crypto:[528,183],loba:[543,122],caustic:[569,174],alter:[653,157],axle:[515,150],ballistic:[630,110],catalyst:[560,105],conduit:[572,152],fuse:[589,111],gibraltar:[525,140],lifeline:[565,262],"mad-maggie":[566,117],mirage:[572,152],newcastle:[548,157],rampart:[420,157],seer:[560,152],sparrow:[519,146],vantage:[560,146],wattson:[572,146]};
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
/* these two are drawn point down */
const FLIP=/wraith-(kunai|hope-dawn)|fuse-razor/;
/* puts an item in a space: where its picture goes, and where the energy has to follow it */
function fit(it,X,Y,rw,rh,wants,max=9){const deg=turn(it.ang,wants),[bw,bh,ox,oy]=box(it,deg),k=R.min(rw/bw,rh/bh,max),w=it.w*k,h=it.hh*k,x=X-ox*k,y=Y-oy*k;return{src:it.src,ang:it.ang,deg,w,h,x,y,css:`width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;left:${(x-w/2).toFixed(1)}px;top:${(y-h/2).toFixed(1)}px;transform:rotate(${deg.toFixed(2)}deg)`}}
const isGun=it=>it.ang!=null&&!FACE[it.group]&&R.abs(it.ang)<=30&&it.w>it.hh*1.8;
/* heirlooms spread behind the Legend like a hand of cards: angle from straight up, size, turn */
function spread(items,arc,len,wide){const n=items.length;return items.map((it,i)=>{const th=n<2?0:arc[0]+(arc[1]-arc[0])*i/(n-1),up=it.ang==null?0:turn(it.ang,[-90])+(FLIP.test(it.id)?180:0),[bw,bh]=box(it,up),k=R.min(len/bh,wide/bw);return{it,th,deg:up+(it.ang==null?th*.45:th),w:it.w*k,h:it.hh*k}})}
const money=n=>"$"+Number(n||0).toLocaleString("en-US",{maximumFractionDigits:2});
const lines=a=>acSplitTitle(a.title).name.replace(/\s+,/g,",").split(/\s*[•|]\s*/).filter(Boolean);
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
 `<div class="bn-frame"><div class="bn-pic">${gold?'<div class="bn-fan" aria-hidden="true"></div>':""}<img class="bn-leg" src="./assets/legends/${L.leg}-h${gold&&!LITE?"":"s"}.webp" alt="" loading="lazy" decoding="async" onerror="this.remove()"><div class="bn-shade"></div><div class="band-art" aria-hidden="true"></div></div>${lead?`<span class="lead">${lead}</span>`:""}${APEX.video(a)?'<span class="bn-vid">Video</span>':""}${acSeasonList(a,gold?6:3)}</div>`+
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
/* The lineup: every account stands on its own slice of its own map. Pick one and its slice opens while the others close up, nothing leaves the screen.
   Slices are cut at a slant next to each other on a wide screen and on top of each other on a phone. o runs from 0 (closed) to 1 (open). */
const lu=$("stage"),row=$("lineup"),light=$("luLight"),G2=FX.ok?FX.engine(light):null,MAX=6;
if(G2&&PH)setTimeout(()=>{G2.warm("gate");G2.warm("gate2")},5200);else if(G2){G2.warm("item");G2.warm("air");G2.warm("gate");G2.warm("gate2");if(still)G2.onload=()=>paint(6e3)}
let list=[],P=[],cur=-1,W=1,H=1,S=0,ss=0,big=0,top0=0,mob=false,raf=0,last=0,seen=true,mx=0,my=0,tx=0,ty=0,boot=still?9:0,press=0,charge=.16,held=0,over=-1;
/* after the opening film the slices do not slide in: they open out of the one line the film ends on. unf runs from 0 to 1 */
const OP=window.AC_OPEN||{};let unf=1,held0=false,lines2=null;
function theLine(){if(lines2||!OP.used||OP.cut&&!P.length)return;lines2=[0,1].map(()=>{const i=document.createElement("i");i.className="lu-line";lu.append(i);return i});const v=innerHeight,y=lu.getBoundingClientRect().top,m=mq("(max-width:760px),(max-aspect-ratio:1/1)"),H0=lu.clientHeight;lu.classList.toggle("tall",m);for(const i of lines2){i.classList.add("wait");i.style.translate=m?`0 ${v/2-y}px`:`${lu.clientWidth/2+.15*(v/2-y-H0/2)}px 0`}}
const mix=(a,b,k)=>a+(b-a)*k,sm=x=>x*x*(3-2*x),px=v=>v.toFixed(1)+"px";
function make(a,i){
 const L=look(a.id),l=lines(a),e=marketEscape,kinds=Object.values(APEX.seasons(a)).map(s=>s.kind),v=APEX.video(a),code=(String(a.title).match(/#(\d{2,6})/)||[])[1],lead=APEX.leads(a.id)[0],own=L.all.filter(x=>x.label),el=document.createElement("article");
 const trim=L.gold?"#f0bf55":kinds.includes("predator")?"#e3242f":kinds.length?"#a65cf0":"#8a93a6",fan=L.melee.length>5?L.melee.slice(0,12):[],rk=l[1]?` class="rk${/master/i.test(l[1])&&!/pred/i.test(l[1])?" ms":""}"`:"";
 el.className="lp"+(fan.length?" crown":"");el.style.setProperty("--trim",trim);
 el.innerHTML=`<div class="lp-cut"><img class="lp-map" src="${FX.mapSrc(L.world,LITE&&i)}" alt="" decoding="async" onerror="this.onerror=null;this.src='./assets/olympus.webp'">${fan.length?'<i class="lp-aura"></i>':""}${fan.map(f=>`<img class="lp-fan" src="${LITE?SM(f.src):f.src}" alt="" decoding="async">`).join("")}<img class="lp-leg" src="./assets/legends/${L.leg}-h${LITE?"s":""}.webp" alt="" decoding="async" onerror="if(/-h/.test(this.src))this.src='${legSrc(L.leg)}';else this.style.display='none'"><img class="lp-item" src="${LITE&&i?SM(L.items[0].src):L.items[0].src}" alt="" decoding="async" onerror="this.style.display='none'"><i class="lp-low"></i><i class="lp-side"></i><i class="lp-dim"></i>`+
 `<button class="lp-hit" type="button" aria-expanded="false" aria-label="${e(a.title)}, ${money(a.price)}"><span class="lp-tag"><b>${AC_SALE.price(a)}</b><strong>${e(l[0]||"Apex account")}</strong>${l[1]?`<em${rk}>${e(l.slice(1).join(" "))}</em>`:""}</span></button></div><i class="lp-edge"></i>`+
 `<div class="pick lp-info" aria-hidden="true"><p class="pick-code">${code?`#${code}`:""}${lead?` <b>${lead}</b>`:""}</p><h2 class="pick-title">${l.slice(0,2).map((t,n)=>`<span${n?rk:""}>${e(t)}</span>`).join("")}</h2><div class="pick-seas">${acSeasonList(a,3)}</div><div class="pick-tracks">${acTracks(a,4)}</div>`+
 (own.length>1?`<ul class="pick-own">${own.slice(0,own.length>6?5:6).map((x,n)=>`<li><button type="button" data-n="${n}" aria-pressed="${!n}" aria-label="Show ${e(x.label)}" title="${e(x.label)}"><img src="${SM(x.src)}" alt="" loading="lazy" decoding="async"></button></li>`).join("")}${own.length>6?`<li><button type="button" data-all aria-label="See everything on this account">+${own.length-5}</button></li>`:""}</ul>`:"")+
 `<div class="pick-works">${acWorks(a)}</div><p class="lp-price">${AC_SALE.price(a)}</p><div class="pick-buy"><button class="go" data-buy type="button">Buy account</button>${v?'<button class="go quiet" data-video type="button">Watch video</button>':""}<button class="go quiet" data-more type="button">Details</button></div></div>`;
 row.append(el);const q=s=>el.querySelector(s),p={a,L,el,v,own,cut:q(".lp-cut"),map:q(".lp-map"),leg:q(".lp-leg"),aura:q(".lp-aura"),item:q(".lp-item"),low:q(".lp-low"),side:q(".lp-side"),dim:q(".lp-dim"),hit:q(".lp-hit"),tag:q(".lp-tag"),edge:q(".lp-edge"),info:q(".lp-info"),it:L.items[0],fan:fan.map((it,n)=>({it,im:el.querySelectorAll(".lp-fan")[n],v:it===L.items[0]?0:1})),o:i?0:.0001,vel:0,hov:0,q:1,s:0};
 p.hit.onclick=()=>{if(held){held=0;return}i===cur?openAccountDetails(a.id):choose(i)};
 p.hit.onpointerdown=ev=>{held=0;if(i!==cur||ev.button||PH)return;press=ev.timeStamp;wake()};
 p.hit.onpointerenter=ev=>{if(ev.pointerType==="mouse")over=i};p.hit.onpointerleave=()=>{if(over===i)over=-1};
 p.hit.oncontextmenu=ev=>{if(press&&ev.pointerType!=="mouse")ev.preventDefault()};
 p.info.onclick=ev=>{const b=ev.target.closest("button");if(!b)return;const d=b.dataset;if("buy"in d)acBuyFromCard(a.id);else if("video"in d){p.v.yt||p.v.file?window.acPlay(p.v,`${code?"#"+code+" ":""}${l.join(" ")}`):window.open(p.v.url,"_blank","noopener")}else if("more"in d||"all"in d)openAccountDetails(a.id);else if("n"in d)front(p,Number(d.n))};
 return p}
["pointerup","pointercancel"].forEach(n=>addEventListener(n,ev=>{if(press){held=n==="pointerup"&&ev.timeStamp-press>320?1:0;press=0}}));
function front(p,n){const it=p.own[n];if(!it||it===p.it)return;p.it=it;p.item.src=it.src;p.s=still?0:1;if(G2)G2.preload(it.src);p.info.querySelectorAll(".pick-own [data-n]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.n)===n)));luPose(p);if(still){p.fan.forEach(f=>f.v=f.it===it?0:1);paint(6e3)}wake()}
/* sizes: once when the window changes, never while it moves */
function luSize(){
 const n=P.length;if(!n)return;mob=mq("(max-width:760px),(max-aspect-ratio:1/1)");lu.classList.toggle("tall",mob);W=lu.clientWidth;
 if(mob){ss=R.round(R.min(168,R.max(108,W*.31)));top0=66;P.forEach(p=>{p.info.style.width=W-36+"px";p.info.style.setProperty("--fs",1)});const need=R.max(...P.map(p=>p.info.offsetHeight));big=R.round(need+R.min(W*.8,innerHeight*.42));H=top0+big+(n-1)*ss;lu.style.height=H+"px";S=W*.085}
 else{lu.style.height="";H=lu.clientHeight;top0=0;ss=n>1?R.min(R.max(150,W*.165),270,W*.5/(n-1)):0;big=W-(n-1)*ss;S=H*.15}
 P.forEach((p,i)=>{luPose(p);const s=p.info.style;if(mob){p.ix=18;p.iy=top0+i*ss+big-p.info.offsetHeight-24;return}
  const lead=i?S*.24+26:R.max(24,((q=document.querySelector(".ac-brand img"))=>q&&q.getBoundingClientRect().left-lu.getBoundingClientRect().left)()||56);p.ix=i*ss+lead;s.width=R.min(big*.54,640)+"px";for(let f=100;f>50;f-=5){s.setProperty("--fs",f/100);if(p.info.offsetHeight<H-124&&p.info.querySelector(".pick-title").scrollWidth<=p.info.clientWidth+2)break}p.iy=H-p.info.offsetHeight-R.max(30,H*.055)});
 P.forEach(p=>{p.info.style.transform=`translate(${px(p.ix)},${px(p.iy)})`;p.map.style.width=px(mob?W*1.06:W*1.07);p.map.style.height=px(mob?big+top0+S:H*1.05);p.map.style.objectPosition=FX.mapPos(p.L.world,mob);p.side.style.width=px(mob?W:big*.72);p.side.style.height=px(mob?big:H);p.low.style.height=px(mob?big:H);
  p.tag.style.width=mob?px(W*.46):px(R.max(84,ss-40))});
 if(still||cur<0)P.forEach((p,i)=>p.o=i===cur?1:0);paint(performance.now())}
/* two poses for the Legend, the item and the weapons behind: closed (c) and open (d). Positions count from the middle of the slice */
function luPose(p){
 const F=FACE[p.L.leg]||[560,150],it=p.it,gun=isGun(it),deg=turn(it.ang,gun?[-16]:[-52,52]),[bw,bh,ox,oy]=box(it,deg),fit2=(w,h)=>R.min(w/bw,h/bh),bigW=mob?W:big,bigH=mob?big:H;
 {const h=mob?R.min(big*.74,W*1.5):H,k=h/630;p.lw=1120*k;p.lh=h;p.leg.style.width=px(p.lw);p.leg.style.height=px(h);p.ld=mob?[W*.5-(F[0]*.6+224-560)*k,big*.045+h/2-big/2,1]:[bigW*.665-(F[0]*.6+224-560)*k-bigW/2,H*.06+h/2,1];
  if(mob){const hs=ss*3.3,ks=hs/630;p.lc=[W*.8-(F[0]-560)*ks,ss*.5-F[1]*ks+hs/2-ss/2,hs/h]}else{const hs=H*.88,ks=hs/630;p.lc=[-(F[0]*.85+84-560)*ks,H*.115+hs/2,hs/h]}}
 {const k=mob?fit2(W*(gun?.7:.46),big*.26):fit2(bigW*(gun?.47:.32),H*(gun?.4:.46)),kc=mob?fit2(W*.3,ss*.82):fit2(ss*(gun?1.12:.94),H*.29);p.iw=it.w*k;p.ih=it.hh*k;p.deg=deg;p.item.style.width=px(p.iw);p.item.style.height=px(p.ih);
  p.id=mob?[W*.69-ox*k,big*.33-oy*k-big/2,1]:[bigW*(gun?.72:.725)-ox*k-bigW/2,H*(gun?.68:.64)-oy*k,1];p.ic=mob?[W*.52-ox*kc,-oy*kc,kc/k]:[-ox*kc,H*.6-oy*kc,kc/k]}
 if(p.fan.length){/* the crown: the Legend close up in front of its own light, every heirloom pointing away from the head, the chosen one beside it */
  const wide=!mob&&bigW>1250,V=mob?big-p.info.offsetHeight-10:H,fx=mob?W*.5:bigW*(wide?.635:.70),fy=mob?V*.535:H*.43,h=mob?V*1.80:H*(wide?1.38:1.3),k=h/630,sc=h/p.lh,ox0=mob?0:bigW/2,oy0=mob?big/2:0,
   side=mob?W*.36/(V*.277):wide?R.min(1.75,R.max(1.1,(bigW-fx)*.92/(H*.52))):1.02;
  p.ld=[fx-(F[0]-560)*k-ox0,fy-F[1]*k+h/2-oy0,sc];
  {const [kk,ix,iy]=mob?[fit2(W*(gun?.5:.31),V*.42),W*.80,V*.90]:wide?[fit2(bigW*(gun?.27:.185),H*.56),bigW*.895,H*.655]:[fit2(bigW*(gun?.42:.30),H*.42),fx+bigW*.09,H*.74];p.id=[ix-ox*kk-ox0,iy-oy*kk-oy0,kk/(p.iw/it.w)]}
  const n=p.fan.length,A=wide?100:mob?104:86;p.fd=1;p.fx=fx-ox0;p.fy=fy+V*.02-oy0;
  /* pairs stand opposite each other: the first at the outer right, the second at the outer left, and so on towards the top. Wide things get more room */
  const ord=[];for(let q=1;q<n;q+=2)ord.push(q);for(let q=(n-1)-((n-1)%2);q>=0;q-=2)ord.push(q);const wt=ord.map(q=>{const it=p.fan[q].it,up=it.ang==null?0:turn(it.ang,[-90]),[bw,bh]=box(it,up);return .62+.62*R.min(1.2,bw/bh)}),W0=wt.reduce((a,b)=>a+b,0);let acc=0;
  ord.forEach((q,m)=>{const f=p.fan[q],th=n<2?0:-A+2*A*(acc+wt[m]/2)/W0,t=th*R.PI/180,e=R.pow(R.abs(R.sin(t)),1.5),sp=spread([f.it],[0,0],V*((mob?.285:.255)+(mob?-.035:.07)*e),V*((mob?.185:.165)+.02*e))[0],far=V*((mob?.275:.247)+(mob?.277*(side-1)-.02:.15*(side-1)+.03)*e);acc+=wt[m];Object.assign(f,{w:sp.w,h:sp.h,deg:sp.deg+(f.it.ang==null?th*.6:th),th:t,far});f.im.style.width=px(f.w);f.im.style.height=px(f.h)});
  const as=V*1.9;p.aura.style.width=p.aura.style.height=px(as);p.ax=p.fx-as/2;p.ay=p.fy-as/2}
 else if(p.fan.length){const sp=spread(p.fan.map(f=>f.it),mob?[-92,92]:[-74,82],mob?big*.2:H*.29,mob?W*.2:H*.17);p.fd=mob?R.min(big*.23,W*.36):R.min(H*.35,big*.27);p.fx=mob?W*.5:bigW*.665-bigW/2;p.fy=mob?big*.3-big/2:H*.5;p.fan.forEach((f,n)=>{Object.assign(f,{w:sp[n].w,h:sp[n].h,deg:sp[n].deg,th:sp[n].th*R.PI/180});f.im.style.width=px(f.w);f.im.style.height=px(f.h)})}}
const tf=(el,x,y,w,h,r,s,more="")=>{el.style.transform=`translate3d(${(x-w/2).toFixed(1)}px,${(y-h/2).toFixed(1)}px,0) ${more}rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`};
function paint(now){
 const n=P.length;if(!n)return;const U=unf<1?(unf<=0?0:1-R.pow(1-unf,4)):1,ly=unf<1?innerHeight/2-lu.getBoundingClientRect().top:0,C0=unf<1?(mob?ly:W/2+.15*(ly-H/2)):0;const t=now/1000,sum=P.reduce((v,p)=>v+p.o,0)||1,free=(mob?H-top0:W)-n*ss,th=R.atan2(S,mob?W:H)*180/R.PI;let at=0;
 P.forEach((p,i)=>{
  const len=ss+free*p.o/sum,k=sm(cl((len-ss)/R.max(1,big-ss))),a=at+(mob?top0:0),b=a+len,m=(a+b)/2,cx=mob?0:m,cy=mob?m:0;at+=len;
  let A=i?a:-S*2,B=i<n-1?b:(mob?H:W)+S*2;if(U<1){A=C0+(A-C0)*U;B=C0+(B-C0)*U;if(lines2&&(!i||i===n-1)){const l=lines2[i?1:0],q=i?B:A;l.style.translate=mob?`0 ${px(q)}`:`${px(q)} 0`;l.style.opacity=cl(1.35-U*1.1)}if(n<2&&lines2)lines2[1].style.translate=mob?`0 ${px(B)}`:`${px(B)} 0`}const h=S/2,poly=mob?`polygon(0 ${px(A+h)},${px(W)} ${px(A-h)},${px(W)} ${px(B-h)},0 ${px(B+h)})`:`polygon(${px(A+h)} 0,${px(B+h)} 0,${px(B-h)} ${px(H)},${px(A-h)} ${px(H)})`,e=1,go=(1-e)*(i%2?-1:1);
  if(p.poly!==poly)p.cut.style.clipPath=p.poly=poly;p.cut.style.transform=e<1?(mob?`translateX(${px(go*W)})`:`translateY(${px(go*H)})`):"none";p.k=k;
  {const ea=U<1?C0+(a-C0)*U:a;p.edge.style.transform=mob?`translate3d(${px(go*W)},${px(ea-1.5)},0) skewY(${-th}deg)`:`translate3d(${px(ea-2)},${px(go*H)},0) skewX(${-th}deg)`}
  const X=i===cur?tx:0,Y=i===cur?ty:0;
  if(mob)tf(p.map,W/2,m*.96+(top0+i*ss+big/2)*.04-(i?0:top0*.3),W*1.06,big+top0+S,0,1);else tf(p.map,m*.9+W*.05-X*10,H/2-Y*6,W*1.07,H*1.05,0,1);
  /* the Legend, and what its ability does to it */
  let dx=0,dy=0,op=1,sc=1;const M=PW[p.L.leg]||PW.wraith,lx=cx+mix(p.lc[0],p.ld[0],k),ly=cy+mix(p.lc[1],p.ld[1],k),ls=mix(p.lc[2],p.ld[2],k),lh=p.lh*ls;p.gate=null;
  if(p.q<1&&p.q>0){const q=p.q,g=arrive({leg:p.L.leg,x:lx,y:ly,w:p.lw*ls,h:lh},q,mob?W:big,H),s=R.sin(q*R.PI);if(M[3]<=7){g.gate.x-=g.dx/H;if(M[3]!==3)g.gate.y+=g.dy/H}/* her snare lands at her feet, never on the price */if(!mob&&M[3]===9)g.gate.x+=.43;p.gate=g.gate;
   if(M[0]===2)dy=-.07*lh*R.sin(R.pow(q,.7)*R.PI);else if(M[0]===3)dy=-.07*lh*s;else if(M[0]===8)op=1-.6*R.pow(s,.6);else if(M[0]===6){dx=.03*lh*s;dy=-.06*lh*s}else if(M[0]===7)dy=-.05*lh*s;else sc=1+.02*s}
  const br=amb&&R.sin(t/1.5+i);p.leg.style.opacity=op;tf(p.leg,lx+dx-X*8,ly+dy-Y*4,p.lw,p.lh,0,ls*sc*(1+br*.003));
  const lift=i===cur?charge*charge:p.hov*.2,sway=amb&&R.sin(t/1.7+i*2)*1.6,bob=amb&&R.cos(t/2.1+i*2)*(mob?3:6),ix=cx+mix(p.ic[0],p.id[0],k)+X*22+p.s*W*.12,iy=cy+mix(p.ic[1],p.id[1],k)+bob*mix(.6,1,k)+Y*14-lift*16,is=mix(p.ic[2],p.id[2],k)*(1+lift*.05+p.hov*.06),rz=p.deg+sway+p.s*40;
  p.item.style.opacity=1-p.s*p.s;tf(p.item,ix,iy,p.iw,p.ih,rz,is,`rotateY(${(X*14).toFixed(1)}deg) rotateX(${(-Y*9).toFixed(1)}deg) `);p.T={x:ix,y:iy,rz,s:is,ry:X*14,rx:-Y*9};
  p.fan.forEach((f,j)=>{const g=cl(k*1.5-.5),r=(f.far||p.fd)*(.3+.7*g)*(1+lift*.05),sw=amb&&R.sin(t/2.3+j*.9)*.9,vis=g*f.v;f.im.style.opacity=vis;f.im.style.visibility=vis<.01?"hidden":"visible";if(vis>=.01)tf(f.im,cx+p.fx+R.sin(f.th*g)*r+X*13,cy+p.fy-R.cos(f.th*g)*r+Y*7,f.w,f.h,f.deg-(1-g)*f.th*57.3+sw,.55+.45*g)});
  if(p.aura){p.aura.style.opacity=k*(.94+.06*br);p.aura.style.transform=`translate3d(${(cx+p.ax+X*9).toFixed(1)}px,${(cy+p.ay+Y*5).toFixed(1)}px,0)`}
  p.side.style.opacity=k;p.side.style.transform=mob?`translate3d(0,${px(i?a:0)},0)`:`translate3d(${px(a-S/2)},0,0)`;p.low.style.transform=mob?`translate3d(0,${px(b-big)},0)`:"none";p.low.style.opacity=mob?k:1;p.dim.style.opacity=(1-k)*(.36-.34*p.hov);
  const o2=cl(1-k*2.4);p.tag.style.opacity=o2;p.tag.style.visibility=o2<.02?"hidden":"visible";p.tag.style.transform=mob?`translate3d(18px,${px(m)},0) translateY(-50%)`:`translate3d(${px(m-S*(i&&i<n-1?.505:.2)-(ss-40)/2)},${px(H-26-p.hov*8)},0) translateY(-100%)`;
  if(i===cur&&light.__p!==poly)light.style.clipPath=light.__p=poly});
 shine(t)}
/* the light of the open slice: air, the ability, and the glow that runs over the item */
let odd=0;
function shine(t){
 const p=P[cur];if(!G2||!p||!p.T)return;/* the light rests while the page moves, and draws every second time when nothing happens */if(!PH&&!still&&!p.gate&&p.k>.98&&unf>=1&&light.width>1&&(window.AC_BUSY||odd||window.AC_SLOW&&performance.now()%200>40))return;if(PH){const y=p.gate?"":"none";if(light.style.display!==y)light.style.display=y;if(y)return}const k=PH?.6:R.min(1,1080/R.max(W,H)),w=R.round(W*k),h=R.round(H*k);if(light.width!==w||light.height!==h){light.width=w;light.height=h}G2.clear(w,h);const ok=!PH&&G2.ready("item");if(PH);else if(!still)G2.air(p.aura?"magma":p.L.world,{w,h,t,q:p.aura?.42:1});else if(!ok)setTimeout(()=>paint(6e3),160);
 if(p.gate)G2.gate({...p.gate,w,h,t});const C=FX.LOOK[p.L.world],T=p.T,a=T.rz*R.PI/180,ca=R.cos(a),sa=R.sin(a),b=T.ry*R.PI/180,cb=R.cos(b),sb=R.sin(b),c=T.rx*R.PI/180,cc=R.cos(c),sc=R.sin(c);if(p.s>.05||PH)return;
 G2.item(p.it.src,(sx,sy)=>{const lx=sx*p.iw*T.s,ly=sy*p.ih*T.s,x1=lx*ca-ly*sa,y1=lx*sa+ly*ca,y2=y1*cc,z2=y1*sc,x3=x1*cb+z2*sb;return[(T.x+x3)/W*2-1,1-(T.y+y2)/H*2,1]},{t,c:charge*p.k,k:C[0],l:C[1],ang:p.it.ang,id:cur})}
function tick(now){
 raf=0;const dt=R.min(.034,(now-last)/1000||.016);last=now;if(document.body.classList.contains("modal-open")){if(PH)setTimeout(wake,400);else raf=requestAnimationFrame(tick);return}
 if(!held0){boot+=dt;if(unf<1){unf=R.min(1,unf+dt/1.25);if(unf>=1&&lines2){lines2.forEach(l=>l.remove());lines2=null}}}const pw=press&&now-press>140;if(!PH)charge+=((pw?1:over===cur?.42:.17+.06*R.sin(now/1500))-charge)*R.min(1,dt*(pw?1.7:2.2));tx+=(mx-tx)*R.min(1,dt*5);ty+=(my-ty)*R.min(1,dt*5);
 P.forEach((p,i)=>{const want=i===cur?1:over===i&&!mob?.055:0;for(let q=0,m=R.max(1,R.round(dt/.008)),h=dt/m;q<m;q++){p.vel+=((want-p.o)*92-p.vel*18.6)*h;p.o=R.max(0,p.o+p.vel*h)}p.hov+=((over===i&&i!==cur?1:0)-p.hov)*R.min(1,dt*8);if(p.q<1)p.q=R.min(1,p.q+dt/((PW[p.L.leg]||[])[3]>7?2.1:1.5));p.s=R.max(0,p.s-dt*2.4*(p.s+.12));p.fan.forEach(f=>f.v+=((f.it===p.it?0:1)-f.v)*R.min(1,dt*6))});
 odd^=1;paint(now);{const p=P[cur];if(p&&p.wait&&p.k>.62)reveal(p)}
 if(PH&&!held0&&unf>=1&&boot>2&&P.every((p,i)=>{const w=i===cur?1:0;if(R.abs(p.o-w)>.0015||R.abs(p.vel)>.01||p.q<1||p.s>0||p.wait||p.fan.some(f=>R.abs(f.v-(f.it===p.it?0:1))>.004))return false;p.o=w;p.vel=0;return true})){paint(now);return}
 if(seen&&!document.hidden)raf=requestAnimationFrame(tick)}
function wake(){if(!raf&&!still&&P.length){last=performance.now();raf=requestAnimationFrame(tick)}}
function reveal(p,first){p.wait=0;p.info.inert=false;p.info.classList.add("on");p.info.setAttribute("aria-hidden","false");if(!still)[...p.info.children].forEach((c,n)=>c.animate([{opacity:0,transform:mob?"translateY(18px)":"translateX(30px)"},{opacity:1,transform:"none"}],{duration:520,delay:(first?760:0)+n*38,easing:"cubic-bezier(.16,1,.3,1)",fill:"backwards"}))}
function choose(i,first){
 if(i===cur||!P[i])return;const was=P[cur],p=P[i];cur=i;if(was){was.info.classList.remove("on");was.info.setAttribute("aria-hidden","true");was.info.inert=true;was.wait=0;was.hit.setAttribute("aria-expanded","false")}
 P.forEach((q,n)=>q.el.classList.toggle("on",n===i));p.hit.setAttribute("aria-expanded","true");if(LITE&&!first){p.map.src=FX.mapSrc(p.L.world);p.item.src=p.it.src}charge=R.min(charge,.12);over=-1;if(G2)G2.preload(p.it.src);
 if(first||still)reveal(p,first);else p.wait=1;
 if(!still&&!first)setTimeout(()=>{if(cur===i){p.q=.001;wake()}},240);
 if(still){P.forEach((q,n)=>q.o=n===i?1:0);paint(6e3)}
 if(mob&&!first){const y=lu.getBoundingClientRect().top+scrollY+top0+i*ss-(i?12:top0);if(scrollY>y||scrollY+innerHeight<y+big)scrollTo({top:y,behavior:still?"auto":"smooth"})}wake()}
if(mq("(hover:hover)")&&!still)lu.addEventListener("pointermove",e=>{mx=e.clientX/W*2-1;my=e.clientY/H*2-1});
lu.addEventListener("keydown",e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d||P.length<2||e.target.closest(".pick-own"))return;if(mob?/Left|Right/.test(e.key):/Up|Down/.test(e.key))return;e.preventDefault();const i=(cur+d+P.length)%P.length;choose(i);P[i].hit.focus({preventScroll:true})});
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)wake()}).observe(lu);document.addEventListener("visibilitychange",()=>{if(!document.hidden)wake()});
/* Q: the Legend uses its ability again */
addEventListener("keydown",e=>{if(e.code!=="KeyQ"||e.repeat||e.ctrlKey||e.metaKey||e.altKey||still||cur<0||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)||document.body.classList.contains("modal-open"))return;if(P[cur].q>=1)P[cur].q=.001});

/* called before the rows are drawn, then once after. Dearest account first. The list with filters under it appears once there are more accounts than fit here */
window.acBeforeLoad=l=>{document.body.classList.toggle("few",l.length<=MAX);APEX.load(l);assign(l)};
window.AC={PW,arrive,ART,fit,isGun,look,money,lines,turn,box,still,FACE,legSrc,LITE,SM,legName,face,go:id=>choose(P.findIndex(p=>Number(p.a.id)===Number(id)))};
window.acAfterLoad=function(accounts){
 list=[...accounts].sort((a,b)=>Number(b.price)-Number(a.price)||b.id-a.id);row.replaceChildren();P=[];cur=-1;$("stockTitle").textContent=`All ${accounts.length} accounts`;if(window.acReady)window.acReady(list);
 if(!list.length){row.innerHTML='<div class="lu-none"><h2 class="wide">Next drop soon</h2><p>New accounts are posted on Discord first.</p><a class="go" href="https://discord.gg/apexcheap" target="_blank" rel="noopener noreferrer">Open Discord</a></div>';return}
 P=list.slice(0,MAX).map(make);P.forEach(p=>{p.info.inert=true});luSize();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(luSize);boot=still?9:0;const go1=()=>{held0=false;document.body.classList.add("opened");theLine();if(lines2)lines2.forEach(l=>l.classList.remove("wait"));if(lines2)unf=0;last=performance.now();choose(0,true);P.forEach((p,i)=>p.o=i?0:1);paint(performance.now());if(!still)row.animate([{opacity:0},{opacity:1}],{duration:520,easing:"ease-out"})};if(OP.busy&&!still){held0=true;P.forEach((p,i)=>p.o=i?0:1);row.style.visibility="hidden";OP.then(()=>{row.style.visibility="";go1()})}else go1();
 if(location.hash==="#accounts"&&document.body.classList.contains("few"))scrollTo(0,0)};
if(OP.busy)OP.then(()=>{if(!P.length&&!OP.cut){document.body.classList.add("opened");theLine()}});else if(OP.used&&!OP.cut)theLine();
window.acFailed=()=>{if(lines2){lines2.forEach(l=>l.remove());lines2=null}document.body.classList.add("few");row.innerHTML='<div class="lu-none"><h2 class="wide">The shop did not load</h2><p>Refresh the page, or see the accounts on Discord.</p><a class="go" href="https://discord.gg/apexcheap" target="_blank" rel="noopener noreferrer">Open Discord</a></div>'};
document.querySelectorAll('a[href="#accounts"]').forEach(a=>a.addEventListener("click",e=>{if(!document.body.classList.contains("few"))return;e.preventDefault();scrollTo({top:0,behavior:still?"auto":"smooth"})}));
/* ---------------------------------------------------------------- squad behind the custom build call */
/* the closing shot: the Legends rise into place as the page ends, the front ones less than the back ones */
const crew=document.querySelector(".crew"),men=crew?[...crew.querySelectorAll('img')]:[];let queued=0;
const thumbs=[...document.querySelectorAll('.thumb [data-at]')].map(a=>[a,$(a.dataset.at)]);
function scrolled(){queued=0;if(PH){if(crew&&!still)men.forEach(m=>m.style.translate='0 0%');if(window.AC_CHAIN)AC_CHAIN.place();return}if(LITE&&thumbs[0]){let on=thumbs[0][0];for(const[a,s]of thumbs)if(s&&s.getBoundingClientRect().top<innerHeight*.55)on=a;for(const[a]of thumbs)a.classList.toggle('on',a===on)}if(!crew||still)return;const b=crew.getBoundingClientRect(),k=R.max(0,R.min(1,(b.bottom-innerHeight*.72)/(b.height+innerHeight*.28)));if(b.top<innerHeight&&b.bottom>0)men.forEach((m,n)=>m.style.translate=`0 ${(k*[34,46,24,12,20,40,50][n]).toFixed(1)}%`);if(window.AC_CHAIN)AC_CHAIN.place()}
if(PH){let w=0;const mark=()=>{let on=thumbs[0]&&thumbs[0][0];for(const[a,s]of thumbs)if(s&&s.getBoundingClientRect().top<innerHeight*.55)on=a;for(const[a]of thumbs)a.classList.toggle("on",a===on)};addEventListener("scroll",()=>{clearTimeout(w);w=setTimeout(mark,110)},{passive:true});mark()}else addEventListener("scroll",()=>{if(!queued)queued=requestAnimationFrame(scrolled)},{passive:true});scrolled();
let rs=0,lw=innerWidth;addEventListener("resize",()=>{clearTimeout(rs);/* the bar of the phone browser comes and goes while you scroll: that is not a new size */rs=setTimeout(()=>{if(PH&&innerWidth===lw)return;luSize();if(innerWidth!==lw){lw=innerWidth;hang()}scrolled()},140)});

/* menu */
const menu=$("acMenu"),nav=$("acMobileNav");
const set=o=>{menu.setAttribute("aria-expanded",String(o));menu.setAttribute("aria-label",o?"Close menu":"Open menu");nav.hidden=!o};
menu.addEventListener("click",()=>set(nav.hidden));nav.addEventListener("click",e=>{if(e.target.closest("a"))set(false)});
})();
