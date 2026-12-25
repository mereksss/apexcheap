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
 const all=(title+"\n"+details).replace(/[^·•\n]*\bkills?\b[^·•\n]*/gi," ");
 const myth=title+"\n"+APEX.section(a,"MYTHICS");
 const named=ART.map(x=>({x,at:all.search(x.name)})).filter(o=>o.at>=0).sort((p,q)=>(q.x.group?1:0)-(p.x.group?1:0)||p.at-q.at).map(o=>o.x);
 const groups=new Set(named.map(x=>x.group).filter(Boolean));
 const byLegend=ART.filter(x=>x.legend&&!groups.has(x.group)).map(x=>({x,at:myth.search(x.legend)})).filter(o=>o.at>=0).sort((p,q)=>p.at-q.at).map(o=>o.x);
 const heir=named.filter(x=>x.group),rest=named.filter(x=>!x.group);
 return [...heir,...byLegend,...rest].filter((x,i,l)=>l.findIndex(y=>y.src===x.src)===i);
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
function assign(list){
 looks.clear();const used=new Set(),worlds=new Set(),legs=new Set(),spare=["predator","reactor","hex","smoke","dive","portal","volt","toxic","rift","magma","frost","gravity","dawn"];
 for(const a of [...list].sort((p,q)=>q.id-p.id)){
  let items=find(a);const leg=cast(a,items,legs);legs.add(leg);
  /* the item in front is the one this Legend would hold */
  const mine=items.findIndex(x=>x.group===leg),uni=mine<0?items.findIndex(x=>!FACE[x.group]&&!used.has(x.src)):-1,uni2=mine<0?items.findIndex(x=>!FACE[x.group]):-1,k=mine>=0?mine:uni>=0?uni:uni2;
  if(k>0)items=[items[k],...items.filter((_,i)=>i!==k)];
  if(!items.length){const r=ac8Rank(a);items=[RANK[r]||{src:(ac19ImageList(a)[0]||"./assets/logo-112.webp"),h:345,w:1120,hh:630,ang:null}]}
  used.add(items[0].src);
  const preds=Object.values(APEX.seasons(a)).filter(x=>x.kind==="predator").length;
  const world=[FX.pick(items[0]),...(preds>2?["predator"]:[]),...items.slice(1).map(FX.pick),...spare].find(w=>!worlds.has(w))||FX.pick(items[0]);worlds.add(world);
  looks.set(Number(a.id),{all:items,items,world,leg});
 }
}
const look=id=>looks.get(Number(id))||{items:[],all:[],world:"predator",leg:"wraith"};
window.acHue=()=>258;
/* smallest turn that lays the long axis on one of the wanted angles */
function turn(ang,wants){if(ang==null)return 0;let best=999;for(const w of wants){const d=((w-ang+90)%180+180)%180-90;if(R.abs(d)<R.abs(best))best=d}return best}
/* size of the item itself once turned, and how far its middle sits from the picture's middle */
function reach(s,d){d=((d%360)+360)%360/15;const i=R.floor(d)%24,f=d-R.floor(d);return s[i]*(1-f)+s[(i+1)%24]*f}
function box(it,deg){if(!it.s)return[it.w,it.hh,0,0];const r=reach(it.s,-deg),l=reach(it.s,180-deg),b=reach(it.s,90-deg),t=reach(it.s,270-deg);return[r+l,b+t,(r-l)/2,(b-t)/2]}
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
 const id=Number(a.id),L=look(id),l=lines(a),e=marketEscape,lead=APEX.leads(id)[0],kinds=Object.values(APEX.seasons(a)).map(s=>s.kind),trim=kinds.includes("predator")?"predator":kinds.length?"master":"",code=(String(a.title).match(/#(\d{2,6})/)||[])[1];
 return `<article class="acard bn live-account-card ${trim}" data-account-id="${id}" tabindex="0" style="view-transition-name:b${id}" aria-label="View ${e(a.title)}, ${money(a.price)}">`+
 `<div class="bn-frame"><div class="bn-pic"><img class="bn-leg" src="${legSrc(L.leg,1)}" alt="" loading="lazy" decoding="async" onerror="this.remove()"><div class="bn-shade"></div><div class="band-art" aria-hidden="true"></div></div>${lead?`<span class="lead">${lead}</span>`:""}${acSeasonList(a,3)}</div>`+
 `<div class="bn-in"><h2>${e(l[0]||"Apex account")}${l[1]?`<small${/master/i.test(l[1])&&!/pred/i.test(l[1])?' class="ms"':""}>${e(l.slice(1).join(" "))}</small>`:""}</h2>${acTracks(a,3)}`+
 `<div class="acard-buy"><span class="acard-price">${money(a.price)}</span><button type="button" class="go live-buy" data-buy-id="${id}">Buy</button></div></div></article>`;
};
function hang(){
 FX.tidy();document.querySelectorAll(".acard").forEach(b=>{
  const pic=b.querySelector(".bn-pic"),host=b.querySelector(".band-art"),leg=b.querySelector(".bn-leg"),W=pic.clientWidth,H=pic.clientHeight,L=look(b.dataset.accountId),it=L.items[0];
  if(leg){const k=H*.97/630,[fx]=FACE[L.leg],cx=(fx*.65+560*.35)*k;leg.style.width=1120*k+"px";leg.style.height=630*k+"px";leg.style.left=W*.5-cx+"px";leg.style.top=H*.035+"px"}
  FX.drop(b.__view);host.replaceChildren();const spots=[];
  {const gun=it.ang!=null&&R.abs(it.ang)<=30&&it.w>it.hh*1.8,deg=turn(it.ang,gun?[-16]:[-50,50]),[bw,bh,ox,oy]=box(it,deg),k=R.min(W*(gun?.96:.78)/bw,H*.37/bh),im=new Image();
   im.src=it.src;im.alt="";im.loading="lazy";im.decoding="async";im.width=it.w*k;im.height=it.hh*k;const X=W*.5,Y=H*.6;im.style.cssText+=`left:${X}px;top:${Y}px;transform:translate(-50%,-50%) translate(${-ox*k}px,${-oy*k}px) rotate(${deg}deg)`;host.append(im);
   spots.push({src:it.src,ang:it.ang,deg,w:it.w*k,h:it.hh*k,x:X-ox*k,y:Y-oy*k})}
  b.__view=FX.view(pic,{world:L.world,tall:true,items:()=>spots});
  if(!b.__wired){b.__wired=1;const up=()=>{b.__view.want=.8;FX.kick()},down=()=>{b.__view.want=0;b.style.setProperty("--mx",0);b.style.setProperty("--my",0)};
   if(mq("(hover:hover)")){b.addEventListener("pointerenter",up);b.addEventListener("pointerleave",down);if(!still)b.addEventListener("pointermove",e=>{const r=pic.getBoundingClientRect();b.style.setProperty("--mx",((e.clientX-r.left)/r.width*2-1).toFixed(3));b.style.setProperty("--my",R.max(-1,R.min(1,(e.clientY-r.top)/r.height*2-1)).toFixed(3))})}
   b.addEventListener("focus",up);b.addEventListener("blur",down)}
 });
}
/* phones have no hover: the card in the middle of the screen powers up instead */
const centre=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target.__view;if(v){v.want=e.isIntersecting?.42:0;FX.kick()}}),{rootMargin:"-42% 0px -42% 0px"});
window.acAfterRender=function(){
 hang();if(window.acCount)window.acCount(document.querySelectorAll(".acard").length);
 if(!mq("(hover:hover)")&&!still){centre.disconnect();document.querySelectorAll(".acard").forEach(c=>centre.observe(c))}
};

