/* Matches each listing to its own item art, then runs the stage, the stock rows and the wall. */
(()=>{
"use strict";
const $=id=>document.getElementById(id),R=Math,mq=q=>matchMedia(q).matches;
const still=mq("(prefers-reduced-motion: reduce)");
const ART=(window.AC_ART||[]).map(a=>({src:"./"+a[0],name:new RegExp(a[1],"i"),legend:a[2]?new RegExp(a[2],"i"):null,h:a[3],w:a[4],hh:a[5],ang:a[6],s:a[7],label:a[8],id:a[0].split("/").pop().replace(".webp",""),group:/^assets/.test(a[0])?a[0].split("/")[2].split("-")[0]:""}));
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
 return [...heir,...byLegend,...own,...rest.filter(x=>!own.some(o=>o.label.toLowerCase().includes(x.label.toLowerCase())))].filter(x=>!no.includes(x.group)).filter((x,i,l)=>l.findIndex(y=>y.src===x.src)===i);
}
/* official Legend art: where the face is inside the 1120 x 630 picture */
const FACE={bangalore:[562,131],horizon:[480,108],pathfinder:[562,195],wraith:[597,174],revenant:[534,127],octane:[571,135],ash:[549,155],valkyrie:[599,146],bloodhound:[539,160],crypto:[528,183],loba:[543,122],caustic:[569,174],alter:[653,157],axle:[515,150],ballistic:[630,110],catalyst:[560,105],conduit:[572,152],fuse:[589,111],gibraltar:[525,140],lifeline:[565,262],"mad-maggie":[566,117],mirage:[572,152],newcastle:[548,157],rampart:[420,157],seer:[560,152],sparrow:[519,146],vantage:[560,146],wattson:[572,146]};
const KIN={vk:"valkyrie",bh:"bloodhound"},SPARE=["revenant","bloodhound","loba","crypto","caustic","lifeline","seer","fuse","gibraltar","wattson","mirage","rampart","newcastle","catalyst","alter","ballistic","conduit","vantage","sparrow","mad-maggie","axle","octane","pathfinder"];
const legSrc=(l,small)=>`./assets/legends/${l}${small?"-s":""}.webp`,legName=l=>l.replace("mad-maggie","mad maggie").replace(/\b\w/g,c=>c.toUpperCase());
/* who stands on the account: the Legend its heirloom belongs to, then the Legend it is played on most. An item any Legend can use can be shown with any of them. */
function cast(a,items,used){
 const t=String(a.title).toLowerCase().replace(/\bvalk\b/,"valkyrie"),d=String(a.details||""),own=[...new Set(items.map(x=>x.group).filter(g=>FACE[g]))].sort((p,q)=>(t.includes(q)?1:0)-(t.includes(p)?1:0)||(t.indexOf(p)-t.indexOf(q)));
 const kills=[...d.matchAll(/([\d,]+)\s+([A-Z][a-z]+(?: Maggie)?)\s+kills/g)].map(m=>[Number(m[1].replace(/,/g,"")),m[2].toLowerCase().replace(" ","-")]).filter(k=>FACE[k[1]]).sort((p,q)=>q[0]-p[0]).map(k=>k[1]);
 const any=items.some(x=>!FACE[x.group]),free=l=>!used.has(l);
 return own.find(free)||kills.find(free)||(any||!items.length?SPARE.find(free):null)||own[0]||kills[0]||"wraith";
}
/* the one or two accounts that cost about twice as much as the usual one */
function golden(list){const p=list.map(a=>Number(a.price)||0).sort((x,y)=>x-y),mid=p[p.length>>1]||0;return new Set(list.length<2?[]:[...list].sort((x,y)=>y.price-x.price).slice(0,list.length<5?1:2).filter(a=>a.price>=400&&a.price>=mid*1.9).map(a=>Number(a.id)))}
function assign(list){
 const rich=golden(list);
 looks.clear();const used=new Set(),worlds=new Set(),legs=new Set(),spare=["predator","reactor","hex","smoke","dive","portal","volt","toxic","rift","magma","frost","gravity","dawn"];
 for(const a of [...list].sort((p,q)=>q.id-p.id)){
  let items=find(a);const leg=cast(a,items,legs);legs.add(leg);
  /* the item in front is the one this Legend would hold */
  const at=f=>items.findIndex(x=>!FACE[x.group]&&f(x)),big=x=>x.group||/void disruption/i.test(x.label),k=[items.findIndex(x=>x.group===leg),at(x=>big(x)&&!used.has(x.label||x.src)),at(big),at(x=>!used.has(x.label||x.src)),at(()=>true)].find(n=>n>=0);
  if(k>0)items=[items[k],...items.filter((_,i)=>i!==k)];
  if(!items.length){const r=ac8Rank(a);items=[RANK[r]||{src:(ac19ImageList(a)[0]||"./assets/logo-112.webp"),h:345,w:1120,hh:630,ang:null}]}
  used.add(items[0].label||items[0].src);
  const preds=Object.values(APEX.seasons(a)).filter(x=>x.kind==="predator").length;
  const world=[FX.pick(items[0]),...(preds>2?["predator"]:[]),...items.slice(1).map(FX.pick),...spare].find(w=>!worlds.has(w))||FX.pick(items[0]);worlds.add(world);
  looks.set(Number(a.id),{all:items,items,world,leg,gold:rich.has(Number(a.id)),also:APEX.not(a),melee:items.filter(x=>x.group&&x.group!=="shards")});
 }
}
const look=id=>looks.get(Number(id))||{items:[],all:[],world:"predator",leg:"wraith"};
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
const isGun=it=>it.ang!=null&&R.abs(it.ang)<=30&&it.w>it.hh*1.8;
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
 `<div class="bn-frame"><div class="bn-pic">${gold?'<div class="bn-fan" aria-hidden="true"></div>':""}<img class="bn-leg" src="${legSrc(L.leg,!gold)}" alt="" loading="lazy" decoding="async" onerror="this.remove()"><div class="bn-shade"></div><div class="band-art" aria-hidden="true"></div></div>${lead?`<span class="lead">${lead}</span>`:""}${APEX.video(a)?'<span class="bn-vid">Video</span>':""}${acSeasonList(a,gold?6:3)}</div>`+
 `<div class="bn-in"><h2>${e(l[0]||"Apex account")}${l[1]?`<small${/master/i.test(l[1])&&!/pred/i.test(l[1])?' class="ms"':""}>${e(l.slice(1).join(" "))}</small>`:""}</h2>${acTracks(a,gold?5:3)}`+
 `<div class="acard-buy"><span class="acard-price">${money(a.price)}</span><button type="button" class="go live-buy" data-buy-id="${id}">${gold?"Buy account":"Buy"}</button></div></div></article>`;
};
function hang(){
 FX.tidy();document.querySelectorAll(".acard").forEach(b=>{
  const pic=b.querySelector(".bn-pic"),host=b.querySelector(".band-art"),leg=b.querySelector(".bn-leg"),W=pic.clientWidth,H=pic.clientHeight,L=look(b.dataset.accountId),it=L.items[0];
  if(leg){const k=H*.97/630,[fx]=FACE[L.leg],cx=(fx*.65+560*.35)*k;leg.style.width=1120*k+"px";leg.style.height=630*k+"px";leg.style.left=W*.5-cx+"px";leg.style.top=H*.035+"px"}
  FX.drop(b.__view);host.replaceChildren();const spots=[];
  {const gun=isGun(it),p=L.gold?fit(it,W*.5,H*.64,W*.42,H*.36,[-24,24]):fit(it,W*.5,H*.6,W*(gun?.96:.78),H*.37,gun?[-16]:[-50,50]),im=new Image();im.src=it.src;im.alt="";im.loading="lazy";im.decoding="async";im.style.cssText=p.css;host.append(im);spots.push(p)}
  if(L.gold){const f=b.querySelector(".bn-fan"),its=L.melee.filter(x=>x!==it).slice(0,12),D=R.min(H*.43,W*.4);f.style.left=W/2+"px";f.style.top=H*.6+"px";
   f.replaceChildren(...spread(its,[-84,84],R.min(H*.42,W*.36),H*.24).map((e,n)=>{const im=new Image();im.src=e.it.src;im.alt="";im.loading="lazy";im.decoding="async";im.style.cssText=`width:${e.w}px;height:${e.h}px;margin:${-e.h/2}px 0 0 ${-e.w/2}px;--th:${e.th}deg;--r:${-D}px;--deg:${e.deg-e.th}deg;transition-delay:${n*14}ms`;return im}))}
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
 if(!mq("(hover:hover)")&&!still){centre.disconnect();document.querySelectorAll(".acard").forEach(c=>centre.observe(c))}
};

/* ---------------------------------------------------------------- stage */
const stage=$("stage"),holder=$("stageItems"),maps=$("stageWorld"),energy=$("stageEnergy"),panel=$("stageLine"),rail=$("stageRail"),hint=$("stageHint");
let list=[],cur=-1,groups=new Map(),raf=0,last=0,seen=true,auto=0,tx=0,ty=0,mx=0,my=0,drag=null,out=0,charge=still?.45:0,press=0,near=false;
const slim=()=>mq("(max-width:760px),(max-aspect-ratio:1/1)");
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
/* each account is a Legend and the item in front on its own map; big collections also fan out behind the Legend */
function build(i){
 if(groups.has(i))return groups.get(i);const L=look(list[i].id),mk=(src,k)=>{const im=new Image();im.alt="";im.draggable=false;im.onerror=()=>{im.style.display="none"};im.src=src;im.className=k?"st-item":"st-leg";holder.insertBefore(im,energy);return im};
 const g={i,p:0,v:0,t:0,q:1,o:1,s:0,els:[{leg:L.leg,k:0,im:mk(legSrc(L.leg),0)},{it:L.items[0],k:1,im:mk(L.items[0].src,1)}],fan:[]};
 if(L.melee.length>5)g.fan=L.melee.slice(0,12).map(it=>{const im=mk(it.src,1);im.className="st-fan";holder.insertBefore(im,holder.firstChild);return{it,im,v:it===L.items[0]?0:1}});
 groups.set(i,g);size(g);mapFor(L.world);if(G2)G2.preload(L.items[0].src);return g;
}
function size(g){
 const W=stage.clientWidth,H=stage.clientHeight,s=slim(),[a,b]=g.els;
 {const h=s?R.min(H*.6,W*1.45):H*1.0,k=h/630,[fx]=FACE[a.leg];a.w=1120*k;a.h=h;a.x=(s?W*.5:W*.63)-(fx*.6+560*.4-560)*k;a.y=(s?H*.085:H*.055)+h/2;a.deg=0;a.d=.55}
 {const gun=b.it.ang!=null&&R.abs(b.it.ang)<=30&&b.it.w>b.it.hh*1.8;b.deg=turn(b.it.ang,gun?[-15]:[-52,52]);const[bw,bh,ox,oy]=box(b.it,b.deg),room=s?[W*(gun?.86:.6),H*.25]:[W*(gun?.42:.31),H*.54],k=R.min(room[0]/bw,room[1]/bh);b.w=b.it.w*k;b.h=b.it.hh*k;b.x=(s?W*.64:W*(gun?.77:.82))-ox*k;b.y=(s?H*.43:H*.56)-oy*k;b.d=1.25}
 if(g.fan.length){const D=s?R.min(H*.2,W*.36):R.min(H*.36,W*.235),sp=spread(g.fan.map(f=>f.it),s?[-92,92]:[-62,98],s?H*.17:H*.31,s?W*.2:H*.175);g.cx=a.x-a.w/2+(FACE[a.leg][0]*.6+224)*a.h/630;g.cy=s?H*.33:H*.555;g.D=D;g.fan.forEach((f,n)=>{Object.assign(f,{w:sp[n].w,h:sp[n].h,deg:sp[n].deg,th:sp[n].th*R.PI/180});f.im.style.width=f.w+"px";f.im.style.height=f.h+"px"})
  if(!s){const k=.8;b.x=W*.83+(b.x-W*(isGun(b.it)?.77:.82))*k;b.y=H*.66+(b.y-H*.56)*k;b.w*=k;b.h*=k}}
 g.els.forEach(e=>{e.im.style.width=e.w+"px";e.im.style.height=e.h+"px"});
}
const G2=FX.ok?FX.engine(energy):null;if(G2){G2.warm("item");G2.warm("air");G2.warm("gate");G2.warm("gate2");if(still)G2.onload=()=>paint(6e3)}
if(!G2||still)hint.hidden=true;if(!mq("(hover:hover)"))hint.textContent="Press and hold the item";
/* the map changes with a slanted wipe; both pictures stay sharp the whole time */
const mapEls=new Map();
function mapFor(w){let m=mapEls.get(w);if(!m){m=new Image();m.alt="";m.decoding="async";m.onerror=()=>{m.onerror=null;m.src="./assets/olympus.webp"};m.src=FX.mapSrc(w);m.className="stage-map";mapEls.set(w,m);maps.append(m)}m.style.objectPosition=FX.mapPos(w,stage.clientWidth<stage.clientHeight);return m}
let shown=null,zi=1;
function showMap(w,dir){const m=mapFor(w);if(m===shown)return;m.style.zIndex=++zi;m.classList.add("on");const old=shown;shown=m;if(still||!old){old&&old.classList.remove("on");return}
 const a=dir>0?["polygon(118% 0,118% 0,100% 100%,100% 100%)","polygon(-18% 0,118% 0,100% 100%,-36% 100%)"]:["polygon(0 0,0 0,-18% 100%,-18% 100%)","polygon(0 0,136% 0,118% 100%,-18% 100%)"];
 m.animate([{clipPath:a[0]},{clipPath:a[1]}],{duration:900,easing:"cubic-bezier(.6,0,.15,1)"}).finished.then(()=>{if(shown!==old)old.classList.remove("on")}).catch(()=>{})}
function light(now){
 if(!G2||cur<0||document.body.classList.contains("modal-open"))return;const W=stage.clientWidth,H=stage.clientHeight,t=now/1000,k=R.min(1,1600/R.max(W,H)),w=R.round(W*k),h=R.round(H*k);
 if(energy.width!==w||energy.height!==h){energy.width=w;energy.height=h}G2.clear(w,h);const ready=G2.ready("item");if(!still)G2.air(look(list[cur].id).world,{w,h,t});else if(!ready)setTimeout(()=>paint(6e3),160);
 {const g=groups.get(cur);if(g&&g.gate&&g.q<1)G2.gate({...g.gate,w,h,t})}
 groups.forEach((gr,i)=>{const C=FX.LOOK[look(list[i].id).world],e=gr.els[1],T=e.T;if(!T||T.gone)return;const a=T.rz*R.PI/180,ca=R.cos(a),sa=R.sin(a),b=T.ry*R.PI/180,cb=R.cos(b),sb=R.sin(b),c=T.rx*R.PI/180,cc=R.cos(c),sc=R.sin(c);
  G2.item(e.it.src,(sx,sy)=>{const lx=sx*e.w,ly=sy*e.h,x1=lx*ca-ly*sa,y1=lx*sa+ly*ca,y2=y1*cc,z2=y1*sc,x3=x1*cb+z2*sb,z3=-x1*sb+z2*cb,f=1400/(1400-z3),px=W/2+(T.x+x3-W/2)*f,py=H/2+(T.y+y2-H/2)*f,wc=1/f;return[(px/W*2-1)*wc,(1-py/H*2)*wc,wc]},{t,c:i===cur?charge:.2,k:C[0],l:C[1],ang:e.it.ang,id:i})});
}
function paint(now){
 const W=stage.clientWidth,H=stage.clientHeight;
 groups.forEach((g,i)=>{const gone=R.abs(g.p)>1.2&&g.t!==0,lift=i===cur?charge*charge:0;g.els.forEach(e=>{
  e.im.style.visibility=gone?"hidden":"visible";if(gone){e.T={gone};return}
  if(e.leg){const br=still?0:R.sin(now/1500+i),A=g.q<1?arrive(e,g.q,W,H):null,gp=A?0:g.p;g.gate=A&&A.gate;e.im.style.opacity=A?A.op:R.max(0,1-R.abs(gp)*(i===cur?.9:1.7));e.im.style.clipPath=A?A.clip:"none";e.im.style.transform=`translate3d(${e.x-e.w/2+gp*W*e.d+tx*14+(A?A.dx:0)}px,${e.y-e.h/2+ty*7-out*H*.06+(A?A.dy:0)}px,0) rotate(${A?A.rz:0}deg) scale(${(1+br*.0022)*(A?A.sc:1)},${(1+br*.0055)*(A?A.sc:1)})`;return}
  e.im.style.opacity=g.s>0?1-g.s*g.s:1;const sway=still?0:R.sin(now/1700+i)*1.4,bob=still?0:R.cos(now/2100+i)*7,X=e.x+(g.p*e.d+g.s*.2)*W+tx*34,Y=e.y+bob+ty*20-out*H*.2+R.abs(g.p)*H*.12-lift*16,rz=e.deg+g.p*70+g.s*50+sway-(still?0:lift*3);
  e.T={x:X,y:Y,rz,ry:tx*15,rx:-ty*10};e.im.style.transform=`translate3d(${X-e.w/2}px,${Y-e.h/2}px,0) rotateY(${tx*15}deg) rotateX(${-ty*10}deg) rotate(${rz}deg)`});
  g.fan.forEach((f,n)=>{f.im.style.visibility=gone?"hidden":"visible";if(gone)return;const o=g.o,r=g.D*(.35+.65*o)*(1+lift*.05),sw=still?0:R.sin(now/2300+n*.9)*.9;f.im.style.opacity=R.max(0,o*f.v*(1-R.abs(g.p)*1.7*(i===cur?0:1)));f.im.style.transform=`translate3d(${g.cx-f.w/2+R.sin(f.th*o)*r+tx*22+(i===cur?0:g.p*W*.4)}px,${g.cy-f.h/2-R.cos(f.th*o)*r+ty*11-out*H*.1}px,0) rotate(${f.deg-(1-o)*f.th*57.3+sw}deg) scale(${.6+.4*o})`})});
 light(now);
}
function tick(now){
 raf=0;const dt=R.min(.034,(now-last)/1000||.016);last=now;
 {const want=press?1:near?.55:.16+.06*R.sin(now/1500);charge+=(want-charge)*R.min(1,dt*(press?1.6:2.2));if(press&&charge>.94)hint.classList.add("done")}
 groups.forEach((g,i)=>{if(drag&&!press&&i===cur)return;const n=R.max(1,R.round(dt/.012));for(let q=0;q<n;q++){const h=dt/n;g.v+=((g.t-g.p)*74-g.v*14.5)*h;g.p+=g.v*h}});
 {const g=groups.get(cur);if(g){if(g.q<1&&g.els[0].im.complete)g.q=R.min(1,g.q+dt/((PW[g.els[0].leg]||[])[3]>7?2.1:1.35));if(g.q>.45)g.o+=(1-g.o)*R.min(1,dt*3.4);g.s=R.max(0,g.s-dt*2.4*(g.s+.12));g.fan.forEach(f=>{const w=f.it===g.els[1].it?0:1;f.v+=(w-f.v)*R.min(1,dt*6)})}}
 tx+=(mx-tx)*R.min(1,dt*6);ty+=(my-ty)*R.min(1,dt*6);maps.style.transform=`translate3d(${(-tx*12).toFixed(2)}px,${(-ty*7).toFixed(2)}px,0) scale(1.035)`;paint(now);if(seen&&!document.hidden)raf=requestAnimationFrame(tick);
}
function wake(){if(!raf&&!still){last=performance.now();raf=requestAnimationFrame(tick)}}
/* the panel on the left is always filled in the same order */
function write(a,dir){
 const L=look(a.id),l=lines(a),e=marketEscape,code=(String(a.title).match(/#(\d{2,6})/)||[])[1],lead=APEX.leads(a.id)[0],s=slim();
 $("stageCode").innerHTML=(code?`#${code}`:"")+(lead?` <b>${lead}</b>`:"");
 $("stageTitle").innerHTML=l.slice(0,2).map((t,n)=>`<span${n?` class="rk${/master/i.test(t)&&!/pred/i.test(t)?" ms":""}"`:""}>${e(t)}</span>`).join("");
 $("stageSeas").innerHTML=acSeasonList(a,s?3:5);$("stageTracks").innerHTML=acTracks(a,s?3:4);
 const own=L.all.filter(x=>x.label);$("stageOwn").innerHTML=own.length>1&&!s?own.slice(0,own.length>7?6:7).map((x,n)=>`<li><button type="button" data-n="${n}" aria-pressed="${!n}" aria-label="Show ${e(x.label)}" title="${e(x.label)}"><img src="${x.src}" alt=""></button></li>`).join("")+(own.length>7?`<li><button type="button" data-all aria-label="See everything on this account">+${own.length-6}</button></li>`:""):"";
 $("stagePrice").textContent=money(a.price);$("stageWorks").innerHTML=acWorks(a);
 panel.style.removeProperty("--fs");for(let f=100;f>52&&panel.offsetTop<(s?stage.clientHeight*.4:86);f-=6)panel.style.setProperty("--fs",f/100);
 if(!still)[...panel.children].forEach((c,n)=>c.animate([{opacity:0,transform:`translateX(${dir*44}px)`},{opacity:1,transform:"none"}],{duration:520,delay:90+n*42,easing:"cubic-bezier(.16,1,.3,1)",fill:"backwards"}));
}
function front(n){const g=groups.get(cur),L=look(list[cur].id),it=L.all.filter(x=>x.label)[n];if(!g||!it||g.els[1].it===it)return;hold();const e=g.els[1];e.it=it;e.im.src=it.src;size(g);g.s=still?0:1;charge=still?charge:.1;if(G2)G2.preload(it.src);[...$("stageOwn").querySelectorAll("button")].forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.n===String(n))));if(still){g.fan.forEach(f=>f.v=f.it===it?0:1);paint(6e3)}wake()}
$("stageOwn").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if("all"in b.dataset)open();else front(Number(b.dataset.n))});
function go(i,dir=1,vel=0){
 if(!list.length)return;i=(i+list.length)%list.length;if(i===cur)return;
 const first=cur<0,prev=groups.get(cur),g=build(i),a=list[i];if(prev){prev.t=-dir*1.4;prev.v+=vel}
 g.p=first?.35*dir:dir*1.15;g.v=vel*.5;g.t=0;g.s=0;g.q=still?1:0;g.o=still?1:0;cur=i;{const e=g.els[1],it=look(a.id).items[0];if(e.it!==it){e.it=it;e.im.src=it.src;size(g)}g.fan.forEach(f=>f.v=f.it===it?0:1)}if(first){g.els[0].im.fetchPriority="high"}if(!still)charge=R.min(charge,.1);press=0;showMap(look(a.id).world,dir);write(a,dir);stage.classList.toggle("has-fan",g.fan.length>0);
 [...rail.children].forEach((b,n)=>b.setAttribute("aria-current",String(n===i)));const b=rail.children[i];if(b&&rail.scrollWidth>rail.clientWidth)rail.scrollTo({left:b.offsetLeft-rail.clientWidth/2+b.offsetWidth/2,behavior:first?"auto":"smooth"});
 build((i+1)%list.length);groups.forEach((x,n)=>{if(n!==i&&x!==prev){x.p=x.t=3}});if(still){groups.forEach(x=>x.p=x.t);paint(6e3)}wake();
}
function hold(){auto&&clearInterval(auto);auto=0}
function startAuto(){if(still||list.length<2)return;auto=setInterval(()=>{if(seen&&!document.hidden&&!document.body.classList.contains("modal-open"))go(cur+1)},8500)}
function open(){if(list[cur])openAccountDetails(list[cur].id)}
holder.addEventListener("contextmenu",e=>{if(e.pointerType!=="mouse")e.preventDefault()});
holder.addEventListener("pointerdown",e=>{if(e.button)return;hold();drag={x:e.clientX,t:e.timeStamp,x0:e.clientX,v:0,at:e.timeStamp};press=1;holder.setPointerCapture(e.pointerId);wake()});
holder.addEventListener("pointermove",e=>{if(!drag)return;const g=groups.get(cur),W=stage.clientWidth,dt=R.max(1,e.timeStamp-drag.t);drag.v=.6*drag.v+.4*((e.clientX-drag.x)/W/dt*1000);drag.x=e.clientX;drag.t=e.timeStamp;if(R.abs(e.clientX-drag.x0)>14)press=0;g.p=press?0:(e.clientX-drag.x0)/W;g.v=0;if(still)paint(6e3)});
const drop=e=>{if(!drag)return;const d=drag,dx=d.x-d.x0,held=e.timeStamp-d.at>320;drag=null;press=0;const g=groups.get(cur);if(!g)return;
 if(e.type==="pointerup"&&R.abs(dx)<10){g.p=0;if(!held)open();return}
 if(R.abs(g.p)>.16||R.abs(d.v)>.55)go(cur+(dx<0?1:-1),dx<0?1:-1,d.v);else{g.v=d.v;if(still){g.p=0;paint(6e3)}}};
