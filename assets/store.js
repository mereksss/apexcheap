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
function assign(list){
 looks.clear();const used=new Set(),worlds=new Set(),spare=["predator","reactor","hex","smoke","dive","portal","toxic","volt","frost","magma","rift","gravity","dawn"];
 for(const a of [...list].sort((p,q)=>q.id-p.id)){
  let items=find(a);const k=items.findIndex(x=>!used.has(x.src));
  if(k>0)items=[items[k],...items.filter((_,i)=>i!==k)];
  if(!items.length){const r=ac8Rank(a);items=[RANK[r]||{src:(ac19ImageList(a)[0]||"./assets/logo-112.webp"),h:345,w:1120,hh:630,ang:null}]}
  used.add(items[0].src);
  /* the main item decides the world; two accounts only share one when all thirteen are taken */
  const preds=Object.values(APEX.seasons(a)).filter(x=>x.kind==="predator").length;
  const world=[FX.pick(items[0]),...(preds>2?["predator"]:[]),...items.slice(1).map(FX.pick),...spare].find(w=>!worlds.has(w))||FX.pick(items[0]);worlds.add(world);
  looks.set(Number(a.id),{all:items,items:items.slice(0,3),world,tpl:FX.LOOK[world][3],h:FX.LOOK[world][2]});
 }
}
const look=id=>looks.get(Number(id))||{items:[],all:[],world:"predator",tpl:"a",h:345};
window.acHue=id=>look(id).h;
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
window.acCardHtml=function(a){
 const id=Number(a.id),l=lines(a),e=marketEscape,lead=APEX.leads(id)[0],kinds=Object.values(APEX.seasons(a)).map(s=>s.kind),trim=kinds.includes("predator")?"predator":kinds.length?"master":"";
 return `<article class="acard live-account-card ${trim} tpl-${look(id).tpl}" data-account-id="${id}" tabindex="0" style="--h:${look(id).h};view-transition-name:b${id}" aria-label="View ${e(a.title)}, ${money(a.price)}">`+
 `<div class="acard-pic"><div class="band-art" aria-hidden="true"></div>${lead?`<span class="lead">${lead}</span>`:""}</div>`+
 `<div class="acard-in"><h2>${e(l[0]||"Apex account")}${l[1]?`<small>${e(l.slice(1).join(" "))}</small>`:""}</h2>${acSeasonList(a,3)}${acTracks(a,4)}${acWorks(a)}`+
 `<div class="acard-buy"><span class="acard-price">${money(a.price)}</span><button type="button" class="go live-buy" data-buy-id="${id}">Buy account</button></div></div></article>`;
};
function hang(){
 const cards=[...document.querySelectorAll(".acard")],n0=cards.length,three=mq("(min-width:1101px)");
 cards.forEach((c,i)=>c.classList.toggle("wide2",three&&n0>3&&(n0%3===1?i===0||i===3:n0%3===2&&i===0)));
 const g=document.querySelector(".live-account-grid");if(g)g.classList.toggle("odd",n0%2===1);
 FX.tidy();cards.forEach(b=>{
  const host=b.querySelector(".band-art"),W=host.clientWidth,H=host.clientHeight,L=look(b.dataset.accountId),items=(b.classList.contains("wide2")?L.all.length?L.all:L.items:L.items).slice(0,b.classList.contains("wide2")?4:2),n=items.length;
  FX.drop(b.__view);host.replaceChildren();const spots=[];
  items.forEach((it,i)=>{
   const gun=it.ang!=null&&R.abs(it.ang)<=30&&it.w>it.hh*1.8,deg=turn(it.ang,n===1?(gun?[-12]:[-42,42]):[-62,62]),[bw,bh,ox,oy]=box(it,deg);
   const share=n===1?1:i===0?.5+.14/n:(.5-.14/n)/(n-1),before=n===1?0:i===0?0:(.5+.14/n)+share*(i-1),k=R.min(W*(n===1?.8:share*1.12)/bw,H*(n===1?.86:i===0?.92:.7)/bh);
   const im=new Image();im.src=it.src;im.alt="";im.loading="lazy";im.decoding="async";im.width=it.w*k;im.height=it.hh*k;
   const px=n===1?0:((before+share/2)*.94+.03-.5)*W;
   im.style.transform=`translate(-50%,-50%) translate(${px-ox*k}px,${-oy*k}px) rotate(${deg}deg)`;host.appendChild(im);
   spots.push({src:it.src,ang:it.ang,deg,w:it.w*k,h:it.hh*k,x:W/2+px-ox*k,y:H/2-oy*k});
  });
  if(FX.ok){b.__view=FX.view(b.querySelector(".acard-pic"),{world:L.world,items:()=>spots,cx:spots[0]?(spots[0].x)/W:.5,cy:.48,max:b.classList.contains("wide2")?680:460});
   if(!b.__wired){b.__wired=1;const up=()=>{b.__view.want=.84;FX.kick()},down=()=>{b.__view.want=0};if(mq("(hover:hover)")){b.addEventListener("pointerenter",up);b.addEventListener("pointerleave",down)}b.addEventListener("focus",up);b.addEventListener("blur",down)}}
 });
}
/* phones have no hover: the card in the middle of the screen powers up instead */
const centre=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target.__view;if(v){v.want=e.isIntersecting?.68:0;FX.kick()}}),{rootMargin:"-42% 0px -42% 0px"});
window.acAfterRender=function(){
 hang();if(window.acCount)window.acCount(document.querySelectorAll(".acard").length);
 if(!mq("(hover:hover)")&&!still){centre.disconnect();document.querySelectorAll(".acard").forEach(c=>centre.observe(c))}
};