/* ---------------------------------------------------------------- stage */
const stage=$("stage"),holder=$("stageItems"),maps=$("stageWorld"),energy=$("stageEnergy"),panel=$("stageLine"),rail=$("stageRail"),hint=$("stageHint");
let list=[],cur=-1,groups=new Map(),raf=0,last=0,seen=true,auto=0,tx=0,ty=0,mx=0,my=0,drag=null,out=0,charge=still?.45:0,press=0,near=false;
const slim=()=>mq("(max-width:760px),(max-aspect-ratio:1/1)");
/* each account is two cut-outs on its own map: the Legend, and the item in front */
function build(i){
 if(groups.has(i))return groups.get(i);const L=look(list[i].id),mk=(src,k)=>{const im=new Image();im.alt="";im.draggable=false;im.onerror=()=>{im.style.display="none"};im.src=src;im.className=k?"st-item":"st-leg";holder.insertBefore(im,energy);return im};
 const g={i,p:0,v:0,t:0,els:[{leg:L.leg,k:0,im:mk(legSrc(L.leg),0)},{it:L.items[0],k:1,im:mk(L.items[0].src,1)}]};
 groups.set(i,g);size(g);mapFor(L.world);if(G2)G2.preload(L.items[0].src);return g;
}
function size(g){
 const W=stage.clientWidth,H=stage.clientHeight,s=slim(),[a,b]=g.els;
 {const h=s?R.min(H*.6,W*1.45):H*1.0,k=h/630,[fx]=FACE[a.leg];a.w=1120*k;a.h=h;a.x=(s?W*.5:W*.63)-(fx*.6+560*.4-560)*k;a.y=(s?H*.085:H*.055)+h/2;a.deg=0;a.d=.55}
 {const gun=b.it.ang!=null&&R.abs(b.it.ang)<=30&&b.it.w>b.it.hh*1.8;b.deg=turn(b.it.ang,gun?[-15]:[-52,52]);const[bw,bh,ox,oy]=box(b.it,b.deg),room=s?[W*(gun?.86:.6),H*.25]:[W*(gun?.42:.31),H*.54],k=R.min(room[0]/bw,room[1]/bh);b.w=b.it.w*k;b.h=b.it.hh*k;b.x=(s?W*.64:W*(gun?.77:.82))-ox*k;b.y=(s?H*.43:H*.56)-oy*k;b.d=1.25}
 g.els.forEach(e=>{e.im.style.width=e.w+"px";e.im.style.height=e.h+"px"});
}
const G2=FX.ok?FX.engine(energy):null;if(G2){G2.warm("item");G2.warm("air");if(still)G2.onload=()=>paint(6e3)}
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
 groups.forEach((gr,i)=>{const C=FX.LOOK[look(list[i].id).world],e=gr.els[1],T=e.T;if(!T||T.gone)return;const a=T.rz*R.PI/180,ca=R.cos(a),sa=R.sin(a),b=T.ry*R.PI/180,cb=R.cos(b),sb=R.sin(b),c=T.rx*R.PI/180,cc=R.cos(c),sc=R.sin(c);
  G2.item(e.it.src,(sx,sy)=>{const lx=sx*e.w,ly=sy*e.h,x1=lx*ca-ly*sa,y1=lx*sa+ly*ca,y2=y1*cc,z2=y1*sc,x3=x1*cb+z2*sb,z3=-x1*sb+z2*cb,f=1400/(1400-z3),px=W/2+(T.x+x3-W/2)*f,py=H/2+(T.y+y2-H/2)*f,wc=1/f;return[(px/W*2-1)*wc,(1-py/H*2)*wc,wc]},{t,c:i===cur?charge:.2,k:C[0],l:C[1],ang:e.it.ang,id:i})});
}
function paint(now){
 const W=stage.clientWidth,H=stage.clientHeight;
 groups.forEach((g,i)=>{const gone=R.abs(g.p)>1.2&&g.t!==0,lift=i===cur?charge*charge:0;g.els.forEach(e=>{
  e.im.style.visibility=gone?"hidden":"visible";if(gone){e.T={gone};return}
  if(e.leg){const br=still?0:R.sin(now/1500+i);e.im.style.opacity=R.max(0,1-R.abs(g.p)*1.15);e.im.style.transform=`translate3d(${e.x-e.w/2+g.p*W*e.d+tx*14}px,${e.y-e.h/2+ty*7-out*H*.06}px,0) scale(${1+br*.0022},${1+br*.0055})`;return}
  const sway=still?0:R.sin(now/1700+i)*1.4,bob=still?0:R.cos(now/2100+i)*7,X=e.x+g.p*W*e.d+tx*34,Y=e.y+bob+ty*20-out*H*.2+R.abs(g.p)*H*.12-lift*16,rz=e.deg+g.p*70+sway-(still?0:lift*3);
  e.T={x:X,y:Y,rz,ry:tx*15,rx:-ty*10};e.im.style.transform=`translate3d(${X-e.w/2}px,${Y-e.h/2}px,0) rotateY(${tx*15}deg) rotateX(${-ty*10}deg) rotate(${rz}deg)`})});
 light(now);
}
function tick(now){
 raf=0;const dt=R.min(.034,(now-last)/1000||.016);last=now;
 {const want=press?1:near?.55:.16+.06*R.sin(now/1500);charge+=(want-charge)*R.min(1,dt*(press?1.6:2.2));if(press&&charge>.94)hint.classList.add("done")}
 groups.forEach((g,i)=>{if(drag&&!press&&i===cur)return;const n=R.max(1,R.round(dt/.012));for(let q=0;q<n;q++){const h=dt/n;g.v+=((g.t-g.p)*74-g.v*14.5)*h;g.p+=g.v*h}});
 tx+=(mx-tx)*R.min(1,dt*6);ty+=(my-ty)*R.min(1,dt*6);maps.style.transform=`translate3d(${(-tx*12).toFixed(2)}px,${(-ty*7).toFixed(2)}px,0) scale(1.035)`;paint(now);if(seen&&!document.hidden)raf=requestAnimationFrame(tick);
}
function wake(){if(!raf&&!still){last=performance.now();raf=requestAnimationFrame(tick)}}
/* the panel on the left is always filled in the same order */
function write(a,dir){
 const L=look(a.id),l=lines(a),e=marketEscape,code=(String(a.title).match(/#(\d{2,6})/)||[])[1],lead=APEX.leads(a.id)[0],s=slim();
 $("stageCode").innerHTML=(code?`#${code}`:"")+(lead?` <b>${lead}</b>`:"");
 $("stageTitle").innerHTML=l.slice(0,2).map((t,n)=>`<span${n?` class="rk${/master/i.test(t)&&!/pred/i.test(t)?" ms":""}"`:""}>${e(t)}</span>`).join("");
 $("stageSeas").innerHTML=acSeasonList(a,s?3:5);$("stageTracks").innerHTML=acTracks(a,s?3:4);
 const own=L.all.filter(x=>x.label);$("stageOwn").innerHTML=own.length>1&&!s?own.slice(0,6).map(x=>`<li title="${e(x.label)}"><img src="${x.src}" alt="${e(x.label)}"></li>`).join(""):"";
 $("stagePrice").textContent=money(a.price);$("stageWorks").innerHTML=acWorks(a);
 panel.style.removeProperty("--fs");for(let f=100;f>52&&panel.offsetTop<(s?stage.clientHeight*.4:86);f-=6)panel.style.setProperty("--fs",f/100);
 if(!still)[...panel.children].forEach((c,n)=>c.animate([{opacity:0,transform:`translateX(${dir*44}px)`},{opacity:1,transform:"none"}],{duration:520,delay:90+n*42,easing:"cubic-bezier(.16,1,.3,1)",fill:"backwards"}));
}
function go(i,dir=1,vel=0){
 if(!list.length)return;i=(i+list.length)%list.length;if(i===cur)return;
 const first=cur<0,prev=groups.get(cur),g=build(i),a=list[i];if(prev){prev.t=-dir*1.4;prev.v+=vel}
 g.p=first?.35*dir:dir*1.15;g.v=vel*.5;g.t=0;cur=i;if(!still)charge=R.min(charge,.1);press=0;showMap(look(a.id).world,dir);write(a,dir);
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
window.AC={ART,look,money,lines,turn,box,still,FACE,legSrc,legName,face,go:id=>go(list.findIndex(a=>a.id===id))};
window.acAfterLoad=function(accounts){
 list=[...accounts].sort((a,b)=>b.id-a.id).slice(0,12);hold();groups.forEach(g=>g.els.forEach(e=>e.im.remove()));groups.clear();cur=-1;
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