holder.addEventListener("pointerup",drop);holder.addEventListener("pointercancel",drop);
if(mq("(hover:hover)"))stage.addEventListener("pointermove",e=>{const m=groups.get(cur);near=!!m&&R.abs(e.clientX-m.els[1].x)<stage.clientWidth*.18&&R.abs(e.clientY-m.els[1].y)<stage.clientHeight*.3;mx=e.clientX/stage.clientWidth*2-1;my=e.clientY/stage.clientHeight*2-1});
$("stagePrev").addEventListener("click",()=>{hold();go(cur-1,-1)});$("stageNext").addEventListener("click",()=>{hold();go(cur+1,1)});
stage.addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();hold();const d=e.key==="ArrowRight"?1:-1;go(cur+d,d)}});
$("stageView").addEventListener("click",open);$("stageBuy").addEventListener("click",()=>{if(list[cur])acBuyFromCard(list[cur].id)});
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)wake()}).observe(stage);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)wake()});

/* called before the rows are drawn, then once after */
window.acBeforeLoad=l=>{APEX.load(l);assign(l)};
/* Q on the opening screen: the Legend uses it again */
addEventListener("keydown",e=>{if(e.code!=="KeyQ"||e.repeat||e.ctrlKey||e.metaKey||e.altKey||still||cur<0||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)||document.body.classList.contains("modal-open"))return;const g=groups.get(cur);if(g&&g.q>=1)g.q=0});
window.AC={PW,arrive,ART,fit,isGun,look,money,lines,turn,box,still,FACE,legSrc,legName,face,go:id=>go(list.findIndex(a=>a.id===id))};
window.acAfterLoad=function(accounts){
 list=[...accounts].sort((a,b)=>b.id-a.id).slice(0,12);hold();groups.forEach(g=>[...g.els,...g.fan].forEach(e=>e.im.remove()));groups.clear();cur=-1;
 rail.replaceChildren(...list.map((a,i)=>{const b=document.createElement("button"),L=look(a.id),w=slim()?80:112,h=slim()?74:92;b.type="button";b.setAttribute("aria-label",a.title);b.innerHTML=`<i style="${face(L.leg,w,h)}"></i><b>${money(a.price)}</b>`;b.onclick=()=>{hold();go(i,i>cur?1:-1)};return b}));
 $("stockTitle").textContent=accounts.length?`${accounts.length} accounts in stock`:"Accounts";
 if(window.acReady)window.acReady(list);
 if(!list.length){panel.hidden=false;$("stageTitle").textContent="Next drop soon";$("stageBuy").hidden=$("stageView").hidden=true;return}
 panel.hidden=false;go(0);startAuto();
};
/* ---------------------------------------------------------------- squad behind the custom build call */
const wall=$("wall"),squad=[...document.querySelectorAll(".squad img")];let queued=0;
function scrolled(){queued=0;const H=innerHeight;out=still?0:R.min(1,R.max(0,scrollY/stage.clientHeight));const b=wall.getBoundingClientRect();if(!still&&b.top<H&&b.bottom>0){const k=(H-b.top)/(H+b.height)-.5;squad.forEach((m,n)=>m.style.translate=`${[-1,0,1][n]*k*46}px ${-k*[26,60,26][n]}px`)}}
addEventListener("scroll",()=>{if(!queued)queued=requestAnimationFrame(scrolled)},{passive:true});scrolled();
let rs=0,lw=innerWidth;addEventListener("resize",()=>{clearTimeout(rs);rs=setTimeout(()=>{groups.forEach(size);mapEls.forEach((m,w)=>mapFor(w));if(innerWidth!==lw){lw=innerWidth;hang();if(list[cur])write(list[cur],0)}if(still)paint(6e3);scrolled()},140)});

/* menu */
const menu=$("acMenu"),nav=$("acMobileNav");
const set=o=>{menu.setAttribute("aria-expanded",String(o));menu.setAttribute("aria-label",o?"Close menu":"Open menu");nav.hidden=!o};
menu.addEventListener("click",()=>set(nav.hidden));nav.addEventListener("click",e=>{if(e.target.closest("a"))set(false)});
})();