/* ---------------------------------------------------------------- stage */
const stage=$("stage"),holder=$("stageItems"),worldCv=$("stageWorld"),energy=$("stageEnergy"),title=$("stageTitle"),rail=$("stageRail");
let list=[],cur=-1,groups=new Map(),raf=0,last=0,seen=true,auto=0,tx=0,ty=0,mx=0,my=0,drag=null,out=0,hue=20;
function build(i){
 if(groups.has(i))return groups.get(i);
 const g={i,p:0,v:0,t:0,els:look(list[i].id).items.slice(0,stage.clientWidth<=700?1:3).map((it,k)=>{const im=new Image();im.src=it.src;im.alt="";im.draggable=false;holder.insertBefore(im,energy);return{im,it,k}})};
 groups.set(i,g);size(g);if(G1){const w=look(list[i].id).world;G1.warm(w);G2.warm("item");g.els.forEach(e=>G2.preload(e.it.src))}return g;
}
function size(g){
 const W=stage.clientWidth,H=stage.clientHeight,slim=W<=700,n=g.els.length;
 g.els.forEach(e=>{
  const gun=e.it.ang!=null&&R.abs(e.it.ang)<=30;
  e.deg=turn(e.it.ang,gun?[-17]:[-52,52]);const[bw,bh,ox,oy]=box(e.it,e.deg);
  const big=e.k===0,room=slim?[W*(gun?1.04:.86),H*.36]:[W*(gun?.6:.5),H*(gun?.62:.7)];
  const b_=!slim&&look(list[g.i].id).tpl==="b",s=R.min(room[0]/bw,room[1]/bh)*(big?b_?.84:1:b_?.42:.5);
  e.w=e.it.w*s;e.h=e.it.hh*s;e.im.style.width=e.w+"px";e.im.style.height=e.h+"px";
  const tpl=look(list[g.i].id).tpl,spot=slim?[[.54,.49],[.14,.62],[.9,.36]]:tpl==="b"?[[.52,.55],[.2,.53],[.83,.56]]:tpl==="c"?[[.23,.46],[.49,.55],[.76,.52]]:[[n>1?.72:.73,.46],[.5,.55],[.93,.24]];
  e.x=W*spot[e.k][0]-ox*s;e.y=H*spot[e.k][1]-oy*s;e.d=big?1:e.k===1?.72:1.35;e.im.style.zIndex=big?2:1;
 });
}
/* the worlds and the energy are drawn here; the energy follows the exact same turn and perspective as the picture */
const G1=FX.ok?FX.engine(worldCv):null,G2=G1?FX.engine(energy):null;let q=.7,mixv=1,from=null,charge=still?.55:0,press=0,near=false,full=false,lag=0,frame=0;
if(!G1||!G2)stage.classList.add("no-fx");else if(still)G1.onload=G2.onload=()=>paint(6e3);
const hint=$("stageHint");if(!G2||still)hint.hidden=true;if(!mq("(hover:hover)"))hint.textContent="Press and hold the item";
function light(now){
 if(!G2||cur<0||document.body.classList.contains("modal-open"))return;const W=stage.clientWidth,H=stage.clientHeight,t=now/1000,L=look(list[cur].id),g=groups.get(cur);
 if(!g)return;const big=G1.ready(L.world);
 if(!(q<.4&&frame++%2)){const w=R.round(W*q),h=R.round(H*q);if(worldCv.width!==w||worldCv.height!==h){worldCv.width=w;worldCv.height=h}
  const o={w,h,t:t+7};if(big||from){G1.clear(w,h);if(from&&(mixv<1||!big))G1.world(from.world,{...o,cx:from.cx,cy:from.cy,c:.25});if(big)G1.world(L.world,{...o,cx:g.cx,cy:g.cy,c:charge,m:mixv,s:g.dir||1})}}
 if(!big&&still)setTimeout(()=>paint(6e3),160);
 const k=R.min(1,q*1.4),w=R.round(W*k),h=R.round(H*k);if(energy.width!==w||energy.height!==h){energy.width=w;energy.height=h}G2.clear(w,h);
 groups.forEach((gr,i)=>{const C=FX.LOOK[look(list[i].id).world];gr.els.forEach(e=>{const T=e.T;if(!T||T.gone)return;const a=T.rz*R.PI/180,ca=R.cos(a),sa=R.sin(a),b=T.ry*R.PI/180,cb=R.cos(b),sb=R.sin(b),c=T.rx*R.PI/180,cc=R.cos(c),sc=R.sin(c);
  G2.item(e.it.src,(sx,sy)=>{const lx=sx*e.w,ly=sy*e.h,x1=lx*ca-ly*sa,y1=lx*sa+ly*ca,y2=y1*cc,z2=y1*sc,x3=x1*cb+z2*sb,z3=-x1*sb+z2*cb,f=1400/(1400-z3),px=W/2+(T.x+x3-W/2)*f,py=H/2+(T.y+y2-H/2)*f,wc=1/f;return[(px/W*2-1)*wc,(1-py/H*2)*wc,wc]},{t,c:i===cur?charge*(e.k?.8:1):.3,k:C[0],l:C[1],ang:e.it.ang,id:e.k*4.7+i})})});
}
function paint(now){
 const W=stage.clientWidth,H=stage.clientHeight;
 groups.forEach((g,i)=>{const gone=R.abs(g.p)>1.25&&g.t!==0,lift=i===cur?charge*charge:0;g.els.forEach(e=>{
  e.im.style.visibility=gone?"hidden":"visible";if(gone){e.T={gone};return}
  const sway=still?0:R.sin(now/1700+e.k*1.9+i)*1.3,bob=still?0:R.cos(now/2100+e.k*2.3)*6;
  const X=e.x+g.p*W*e.d+tx*26*e.d,Y=e.y+bob+ty*16*e.d-out*H*.32*e.d+R.abs(g.p)*H*.1-lift*18,rz=e.deg+g.p*34+sway+out*16-(still?0:lift*3);
  e.T={x:X,y:Y,rz,ry:tx*13,rx:-ty*9};e.im.style.transform=`translate3d(${X-e.w/2}px,${Y-e.h/2}px,0) rotateY(${tx*13}deg) rotateX(${-ty*9}deg) rotate(${rz}deg)`})});
 light(now);
}
/* the item breathes on its own, wakes up when the pointer is near, and fills with energy while it is held */
function power(dt,now){
 const want=press?1:near?.68:.36+.12*R.sin(now/1500);charge+=(want-charge)*R.min(1,dt*(press?1.6:2.2));
 if(press&&charge>.95&&!full){full=true;hint.classList.add("done")}if(charge<.7)full=false;
 if(mixv<1&&G1&&G1.ready(look(list[cur].id).world))mixv=R.min(1,mixv+dt/1.15);
}
function tick(now){
 raf=0;const gap=now-last,dt=R.min(.032,gap/1000||.016);lag+=((gap>27?1:0)-lag)*.04;if(lag>.6&&q>.26){q*=.78;lag=0}last=now;if(cur>=0)power(dt,now);
 groups.forEach((g,i)=>{if(drag&&!press&&i===cur)return;g.v+=((g.t-g.p)*92-g.v*13.5)*dt;g.p+=g.v*dt});
 tx+=(mx-tx)*R.min(1,dt*6);ty+=(my-ty)*R.min(1,dt*6);
 paint(now);if(seen&&!document.hidden)raf=requestAnimationFrame(tick);
}
function wake(){if(!raf&&!still){last=performance.now();raf=requestAnimationFrame(tick)}}
function write(a){
 const slim=stage.clientWidth<=700,tpl=slim?"a":look(a.id).tpl,broad=tpl==="b"?"62%":"125%",max=tpl==="b"?24:slim?11:17,rows=[];
 lines(a).slice(0,2).forEach((t,n)=>{let row="";for(const w of t.split(/\s+/)){if(row&&(row+" "+w).length>max){rows.push([row,n]);row=w}else row=row?row+" "+w:w}if(row)rows.push([row,n])});
 title.className="stage-title pre";title.style.fontSize="100px";
 title.replaceChildren(...rows.map(([t,n],i)=>{const o=document.createElement("span"),s=document.createElement("span");o.className="ln";s.textContent=t;s.style.transitionDelay=i*70+"ms";if(n)o.style.color="oklch(.86 .1 var(--h))";else o.style.color="var(--cream)";o.append(s);return o}));
 const spans=[...title.querySelectorAll(".ln>span")];spans.forEach(s=>{s.style.setProperty("--w",broad)});
 const wide=R.max(...spans.map(s=>s.offsetWidth));spans.forEach(s=>s.style.removeProperty("--w"));
 const W=title.clientWidth*(slim?1:tpl==="b"?(innerWidth<1000?.68:.8):tpl==="c"?.6:.8),H=stage.clientHeight*(slim?.23:tpl==="b"?.44:.5);
 title.style.fontSize=R.min(W/wide*100,H/rows.length/.92)+"px";
 void title.offsetWidth;title.classList.remove("pre");
}
function go(i,dir=1,vel=0){
 if(!list.length)return;i=(i+list.length)%list.length;if(i===cur)return;
 const first=cur<0,prev=groups.get(cur),g=build(i),a=list[i];
 if(prev){prev.t=-dir*1.5;prev.v+=vel}
 g.p=dir*1.2;g.v=vel*.5;g.t=0;cur=i;
 {const L=look(a.id),m=g.els[0],W=stage.clientWidth,H=stage.clientHeight;if(prev&&prev.cx!=null)from={world:look(list[prev.i].id).world,cx:prev.cx,cy:prev.cy};g.cx=m.x/W;g.cy=m.y/H;g.dir=dir;mixv=prev&&!still?0:1;if(!still)charge=R.min(charge,.12);press=0;stage.classList.remove("tpl-a","tpl-b","tpl-c");stage.classList.add("tpl-"+L.tpl)}
 {let h=look(a.id).h;hue+=((h-hue)%360+540)%360-180;stage.style.setProperty("--h",hue)}write(a);
 $("stagePrice").textContent=money(a.price);$("stageSeas").innerHTML=acSeasonList(a,stage.clientWidth<=700?3:5);{const f=acFacts(a);if(Object.keys(APEX.seasons(a)).length)f.splice(1,1);$("stageFacts").textContent=f.join(". ")+"."};
 [...rail.children].forEach((b,n)=>b.setAttribute("aria-current",String(n===i)));
 const b=rail.children[i];if(b&&rail.scrollWidth>rail.clientWidth)rail.scrollTo({left:b.offsetLeft-rail.clientWidth/2+b.offsetWidth/2,behavior:first?"auto":"smooth"});
 build((i+1)%list.length);groups.forEach((x,n)=>{if(n!==i&&x!==prev){x.p=x.t=3}});if(still){groups.forEach(x=>x.p=x.t);paint(6e3)}wake();
}
function hold(){auto&&clearInterval(auto);auto=0;rail.classList.remove("auto")}
function startAuto(){if(still||list.length<2)return;rail.classList.add("auto");auto=setInterval(()=>{if(seen&&!document.hidden&&!document.body.classList.contains("modal-open"))go(cur+1)},8000)}
function open(){if(list[cur])openAccountDetails(list[cur].id)}
holder.addEventListener("pointerdown",e=>{if(e.button)return;hold();drag={x:e.clientX,t:e.timeStamp,x0:e.clientX,v:0,at:e.timeStamp};press=1;holder.setPointerCapture(e.pointerId);wake()});
holder.addEventListener("pointermove",e=>{if(!drag)return;const g=groups.get(cur),W=stage.clientWidth,dt=R.max(1,e.timeStamp-drag.t);drag.v=.6*drag.v+.4*((e.clientX-drag.x)/W/dt*1000);drag.x=e.clientX;drag.t=e.timeStamp;if(R.abs(e.clientX-drag.x0)>14)press=0;g.p=press?0:(e.clientX-drag.x0)/W;g.v=0;if(still)paint(6e3)});
const drop=e=>{if(!drag)return;const d=drag,dx=d.x-d.x0,held=e.timeStamp-d.at>320;drag=null;press=0;const g=groups.get(cur);if(!g)return;
 if(e.type==="pointerup"&&R.abs(dx)<10){g.p=0;if(!held)open();return}
 if(R.abs(g.p)>.16||R.abs(d.v)>.55)go(cur+(dx<0?1:-1),dx<0?1:-1,d.v);else{g.v=d.v;if(still){g.p=0;paint(6e3)}}};
holder.addEventListener("pointerup",drop);holder.addEventListener("pointercancel",drop);
holder.addEventListener("contextmenu",e=>{if(e.pointerType!=="mouse")e.preventDefault()});
if(mq("(hover:hover)"))stage.addEventListener("pointermove",e=>{const m=groups.get(cur);near=!!m&&R.abs(e.clientX-m.els[0].x)<stage.clientWidth*.2&&R.abs(e.clientY-m.els[0].y)<stage.clientHeight*.34;mx=e.clientX/stage.clientWidth*2-1;my=e.clientY/stage.clientHeight*2-1});
$("stagePrev").addEventListener("click",()=>{hold();go(cur-1,-1)});$("stageNext").addEventListener("click",()=>{hold();go(cur+1,1)});
stage.addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();hold();const d=e.key==="ArrowRight"?1:-1;go(cur+d,d)}});
$("stageView").addEventListener("click",open);$("stageBuy").addEventListener("click",()=>{if(list[cur])acBuyFromCard(list[cur].id)});
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)wake()}).observe(stage);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)wake()});

/* called before the rows are drawn, then once after */
window.acBeforeLoad=l=>{APEX.load(l);assign(l)};
window.AC={ART,look,money,lines,turn,box,still,go:id=>go(list.findIndex(a=>a.id===id))};
window.acAfterLoad=function(accounts){
 list=[...accounts].sort((a,b)=>b.id-a.id).slice(0,12);hold();groups.forEach(g=>g.els.forEach(e=>{e.im.remove()}));groups.clear();cur=-1;
 rail.replaceChildren(...list.map((a,i)=>{const b=document.createElement("button"),im=new Image(),p=document.createElement("b");b.type="button";b.setAttribute("aria-label",a.title);im.src=look(a.id).items[0].src;im.alt="";p.textContent=money(a.price);b.append(document.createElement("i"),im,p);b.onclick=()=>{hold();go(i,i>cur?1:-1)};return b}));
 $("stockTitle").textContent=accounts.length?`${accounts.length} Apex Legends accounts`:"Apex Legends accounts";
 if(window.acReady)window.acReady(list);
 if(!list.length){title.className="stage-title wide";title.style.fontSize="clamp(44px,8vw,130px)";title.textContent="Next drop soon";$("stageLine").hidden=true;return}
 $("stageLine").hidden=false;
 (document.fonts&&document.fonts.load?document.fonts.load('900 100px Archivo').catch(()=>{}):Promise.resolve()).then(()=>{go(0);startAuto()});
};

/* ---------------------------------------------------------------- wall: the rows slide as you scroll */
const wall=$("wall"),rows=[...document.querySelectorAll(".wall-row")];
{const heir=ART.filter(x=>x.group),guns=ART.filter(x=>!x.group&&x.w>x.hh*1.5);
 rows.forEach((r,n)=>{const set=n===1?heir:guns.filter((_,i)=>i%2===(n?1:0)).slice(0,18);set.forEach(x=>{const im=new Image();im.src=x.src;im.alt="";im.loading="lazy";im.decoding="async";im.width=x.w;im.height=x.hh;r.append(im)})})}
let queued=0;
function scrolled(){queued=0;const H=innerHeight;out=still?0:R.min(1,R.max(0,scrollY/stage.clientHeight));
 const b=wall.getBoundingClientRect();if(b.top<H&&b.bottom>0){const k=still?.5:(H-b.top)/(H+b.height);rows.forEach((r,n)=>{const span=R.max(0,r.scrollWidth-innerWidth);r.style.transform=`translate3d(${-span*(n===1?.62-k*.36:.2+k*.36)}px,0,0)`})}}
addEventListener("scroll",()=>{if(!queued)queued=requestAnimationFrame(scrolled)},{passive:true});scrolled();
let rs=0,lw=innerWidth;addEventListener("resize",()=>{clearTimeout(rs);rs=setTimeout(()=>{groups.forEach(size);{const g=groups.get(cur);if(g){g.cx=g.els[0].x/stage.clientWidth;g.cy=g.els[0].y/stage.clientHeight}}if(innerWidth!==lw){lw=innerWidth;hang();if(list[cur])write(list[cur])}if(still)paint(6e3);scrolled()},140)});

/* menu */
const menu=$("acMenu"),nav=$("acMobileNav");
const set=o=>{menu.setAttribute("aria-expanded",String(o));menu.setAttribute("aria-label",o?"Close menu":"Open menu");nav.hidden=!o};
menu.addEventListener("click",()=>set(nav.hidden));nav.addEventListener("click",e=>{if(e.target.closest("a"))set(false)});
})();
