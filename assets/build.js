/* Custom build: what can be picked, how picks depend on each other, what it costs, and sending the request. */
(()=>{
"use strict";
const API="https://apexcheap-backend-production.up.railway.app",HOME=/(^|\.)apexcheap\.com$/.test(location.hostname)?"https://apexcheap.com/":"https://mereksss.github.io/apexcheap/",CAT=window.AC_CAT,PLACES=CAT.items,ALL=PLACES.filter((x,i)=>(x.i=i,!x.off&&!["pass","rare","badge"].includes(x.g))),BY=new Map(),NAMES=CAT.names,LIMIT=1800,KEY="ac_build_v2";
const $=id=>document.getElementById(id),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),usd=n=>"$"+Math.round(n).toLocaleString("en-US");
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,small=()=>innerWidth<=1020;
ALL.forEach(x=>BY.set(x.id,x));
const ROMAN=["I","II","III","IV","V"],FIN=["Cobalt","Electrum","Gladius","Molten","Rhodium","Nitride"],PART=["Base","Theme","Power source","Activation emote","Death box"],KATAR="artifact-katar",SHARDS="heirloom-shards-150";
const kid=(f,l)=>ALL.find(x=>x.fin===f&&x.lv===l).id,cap=s=>s.split("-").map(w=>w[0].toUpperCase()+w.slice(1)).join(" ");
const LEGENDS=[...new Set(ALL.map(x=>x.l).filter(Boolean))].sort();
const FAMS=new Map();ALL.forEach(x=>{if((x.g==="uni"||x.g==="gun")&&!x.base)FAMS.set(x.id,ALL.filter(y=>y.base===x.id&&y.g!=="box"))});
const TABS=[["heirloom","Heirlooms"],["coin","Coins and shards"],["uni","Universal"],["katar","Katar"],["prestige","Prestige"],["gun","Mythic guns"],["collab","Collab skins"],["react","Reactive"],["rank","Ranks"],["prime","Prime skins"]];
const SAY={get coin(){return`Apex Coins and Exotic Shards cost ${prices.baseWas?"less than half":"half"} of what the game store asks.`},heirloom:"A Legend's own melee weapon.",uni:"Melee weapons that every Legend can use. A recolor needs the original, so we add it for you.",katar:"Each finish unlocks from left to right, as in the game. Tap how far you want it. Nitride is free once the other five finishes have that part.",prestige:"Shown at the third and last level.",gun:"A recolor needs the original, so we add it for you.",collab:"Skins from the crossover events. They leave the store when the event ends.",rank:"One rank for each season.",react:"Skins that change as you get kills.",rare:"Event and store skins that players look for most.",pass:"A finished pass brings its reactive skins and its level 110 badge, so you don't pay for those twice.",badge:"Hard to get badges. With numbered badges you own the highest one you reached.",prime:"Skins from old Prime Gaming drops."};
/* which tab an item lives in */
const grp=x=>({arena:"rank",box:"uni"})[x.g]||x.g;
const src=a=>({a:"./assets/art/",b:"./assets/build/",g:"./assets/build/",s:"./studio-art/"})[a[0]]+a.slice(2)+"?v=750";
/* phones and normal screens get the lighter copy, sharp screens on a computer the full one */
const PHN=matchMedia("(max-width:760px),(hover:none) and (pointer:coarse)").matches,LITE=matchMedia("(max-width:1020px)").matches,SM=s=>s.replace(/assets\/(art|build)\//,"assets/$1-m/"),thumb=LITE||devicePixelRatio<1.5?SM:s=>s,big=LITE?SM:s=>s,LS=LITE?"-s":"";
const FACEOF={heirloom:SM("./assets/art/wraith-kunai.webp?v=750"),coin:SM("./assets/build/c-apex-coins.webp?v=750"),uni:SM("./assets/build/u-twin-razors.webp?v=750"),katar:SM("./assets/build/k-cobalt-base.webp?v=750"),prestige:SM("./assets/build/pc-wraith.webp?v=750"),gun:SM("./assets/build/m-void-disruption.webp?v=750"),collab:SM("./assets/build/s-sector-7-savior-newcastle.webp?v=750"),react:"./studio-art/the-golden-idol-havoc.webp",rank:"./studio-art/ranked-tier7-apex-predator.webp",rare:SM("./assets/build/x-airship-assassin-wraith.webp?v=750"),pass:SM("./assets/build/e-s30.webp?v=750"),badge:"./studio-art/badge-bonus-round-tier-1.webp",prime:"./studio-art/omega-point-pathfinder.webp"};
const pic=(x,lazy=1)=>x.a[0]==="g"?`<i class="ic" style="--m:url('${new URL(thumb(src(x.a)),location.href).href}')"></i>`:`<img src="${esc(thumb(src(x.a)))}" alt="" ${lazy?'loading="lazy"':""} decoding="async" draggable="false">`;
/* full name of an item when it stands alone */
function name(x){
 if(x.g==="rank")return`S${x.s} ${x.n}`;if(x.g==="arena")return`S${x.s} Arenas ${x.n}`;if(x.g==="pass")return`S${x.s} ${x.sp?"split "+x.sp:"full"} pass`;
 if(x.fin)return`${x.fin} ${x.n.toLowerCase()}`;if(x.g==="box")return`${x.n} death box`;return x.n}
function sub(x){
 if(x.g==="rank"||x.g==="arena"||x.g==="pass")return NAMES[x.s];if(x.id===SHARDS)return"150 shards, enough for any one mythic";if(x.id===KATAR)return"Any Legend";if(x.fin)return"Katar";
 if(x.g==="box")return`Death box, ${BY.get(x.of).n}`;if(x.base)return`Recolor of ${BY.get(x.base).n}`;if(x.g==="uni")return"Any Legend";if(x.l)return cap(x.l);if(x.g==="react")return`S${x.s} ${x.w}`;if(x.w)return x.w;return""}

/* ---------- what is picked ---------- */
let picked=new Set(),before=null,last=null,tab="heirloom",mine=null;
const katarLv=f=>{if(!picked.has(KATAR))return 0;if(f==="Nitride")return Math.min(...FIN.slice(0,5).map(katarLv));let l=f==="Cobalt"?1:0;while(l<5&&picked.has(kid(f,l+1)))l++;return l};
const has=x=>x.fin?katarLv(x.fin)>=x.lv:picked.has(x.id);
const offered=x=>!(prices.ready&&live(x)&&live(x).available===false);
/* things you buy an amount of. The build keeps the number of steps in picked.q; an id list holds it as "id*12".
   One step of Mythic Shards is 150. One step of coins costs as much as the smallest pack, and bigger packs of the game store give more for the same steps: [steps, amount, store price] */
const QT={[SHARDS]:{max:()=>50,amt:n=>150*n,word:"Mythic Shards",curve:1.4},
 "apex-coins":{max:x=>cap5(x),packs:[[10,11500,99.99],[6,6700,59.99],[4,4350,39.99],[2,2150,19.99],[1,1000,9.99]],word:"Apex Coins",curve:2.3},
 "exotic-shards":{max:x=>cap5(x),packs:[[8,110,79.99],[4,50,39.99],[1,10,9.99]],word:"Exotic Shards",curve:2.3}};
/* loose pieces that can be counted. One Mythic crystal is one pack of 150. Coins and Exotic Shards come in three sizes, each worth ten of the one before,
   and a smaller piece stands for a rest below the first size: [worth, size] */
const PILE={[SHARDS]:"shard","apex-coins":"coin","exotic-shards":"exo"},UNIT={[SHARDS]:150,"apex-coins":1000,"exotic-shards":10},SIZE=[1,1.5,2.15];
function pieces(id){const n=qn(id),u=UNIT[id],a=amt(id,n);if(id===SHARDS)return[{t:"shard",w:u,m:1,n}];const k=Math.floor(a/u),r=a-k*u,s=k<30?k:20+k%10,q=(k-s)/10,m=q<20?q:10+q%10,g=(q-m)/10,t=PILE[id];
 return[{t,w:u,m:SIZE[0],n:s},{t,w:u*10,m:SIZE[1],n:m},{t,w:u*100,m:SIZE[2],n:g},{t,w:0,m:r?.5+.35*r/u:.7,n:r?1:0}]}
const kinds=id=>pieces(id).map((p,i)=>({key:id+":"+i,of:id,tier:i,t:p.t,m:p.m,n:p.n}));
/* the largest pile a card has to hold, so that one coin keeps one size */
const FULL={[SHARDS]:125,"apex-coins":190,"exotic-shards":220};
/* what each size is worth and how many are in the pile */
/* what lies in the pile. Every size has its own fixed place, so nothing around it moves while the amount changes */
function worth(id){const P=pieces(id),u=UNIT[id],t=PILE[id],r=id==="apex-coins"?amt(id,qn(id))%u:-1,li=(n,w,z)=>`<li class="w-${t} ${z}${n?"":" nil"}"><i></i><b>${n}</b> &times; ${w}</li>`;
 return`<ul class="worth" aria-label="What is in the pile">${(id===SHARDS?[P[0]]:[P[2],P[1],P[0]]).map((p,i,A)=>li(p.n,num(p.w),A.length<2?"":i?i<2?"m":"":"b")).join("")}${r<0?"":li(r?1:0,r?num(r):"under "+num(u),"s")}</ul>`}
const cap5=id=>Math.min(1000,Math.floor(5000/(raw(BY.get(id)).v||5))),num=n=>Math.round(n).toLocaleString("en-US");
const split=(id,n)=>QT[id].packs.map(([u,a,p])=>{const k=Math.floor(n/u);n-=k*u;return[k,a,p]}),amt=(id,n)=>QT[id].packs?split(id,n).reduce((t,[k,a])=>t+k*a,0):QT[id].amt(n),store=(id,n)=>split(id,n).reduce((t,[k,,p])=>t+k*p,0);
const qn=id=>picked.has(id)?(picked.q&&picked.q[id])||1:0,packs=()=>qn(SHARDS),all=()=>[...picked].map(i=>QT[i]&&qn(i)>1?`${i}*${qn(i)}`:i);
const copyOf=p=>Object.assign(new Set(p),{q:{...p.q}});
function setQ(id,n){n=Math.max(0,Math.min(QT[id].max(id),Math.round(n)||0));if(n===qn(id))return draw();const more=n>qn(id);change(()=>{if(!n){picked.delete(id);if(last===id)last=null}else{picked.add(id);picked.q={...picked.q,[id]:n};last=id}});if(more&&CARDS&&CARDS.poke)CARDS.poke(id)}
/* the fewest steps that give at least this amount */
function stepsFor(id,a){const m=QT[id].max(id);if(a<=0)return 0;let lo=1,hi=m;while(lo<hi){const k=lo+hi>>1;amt(id,k)>=a?hi=k:lo=k+1}return lo}
/* puts any list of ids into a state that can exist in the game */
function settle(ids){
 const out=new Set(),lv={},q={};
 for(let id of ids){let many=1;{const m=String(id).match(/^(.+)\*(\d+)$/);if(m){id=m[1];many=+m[2]}}
  if(CAT.alias[id])id=CAT.alias[id];if(String(id).startsWith("set:")){lv[id.slice(4)]=5;continue}
  const x=BY.get(id);if(!x||!offered(x))continue;if(QT[id])q[id]=(q[id]||0)+many;
  if(x.fin){lv[x.fin]=Math.max(lv[x.fin]||0,x.lv);continue}
  if(x.g==="rank"||x.g==="arena"||x.fam)for(const o of[...out]){const y=BY.get(o);if(x.fam?y.fam===x.fam:y.g===x.g&&y.s===x.s)out.delete(o)}
  if(x.base&&!out.has(x.base))out.add(x.base);if(x.need&&offered(BY.get(x.need)))out.add(x.need);out.add(id);
 }
 if(lv.Nitride)for(const f of FIN.slice(0,5))lv[f]=Math.max(lv[f]||0,lv.Nitride);
 for(const f of FIN.slice(0,5))if(lv[f]){out.add(KATAR);for(let l=1;l<=lv[f];l++)out.add(kid(f,l))}
 out.q={};for(const i in q)if(out.has(i))out.q[i]=Math.max(1,Math.min(QT[i].max(i),q[i]));return out}
function change(fn,note){before=copyOf(picked);const had=picked.size;fn();if(had&&!picked.size)reroll();save();draw();if(note)toast(note);if(window.PULSE&&picked.size>before.size){const n=[...picked].filter(i=>!before.has(i));if(n.length<7)n.forEach(i=>{const x=BY.get(i);if(x)PULSE("item",name(x))})}}
function toggle(id,from){
 const x=BY.get(id);if(!x)return;if(!offered(x)&&!picked.has(id)){toast(`${name(x)} is not available right now.`,false);return}
 if(x.fin)return katar(x,from);
 if(picked.has(id)){const kids=ALL.filter(y=>(y.base===id||y.need===id)&&picked.has(y.id)&&!(y.fin==="Cobalt"&&y.lv===1));
  change(()=>{picked.delete(id);ALL.forEach(y=>{if(y.base===id||y.need===id)picked.delete(y.id)});if(last===id)last=null},kids.length?`Removed ${x.n} and ${kids.length===1?name(kids[0]):kids.length+" items that need it"}.`:small()?`Removed ${name(x)}.`:"");return}
 const addsBase=x.base&&!picked.has(x.base);
 let note="";if(x.g==="box"){const a=[x.base,x.need].filter(i=>i&&!picked.has(i)).map(i=>BY.get(i).n);if(a.length)note=`Added ${a.join(" and ")} too. The game asks for ${a.length>1?"them":"it"} before this death box.`}else if(addsBase)note=`Added ${BY.get(x.base).n} too, because ${x.n} is a recolor of it.`;
 if(x.fam){const o=[...picked].map(i=>BY.get(i)).find(y=>y.fam===x.fam);if(o)note=`Changed ${o.n} to ${x.n}.`}
 if(x.g==="pass"){const free=ALL.filter(y=>y.bp===x.s&&picked.has(y.id)).length;if(free)note=`${free===1?"One item":free+" items"} in your build came with this pass, so you no longer pay for ${free===1?"it":"them"}.`}
 change(()=>{picked=settle([...all(),id]);last=id},note);fly(x,from)}
function katar(x,from){const now=katarLv(x.fin);
 if(x.fin==="Nitride"){if(now>=x.lv){toast("Nitride comes from the other five finishes. Take one of those off to remove it.",false);return}
  change(()=>{const add=[];FIN.slice(0,5).forEach(f=>{for(let l=1;l<=x.lv;l++)add.push(kid(f,l))});picked=settle([...all(),...add]);last=x.id},`Added all five finishes up to ${x.n.toLowerCase()}. Nitride comes free with them.`);fly(x,from);return}
 if(now>=x.lv){if(x.fin==="Cobalt"&&x.lv===1){toggle(KATAR);return}change(()=>{for(let l=x.lv;l<=5;l++)picked.delete(kid(x.fin,l))});return}
 const first=!picked.has(KATAR);change(()=>{picked=settle([...all(),x.id]);last=x.id},first&&x.fin!=="Cobalt"?"Added the Cobalt Katar too. Every finish is built on it.":"");fly(x,from)}

/* ---------- prices ---------- */
const prices={ready:false,failed:false,base:25,map:new Map()};
function live(x){for(const id of[x.id,...(x.al||[])])if(prices.map.has(id))return prices.map.get(id);return null}
/* {v: dollars or null, k: "live" | "guide" | "ask" | "free", why} */
/* the cheapest a mythic can be: an heirloom 70, any other kind 60. A recolor needs its original, so it never goes out below that either */
const FLOOR={heirloom:70,uni:60,gun:60,katar:60,prestige:60};
function raw(x){const y=live(x);if(y&&y.off>0&&Number(y.price)>0)return{v:Number(y.price),k:"live",was:Number(y.was),off:y.off};let v=y&&Number(y.price)>0?Number(y.price):null,k="live";if(v===null){if(CAT.guide&&x.p>0){v=x.p;k="guide"}else return{v:null,k:"ask"}}if(!x.base)v=Math.max(FLOOR[x.g]||0,v);return{v,k}}
const passIn=s=>picked.has(`battlepass-s${s}`);
function cost(x){
 if(x.fin==="Nitride")return{v:0,k:"free",why:"Comes with the other five"};if(x.fin==="Cobalt"&&x.lv===1)return{v:0,k:"free",why:"Comes with the Katar"};
 if(x.bp&&passIn(x.bp)&&(picked.has(x.id)||1))return{v:0,k:"free",why:`Comes with the S${x.bp} pass`};
 return raw(x)}
/* a finish is never dearer than its full set */
function finish(f,l){let v=0,ask=0,guide=0,w=0;for(let i=f==="Cobalt"?2:1;i<=l;i++){const c=raw(BY.get(kid(f,i)));if(c.v===null)ask++;else{v+=c.v;w+=c.was||c.v;if(c.k==="guide")guide++}}
 const s=prices.map.get("katar-"+f.toLowerCase()),set=s&&Number(s.price)>0?Number(s.price):CAT.guide?CAT.sets[f]:0;if(set&&(ask||v>set)&&f!=="Cobalt"&&l>0){v=Math.min(v&&!ask?v:set,set);ask=0}if(s&&s.was>0&&w>s.was&&f!=="Cobalt")w=Number(s.was);return{v,ask,guide,was:w>v?w:0}}
/* the build as priced lines */
function lines(){const out=[];
 for(const x of ALL){if(x.fin||!picked.has(x.id))continue;const c=cost(x),Q=QT[x.id],q=Q?qn(x.id):1;out.push({x,g:grp(x),n:Q?`${num(amt(x.id,q))} ${x.n}`:name(x),s:x.id===SHARDS?`${c.v?usd(c.v)+" for each 150":"150 shards make one mythic"}`:Q?`$${store(x.id,q).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})} in the game store`:sub(x),...c,v:c.v===null?null:c.v*q,was:c.was?c.was*q:0,q:x.id===SHARDS?q:1});
  if(x.id===KATAR)for(const f of FIN){const l=katarLv(f);if(l<(f==="Cobalt"?2:1))continue;const p=f==="Nitride"?{v:0,ask:0,guide:0}:finish(f,l),y=BY.get(kid(f,l));out.push({x:y,g:"katar",n:l===5?`${f} full set`:`${f}, up to ${PART[l-1].toLowerCase()}`,s:"Katar finish",was:p.was||0,v:p.ask?null:p.v,k:f==="Nitride"?"free":p.ask?"ask":p.guide?"guide":"live",why:"Comes with the other five",fin:f})}}
 return out}
function sum(L=lines()){let t=prices.base,w=prices.baseWas||t,ask=0,soft=!prices.ready;for(const l of L){if(l.v===null)ask++;else{t+=l.v;w+=l.was>l.v&&l.k!=="free"?l.was:l.v}if(l.k==="guide")soft=true}return{t,ask,save:w-t,soft:soft||ask>0,n:L.length}}
const tagT=c=>c.k==="free"?"Included":c.v===null?"On request":usd(c.v),was=c=>c.was>c.v&&c.v!==null&&c.k!=="free"?`<s><span class="sr-only">before </span>${usd(c.was)}</s>`:"",tag=c=>was(c)+tagT(c);
async function getPrices(n=0){
 try{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);let r;try{r=await fetch(API+"/api/builder/pricing",{cache:"no-store",signal:c.signal})}finally{clearTimeout(t)}
  if(!r.ok)throw 0;const d=await r.json();if(!Array.isArray(d.items)||!(Number(d.base_price)>=0))throw 0;
  prices.map=new Map(d.items.filter(i=>i&&i.id&&Number(i.price)>=0).map(i=>[i.id,i]));prices.base=Number(d.base_price);prices.baseWas=Number(d.base_was)||0;prices.ready=true;prices.failed=false;
  const had=picked.size;picked=settle([...all()]);if(picked.size<had){save();toast("Some items in your build are no longer available, so we took them out.",false)}draw(true)
 }catch(e){prices.failed=true;if(n<4)setTimeout(()=>getPrices(n+1),[1500,4000,9000,20000][n]);draw()}}

/* ---------- saving and sharing ---------- */
const nums=()=>[...picked].map(i=>BY.get(i)).filter(x=>x&&!(x.base&&x.fin==="Nitride")).map(x=>x.i).sort((a,b)=>a-b);
function code(set=nums()){if(!set.length)return"";if(set.length<42)return"a"+set.map(i=>i.toString(36).padStart(2,"0")).join("");
 const b=new Uint8Array(Math.ceil((set[set.length-1]+1)/8));set.forEach(i=>b[i>>3]|=1<<(i&7));return"b"+btoa(String.fromCharCode(...b)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function decode(c){const m=c.match(/^(.*)~([\d.]+)$/);if(m){const n=m[2].split("."),K=Object.keys(QT);return decode(m[1]).map(i=>K.includes(i)&&+n[K.indexOf(i)]>1?`${i}*${+n[K.indexOf(i)]}`:i)}try{if(c[0]==="a")return(c.slice(1).match(/../g)||[]).map(p=>PLACES[parseInt(p,36)]).filter(x=>x&&!x.off).map(x=>x.id);
 if(c[0]==="b"){const s=atob(c.slice(1).replace(/-/g,"+").replace(/_/g,"/")),o=[];for(let i=0;i<s.length*8&&i<PLACES.length;i++)if(s.charCodeAt(i>>3)>>(i&7)&1&&!PLACES[i].off)o.push(PLACES[i].id);return o}}catch(e){}return[]}
const link=()=>HOME+"custom-build.html"+(picked.size?"?b="+code()+(Object.keys(QT).some(i=>qn(i)>1)?"~"+Object.keys(QT).map(qn).join("."):""):"");
function save(){if(mine)return;try{localStorage.setItem(KEY,JSON.stringify(all()))}catch(e){}}
function restore(){const q=new URLSearchParams(location.search);let ids=null;
 try{ids=JSON.parse(localStorage.getItem(KEY)||"null");if(!ids){const o=JSON.parse(localStorage.getItem("ac_studio_v85_draft")||"null");ids=o&&o.items}}catch(e){}
 ids=Array.isArray(ids)?ids:[];const shared=q.get("b")?decode(q.get("b")):[];
 if(shared.length){picked=settle(shared);const own=settle(ids);if(own.size&&[...own].sort().join()!==[...picked].sort().join())mine=own;else save()}
 else{picked=settle(ids);const add=(q.get("add")||"").split(",").filter(Boolean);if(add.length){picked=settle([...all(),...add]);save()}}
 if(q.get("b")||q.get("add"))history.replaceState(null,"",location.pathname);
 const L=[...picked];last=L.reverse().find(i=>["heirloom","prestige","uni"].includes(BY.get(i).g))||L[0]||null;
 if(mine){$("shared").hidden=false;$("shared").innerHTML=`<span>This is a build someone shared.</span><button type="button" data-keep="1">Use this one</button><button type="button" data-back="1">Back to mine</button>`}}

/* ---------- the shelf ---------- */
const leg=x=>x.g==="prestige"?" pres":x.a.startsWith("b:s-")?" full":(x.g==="prime"||x.g==="rare")&&x.l?" leg":["rank","arena","badge","pass"].includes(x.g)?" coin":"";
/* the box has the light of the item's rarity in the game shop: red for mythic, amber for legendary */
const RAR={heirloom:" r-m",uni:" r-m",katar:" r-m",prestige:" r-m",gun:" r-m",collab:" r-i",box:" r-m",react:" r-l",rare:" r-l",prime:" r-l"};
const SOLID=!!(window.AC_3D&&window.AC_D3&&window.AC_TURN);
function card(x){const on=has(x),off=!offered(x),c=cost(x);return`<button type="button" class="it${RAR[x.g]||""}${on?" on":""}${off?" off":""}" data-id="${x.id}" aria-pressed="${on}"><span class="it-art${leg(x)}${x.g==="heirloom"&&x.l?" own":""}">${x.g==="heirloom"&&x.l?`<img class="who" src="./assets/${PHN?"who":"roster"}/${x.l}.webp" alt="" loading="lazy" decoding="async">`:""}${x.g==="prestige"?pic({a:x.a.replace("b:p-","b:pc-")}):x.fin&&x.lv>3?slotPic(x.fin,x.lv-1):pic(x)}${off||c.k==="free"?"":AC_SALE.cut(c.off)}</span><span class="it-body"><b>${esc(["rank","arena","pass"].includes(x.g)?name(x):x.fin?`${x.fin} Katar ${x.n.toLowerCase()}`:x.n)}</b><span>${esc(sub(x))}</span><i>${off?"Not available":tag(c)}</i></span></button>`}
const step=id=>{const n=qn(id),Q=QT[id],p=!Q.packs;return`<div class="step${p?"":" long"}" role="group" aria-label="${Q.word}"><button type="button" data-pack="-1" data-for="${id}" aria-label="Less"${n?"":" disabled"}>&minus;</button><input type="text" inputmode="numeric" maxlength="${p?2:9}" value="${p?n:num(amt(id,n))}" data-packs="${id}" aria-label="${p?"How many times 150 shards":"How many "+Q.word}"><button type="button" data-pack="1" data-for="${id}" aria-label="More"${n<Q.max(id)?"":" disabled"}>+</button></div>`};
const shardCard=()=>{const x=BY.get(SHARDS),c=raw(x),n=packs();return`<div class="fam-box packs${n?" on":""}">${card(x).replace('</span><span class="it-body">',`<canvas data-bin="${SHARDS}" aria-hidden="true"></canvas></span><span class="it-body">`)}<div class="packs-n">${step(SHARDS)}<p><b>${n?`${num(150*n)} shards`:"How many?"}</b>${n>1&&c.v?usd(c.v*n):n?"for 1 mythic":"150 each"}</p></div></div>`};
/* an amount on a slider. Small amounts get more room on it than big ones */
const RANGE=1000,toBar=(id,n)=>Math.round(RANGE*Math.pow(n/QT[id].max(id),1/QT[id].curve)),fromBar=(id,v)=>{const m=QT[id].max(id),n=Math.round(m*Math.pow(v/RANGE,QT[id].curve));return v>0?Math.max(1,n):0};
function cash(id){const x=BY.get(id),Q=QT[id],n=qn(id),c=raw(x),v=c.v||0,off=!offered(x),m=Q.max(id);
 return`<section class="cash${n?" on":""}${off?" offd":""}" data-cash-id="${id}"><div class="cash-art">${pic(x)}<canvas data-bin="${id}" aria-hidden="true"></canvas></div><div class="cash-in"><h3>${Q.word}<span class="cash-n${n?"":" nil"}"><span${n?` data-roll="${id}"`:""}>${num(amt(id,n))}</span></span></h3><p class="cash-p"><b>${off?"Not available":usd(v*Math.max(1,n))}</b>${off?"":n?(Q.packs?`<span><s>${usd(store(id,n))}</s> in the game store</span>`:`<span>${n} ${n>1?"mythics":"mythic"} of your choice</span>`):Q.packs?`<span>for ${num(amt(id,1))}, ${c.off?Math.floor(100-v/store(id,1)*100)+"% under":"half"} the store price</span>`:"<span>for 150, enough for one mythic</span>"}</p>
 <input type="range" min="0" max="${RANGE}" step="1" value="${toBar(id,n)}" style="--f:${(toBar(id,n)/RANGE*100).toFixed(1)}%" data-cash="${id}" aria-label="${Q.word}" aria-valuetext="${num(amt(id,n))}"${off?" disabled":""}>
 <div class="cash-row">${step(id)}${Q.packs?`<div class="adds">${[...Q.packs].reverse().map(([u,a])=>`<button type="button" class="chip" data-add="${u}" data-for="${id}"${n+u>m?" disabled":""}>+${num(a)}</button>`).join("")}</div>`:`<p class="fine">1 is 150 shards. Up to ${num(amt(id,m))}.</p>`}</div>${off?"":worth(id)}${Q.packs?`<p class="fine">Up to ${num(amt(id,m))} for ${usd(m*v)}.</p>`:""}</div></section>`}
const any=x=>x.id===SHARDS?shardCard():QT[x.id]?cash(x.id):card(x);
const chip=(x,t,img)=>`<button type="button" class="chip${has(x)?" on":""}" data-id="${x.id}" aria-pressed="${has(x)}">${img||""}${esc(t)}</button>`;
function family(x){const v=FAMS.get(x.id)||[],B=ALL.filter(y=>y.of===x.id),T=y=>`<button type="button" class="crate${has(y)?" on":""}" data-id="${y.id}" aria-pressed="${has(y)}">${pic(y)}<span>${esc(y.n)}</span><i>${tag(cost(y))}</i></button>`;
 return`<div class="fam-box">${card(x)}${v.length?`<div class="dyes crates recol"><p>Recolors</p>${v.map(T).join("")}</div>`:""}${B.length?`<div class="dyes crates"><p>Death box${B.length>1?"es":""}</p>${B.map(T).join("")}</div>`:""}</div>`}
/* how long a build takes: 10 minutes for the account itself, and every item adds its own time, ranks the most. It never goes over 8 hours.
   Each build is a little quicker or slower than another; that part stays the same while it is being put together, and the time goes into the order, so the shop sees what the buyer was told */
const ROLL="ac_build_when";let luck=null;try{luck=JSON.parse(localStorage.getItem(ROLL)||"null");if(!(Array.isArray(luck)&&luck.length===2&&luck.every(x=>x>=0&&x<1)))luck=null}catch(e){}
function reroll(){luck=[Math.random(),Math.random()];try{localStorage.setItem(ROLL,JSON.stringify(luck))}catch(e){}}if(!luck)reroll();
const TAKES={heirloom:9,uni:9,katar:5,prestige:11,gun:12,collab:6,react:7,prime:6,box:2,arena:25},RUNG={predator:45,master:35,diamond:22};
function takes(){let m=0;for(const id of picked){const x=BY.get(id);if(!x)continue;m+=QT[id]?6+34*Math.pow(qn(id)/QT[id].max(id),.6):x.g==="rank"?RUNG[x.t]||25:TAKES[x.g]||5}return 10+470*(1-Math.exp(-m*(.88+.24*luck[0])/430))}
const near5=m=>m<60?Math.round(m/5)*5:m<180?Math.round(m/10)*10:Math.round(m/30)*30;
function span(){const t=takes(),a=Math.max(10,near5(t)),b=Math.min(480,Math.max(near5(t*(1.3+.2*luck[1])),near5(a+10)));return[Math.min(a,450)/60,b/60]}
const say=m=>m<60?m+" min":Math.floor(m/60)+" h"+(m%60?` ${m%60} min`:""),hours=w=>{const[a,b]=w.map(x=>Math.round(x*60));return b<60?`${a} to ${b} minutes`:a%60||b%60||a<60?`${say(a)} to ${say(b)}`:`${a/60} to ${b/60} hours`},clock=h=>{const d=new Date(Date.now()+h*36e5),r=h<1?5:h<3?10:30;d.setMinutes(Math.round(d.getMinutes()/r)*r,0,0);return[d.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"}).replace(":00","").replace(" ","\u00a0"),d.getDate()===new Date().getDate()?"today":"tomorrow"]};
const when=(w=span())=>{const[a,x]=clock(w[0]),[b,y]=clock(w[1]);return x===y?`Pay now, expect it ${a} to ${b} ${y}, your\u00a0time.`:`Pay now, expect it ${a} ${x} to ${b} ${y}, your\u00a0time.`};
const eta=(t,w=span())=>`<p class="eta"><span>Expected delivery</span><b>${hours(w)}</b><small>${t[0].toUpperCase()+t.slice(1)}. <i data-when="${w}">${when(w)}</i></small></p>`;
function tell(){const w=span(),b=document.querySelector(".till .eta b"),i=document.querySelector(".till .eta [data-when]");if(!b||!i)return;const t=picked.size?hours(w):"From 10 minutes";if(b.textContent!==t){b.textContent=t;if(!calm&&picked.size&&b.animate)b.animate([{opacity:.2,transform:"translateY(5px)"},{opacity:1,transform:"none"}],{duration:360,easing:"cubic-bezier(.16,1,.3,1)"})}i.dataset.when=w;i.textContent=picked.size?when(w):"Every item you add takes a little more time."}
setInterval(()=>{document.querySelectorAll("[data-when]").forEach(x=>{if(x.dataset.when)x.textContent=when(x.dataset.when.split(",").map(Number))});tell()},6e4);
const h=(t,s)=>`<h2>${t}</h2>${s?`<p class="say">${s}</p>`:""}`;
const seasonOpt=(a,b,v)=>{let o="";for(let s=a;s<=b;s++)o+=`<option value="${s}"${s===v?" selected":""}>S${s}</option>`;return o};
let want={rank:["master",4,13],pass:["",13,21]};
function range(kind,lo,hi){const w=want[kind];return`<div class="range" data-range="${kind}">${kind==="rank"?`<select aria-label="Rank" data-r="0"><option value="predator"${w[0]==="predator"?" selected":""}>Predator</option><option value="master"${w[0]==="master"?" selected":""}>Master</option><option value="diamond"${w[0]==="diamond"?" selected":""}>Diamond</option></select>`:""}<label>from <select data-r="1">${seasonOpt(lo,hi,w[1])}</select></label><label>to <select data-r="2">${seasonOpt(lo,hi,w[2])}</select></label><button class="go quiet" type="button" data-fill="${kind}">Add these seasons</button></div>`}
function ranks(g,lo,hi){let o='<div class="seasons">';for(let s=hi;s>=lo;s--){const T=ALL.filter(x=>x.g===g&&x.s===s),on=T.find(has);
  o+=`<div class="sea${on?" on":""}"><p><b>S${s}</b>${on?`${on.n}, ${tagT(cost(on)).toLowerCase()}`:NAMES[s]}</p>${["predator","master","diamond"].map(t=>{const x=T.find(y=>y.t===t);return x?`<button type="button" class="${has(x)?"on":""}" data-id="${x.id}" aria-pressed="${has(x)}" aria-label="Season ${s} ${x.n}" title="${x.n}">${pic(x)}</button>`:"<span></span>"}).join("")}</div>`}return o+"</div>"}
function badges(){const B=ALL.filter(x=>x.g==="badge"),fam=[...new Set(B.map(x=>x.fam).filter(Boolean))];
 return h("Badges",SAY.badge)+`<div class="grid fam">${fam.map(f=>{const T=B.filter(x=>x.fam===f),on=T.find(has)||T[T.length-1];return`<div class="fam-box">${card(on)}<div class="dyes"><p>Which one</p>${T.map(x=>chip(x,x.t)).join("")}</div></div>`}).join("")}</div><div class="grid">${B.filter(x=>!x.fam&&!x.bp).map(card).join("")}</div>`}
/* each finish is one box: the weapon as far as you unlocked it, and the five slots of the game under it */
const kf=(f,n)=>`./assets/build/k-${f.toLowerCase()}-${n}.webp?v=750`,SLOT=["Base","Theme","Power","Emote","Box"],KS=["base","theme","power","emote"];
const slotPic=(f,i)=>i===4?`<img src="${kf(f,"box")}" alt="" loading="lazy" decoding="async" draggable="false">`:`<i class="ic" style="--m:url('${new URL(`./assets/build/i-${f.toLowerCase()}-${KS[i]}.svg?v=750`,location.href).href}')"></i>`;
function katars(){const K=BY.get(KATAR);
 return h("Katar",SAY.katar)+`<div class="kats">${FIN.map(f=>{const l=katarLv(f),free=f==="Nitride",full=free?null:finish(f,5),p=free?null:finish(f,l),base=f==="Cobalt"?raw(K):null,add=(a,b)=>a.v===null||b.ask?null:a.v+(b.v||0),val=base?add(base,p):p&&!p.ask?p.v:null,all=base?add(base,full):full&&!full.ask?full.v:null,W=l?p:full,wv=l?val:all,ww=W?(W.was||W.v)+(base?base.was||base.v||0:0):0,sw=ww>wv&&wv!==null?`<s>${usd(ww)}</s>`:"";
  const price=free?(l?"Included":"Free"):l?val===null?"On request":usd(val):all===null?"On request":usd(all),what=l===5?"Full set":l===1?"Base only":l?`Up to ${PART[l-1].toLowerCase()}`:free?"With the other five finishes":"for the full set";
  const act=free?"":l===5?`<button type="button" class="k-all" data-katar="${f}" data-to="0">Take off</button>`:`<button type="button" class="k-all" data-katar="${f}" data-to="5">${l&&all!==null?`Full set, ${usd(all)}`:l?"Full set":"Add full set"}</button>`;
  return`<section class="kat l${l}" data-fin="${f.toLowerCase()}"><div class="kat-art" aria-hidden="true">${["base","theme","power"].map((n,i)=>`<img class="kw w${i+1}" src="${kf(f,n)}" alt="" loading="lazy" decoding="async" draggable="false">`).join("")}<img class="k-crate" src="${kf(f,"box")}" alt="" loading="lazy" decoding="async" draggable="false"><h3>${f}</h3></div>
  <div class="k-slots" role="group" aria-label="${f} Katar">${PART.map((q,i)=>{const x=BY.get(kid(f,i+1));return`<button type="button" class="k-s s${i+1}${l>i?" on":""}" data-id="${x.id}" aria-pressed="${l>i}" aria-label="${f} ${q}" title="${q}"><span>${slotPic(f,i)}</span>${SLOT[i]}</button>`}).join("")}</div>
  <div class="k-foot"><p><b>${sw}${price}</b>${what}</p>${act}</div></section>`}).join("")}</div>`}
/* a long shelf can be narrowed to one Legend, or to one gun */
let by="";const on1=x=>!by||x.l===by||x.w===by;
function strip(g,key){const L=[...new Set(ALL.filter(x=>x.g===g&&x[key]).map(x=>x[key]))];if(key==="l")L.sort((a,b)=>LEGENDS.indexOf(a)-LEGENDS.indexOf(b));else L.sort();if(by&&!L.includes(by))by="";
 return`<div class="only ${key==="l"?"faces":"guns"}" role="group" aria-label="${key==="l"?"Show one Legend":"Show one gun"}"><button type="button" data-by="" aria-pressed="${!by}"><span>All</span></button>${L.map(v=>`<button type="button" data-by="${esc(v)}" aria-pressed="${by===v}">${key==="l"?`<img src="./assets/roster/${v}.webp" alt="" loading="lazy" decoding="async">`:""}<span>${esc(key==="l"?cap(v):v)}</span></button>`).join("")}</div>`}
const VIEW={
 coin:()=>h("Coins and shards",SAY.coin)+Object.keys(QT).map(cash).join(""),
 heirloom:()=>h("Heirlooms",SAY.heirloom)+`<div class="grid wide">${ALL.filter(x=>x.g==="heirloom").sort((a,b)=>(b.id===SHARDS)-(a.id===SHARDS)).map(any).join("")}</div>`,
 uni:()=>h("Universal melee",SAY.uni)+`<div class="grid fam">${ALL.filter(x=>x.g==="uni"&&!x.base).map(family).join("")}</div>`,
 katar:katars,prestige:()=>h("Prestige skins",SAY.prestige)+strip("prestige","l")+`<div class="grid wide">${ALL.filter(x=>x.g==="prestige"&&on1(x)).map(card).join("")}</div>`,
 gun:()=>h("Mythic guns",SAY.gun)+`<div class="grid fam">${ALL.filter(x=>x.g==="gun"&&!x.base).map(family).join("")}</div>`,
 rank:()=>h("Ranked seasons",SAY.rank)+range("rank",2,31)+ranks("rank",2,31)+`<p class="say">Season 31 is still running. Its rank rewards arrive when it ends.</p>`+h("Ranked Arenas","Arenas had its own ranks from season 10 to 15.")+ranks("arena",10,15),
 collab:()=>h("Collab skins",SAY.collab)+strip("collab","l")+["Godzilla","Street Fighter 6","Cyberpunk","Gundam","Final Fantasy VII","Post Malone"].map(c=>[c,ALL.filter(x=>x.c===c&&on1(x))]).filter(c=>c[1].length).map(([c,X])=>`<h2 class="sub">${esc(c)}</h2><div class="grid wide">${X.map(card).join("")}</div>`).join(""),
 react:()=>h("Reactive skins",SAY.react)+strip("react","w")+`<div class="grid">${ALL.filter(x=>x.g==="react"&&on1(x)).sort((a,b)=>b.s-a.s).map(card).join("")}</div>`,
 rare:()=>h("Rare skins",SAY.rare)+strip("rare","l")+`<div class="grid">${ALL.filter(x=>x.g==="rare"&&x.l&&on1(x)).sort((a,b)=>b.p-a.p||a.n.localeCompare(b.n)).map(card).join("")}</div>`+(by?"":h("On guns")+`<div class="grid">${ALL.filter(x=>x.g==="rare"&&!x.l).sort((a,b)=>b.p-a.p||a.n.localeCompare(b.n)).map(card).join("")}</div>`),
 badge:badges,
 prime:()=>h("Prime Gaming skins",SAY.prime)+strip("prime","l")+`<div class="grid">${ALL.filter(x=>x.g==="prime"&&on1(x)).map(card).join("")}</div>`};
const norm=s=>String(s).toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]+/g," ").trim();
ALL.forEach(x=>x.q=norm([x.n,name(x),x.l||"",x.w||"",x.s?`s${x.s} season ${x.s} ${NAMES[x.s]}`:"",x.fin?`katar ${x.fin} artifact`:"",x.base?BY.get(x.base).n:"",x.c||"",{heirloom:"heirloom mythic",uni:"universal heirloom mythic melee",katar:"universal heirloom mythic",prestige:"prestige mythic skin",gun:"mythic weapon gun",collab:"iconic skin collab crossover event store",box:"death box deathbox",rank:"ranked badge "+(x.t==="predator"?"pred":""),arena:"arenas ranked badge",react:"reactive skin",pass:"battle pass",badge:"badge",feat:"badge 20 bomb 4k 20 kills 4000 damage",rare:"rare legendary skin event store",prime:"prime gaming twitch skin"}[x.g],({"raptor-claw":"karambit","universal-raptor":"karambit",[SHARDS]:"heirloom shards 150","apex-coins":"ac currency money coins","exotic-shards":"currency exotic katar"})[x.id]||""].join(" ")));
function results(q,l){const w=norm(q).split(" ").filter(Boolean),R=ALL.filter(x=>(!l||x.l===l)&&w.every(t=>/^s?\d+$/.test(t)?(" "+x.q+" ").includes(" "+t+" "):x.q.includes(t)));
 if(!R.length)return`<p class="none">Nothing here is called "${esc(q||cap(l))}". Send it as a note with your request and we will look for it.</p>`;
 let o="";for(const[g,t]of TABS){const X=R.filter(x=>grp(x)===g).slice(0,80);if(X.length)o+=h(t)+`<div class="grid">${X.map(any).join("")}</div>`}return o}
/* changes only what is different, so pictures stay put and colours can fade */
function morph(a,b){if(a.nodeName==="CANVAS")return;for(const n of b.getAttributeNames())if(a.getAttribute(n)!==b.getAttribute(n))a.setAttribute(n,b.getAttribute(n));for(const n of a.getAttributeNames())if(!b.hasAttribute(n))a.removeAttribute(n);
 const A=[...a.childNodes].filter(n=>!n.classList||!n.classList.contains("t3")),B=[...b.childNodes];B.forEach((y,i)=>{const x=A[i];if(!x)a.appendChild(y);else if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName)a.replaceChild(y,x);else if(x.nodeType===3){if(x.data!==y.data)x.data=y.data}else morph(x,y)});A.slice(B.length).forEach(x=>x.remove())}
let shelfKey="",CARDS=null;const solids=()=>{if(!SOLID)return;if(!CARDS&&(CARDS=AC_TURN.cards($("shelf")))===null)CARDS={scan(){}};CARDS.scan()};
/* phones: first all categories on one screen, then one category on its own. The phone's back button works too */
const PH=matchMedia("(max-width:760px)");let nav="menu",menuY=0;
const onward=()=>{const i=TABS.findIndex(t=>t[0]===tab),[g,t]=TABS[(i+1)%TABS.length];return`<nav class="onward" aria-label="More"><button type="button" data-tab="${g}"><img src="${esc(FACEOF[g]||"")}" alt="" loading="lazy" onerror="this.remove()"><small>Next</small><b>${t}</b></button><button type="button" data-menu="1"><small>Back to</small><b>All categories</b></button></nav>`};
function setNav(n){const find=!!($("search").value.trim()||$("legend").value);nav=find?"find":n||(nav==="find"?"menu":nav);document.body.dataset.nav=nav;$("navTitle").textContent=(TABS.find(t=>t[0]===tab)||["",""])[1]}
function goCat(g){if(nav==="menu")menuY=scrollY;const was=nav;tab=g;by="";$("search").value="";$("legend").value="";setNav("cat");tabs();shelf();scrollTo(0,0);try{history[was==="cat"?"replaceState":"pushState"]({cat:g},"")}catch(e){}}
function goMenu(){$("search").value="";$("legend").value="";setNav("menu");tabs();shelf();scrollTo(0,menuY)}
addEventListener("popstate",e=>{if(wide||performance.now()-shutAt<500||!PH.matches)return;if($("sheet").open)$("sheet").close();const c=e.state&&e.state.cat;if(c){tab=c;by="";setNav("cat");tabs();shelf();scrollTo(0,0)}else goMenu()});
function shelf(){const q=$("search").value.trim(),l=$("legend").value,html=q||l?results(q,l):VIEW[tab]()+onward(),k=tab+"|"+q+"|"+l+"|"+by,el=$("shelf");if(k!==shelfKey){const o=el.querySelector(".only"),x=o&&shelfKey.startsWith(tab+"|")?o.scrollLeft:0;el.innerHTML=html;shelfKey=k;const n=el.querySelector(".only");if(n){n.scrollLeft=x;const p=n.querySelector("[aria-pressed=true]");if(p&&n.scrollWidth>n.clientWidth+4)n.scrollTo({left:p.offsetLeft-n.clientWidth/2+p.offsetWidth/2,behavior:"smooth"})}cups(true);solids();return}const t=el.cloneNode(false);t.innerHTML=html;morph(el,t);sync();cups();solids()}
function sync(){document.querySelectorAll("[data-packs]").forEach(i=>{const id=i.dataset.packs;if(i!==document.activeElement)i.value=QT[id].packs?num(amt(id,qn(id))):qn(id)});document.querySelectorAll("[data-cash]").forEach(i=>{if(i!==dragging)i.value=toBar(i.dataset.cash,qn(i.dataset.cash))})}
let dragging=null;
/* ---------- the loose pieces ---------- */
const cupOf=new Map();let heap=null;
function cups(now){if(!window.AC_PILE)return;for(const[c,p]of cupOf)if(!c.isConnected){p.destroy();cupOf.delete(c)}
 document.querySelectorAll("#shelf canvas[data-bin]").forEach(c=>{const id=c.dataset.bin;let p=cupOf.get(c),nu=!p;if(nu){const art=c.parentElement;p=AC_PILE.make(c,{still:calm,cup:true});cupOf.set(c,p);touchy(art,c,p)}p.set(qn(id)||!nu?kinds(id):[],nu||now,FULL[id])})}
function touchy(host,cv,p){const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top,e.timeStamp]};host.addEventListener("pointermove",e=>p.point(...at(e)),{passive:true});host.addEventListener("pointerleave",()=>p.leave());host.addEventListener("pointercancel",()=>p.leave());let d=null;host.addEventListener("pointerdown",e=>{d=[e.clientX,e.clientY]});host.addEventListener("pointerup",e=>{if(d&&Math.hypot(e.clientX-d[0],e.clientY-d[1])<8){const[x,y]=at(e);p.hop(x,y)}d=null;if(e.pointerType!=="mouse")p.leave()})}
/* the headline is solid: pieces land on its letters */
function ledges(){return[]}
function heapUp(){if(!window.AC_PILE)return;/* the live stage shows them as a ring round the Legend */if(GL){if(heap){heap.destroy();heap=null}return}if(!heap){heap=AC_PILE.make($("stagePile"),{still:calm,floors:ledges,origin:k=>GL?GL.at(k):null,onPour:k=>GL&&GL.pop(k)});touchy($("scene"),$("stagePile"),heap)}heap.set([...picked].filter(i=>QT[i]).flatMap(kinds))}
/* amounts count up to their new value, everywhere they are written */
const rolls=new Map();let rl=0;
function rollTo(k,n){let r=rolls.get(k);if(!r||calm){rolls.set(k,{v:n,to:n,from:n,t:0});return}if(r.to!==n){r.from=r.v;r.to=n;r.t=performance.now()}if(!rl)rl=requestAnimationFrame(rolling)}
function rolling(now){rl=0;let go=0;for(const[k,r]of rolls){const e=Math.min(1,Math.max(0,(now-r.t)/(dragging?200:520))),q=1-Math.pow(1-e,3);r.v=e<1?r.from+(r.to-r.from)*q:r.to;if(e<1)go=1;document.querySelectorAll(`[data-roll="${k}"]`).forEach(n=>{const t=num(r.v);if(n.textContent!==t)n.textContent=t})}if(go)rl=requestAnimationFrame(rolling)}
const HOWMANY=Object.fromEntries(TABS.map(([g])=>[g,g==="coin"?"Any amount":g==="rank"||g==="pass"?new Set(ALL.filter(x=>x.g===g).map(x=>x.s)).size+" seasons":g==="katar"?"6 finishes":ALL.filter(x=>x.g===g&&!x.base).length+" items"]));
function tabs(){const n={};picked.forEach(i=>{const x=BY.get(i);if(!(x.fin==="Cobalt"&&x.lv===1)){const g=grp(x);n[g]=(n[g]||0)+1}});const s=!$("search").value.trim()&&!$("legend").value;
 const t=$("tabs").cloneNode(false);t.innerHTML=TABS.map(([g,t])=>`<button type="button" role="tab" aria-selected="${s&&g===tab&&!(PH.matches&&nav!=="cat")}" data-tab="${g}"><img src="${esc(FACEOF[g]||"")}" alt="" loading="lazy" decoding="async" onerror="this.remove()"><span>${t}<small>${HOWMANY[g]}</small></span>${n[g]?`<em>${n[g]}</em>`:""}</button>`).join("");morph($("tabs"),t)}

/* pay straight away once the server takes orders and every item has a price; until then the build is sent as a request */
let payOn=false,stepsOn=false;
const canPay=s=>payOn&&(stepsOn||!Object.keys(QT).some(i=>i===SHARDS?packs()>10:qn(i)))&&prices.ready&&!s.ask,GO=()=>payOn?"Order and pay":"Send request";
async function getPay(n=0){try{const r=await fetch(API+"/api/custom-orders/pay",{cache:"no-store"});const d=r.ok?await r.json():{};if(d.ready){payOn=true;stepsOn=!!d.steps;words2();if(!busy&&mode==="send"&&$("sheet").open){keep();send()}draw()}}catch(e){if(n<2)setTimeout(()=>getPay(n+1),4000)}}
function words2(){for(const b of["openSend","dockSend"])$(b).textContent=GO();if(payOn)$("lead").textContent="Pick what it should have and see the price as you go. Then order it and pay."}
/* ---------- the bench ---------- */
const MYTH=["heirloom","uni","katar","prestige","gun"];
function headline(L){
 const m=L.filter(l=>MYTH.includes(l.g)&&!l.fin&&!l.x.base).map(l=>l.x),R=L.filter(l=>l.g==="rank"&&l.x.g==="rank").map(l=>l.x),best=["predator","master","diamond"].find(t=>R.some(x=>x.t===t));
 const top=best?R.filter(x=>x.t===best).sort((a,b)=>b.s-a.s):[],legs=[...new Set(m.filter(x=>x.l).map(x=>cap(x.l)))],free=m.filter(x=>!x.l);
 let a="";if(m.length>4)a=`${m.length} mythics`;else if(m.length===1)a=m[0].id===SHARDS?`${num(150*packs())} ${m[0].n}`:m[0].l?`${legs[0]} ${m[0].n}`:m[0].n;else if(m.length)a=legs.length+free.length<=2?[...legs,...free.map(x=>x.n)].join(" + "):`${m.length} mythics`;
 const p=L.filter(l=>l.g==="pass").length,r=L.filter(l=>l.g==="react").length;if(!a)a=r?`${r} reactive skin${r>1?"s":""}`:p?`${p} battle pass${p>1?"es":""}`:top.length?"Ranked account":L[0]?L[0].n:"";
 return{a,b:top.length?`${top.length>1?top.length+" season":"S"+top[0].s} ${top[0].n}`:"",t:best}}
let legNow="",drawn=0,begun=false;
/* the live stage. Where the browser has no WebGL2 the plain pictures stay */
const MAPS={wraith:"kings-canyon-1",octane:"kings-canyon-1",wattson:"kings-canyon-3",bangalore:"kings-canyon-3",fuse:"kings-canyon-3",ash:"olympus-1",horizon:"olympus-1",loba:"olympus-1",valkyrie:"storm-point",gibraltar:"storm-point",sparrow:"storm-point",caustic:"worlds-edge-fire",revenant:"worlds-edge-fire","mad-maggie":"worlds-edge-2",rampart:"worlds-edge-2",bloodhound:"worlds-edge-3",pathfinder:"worlds-edge-3",crypto:"e-district",ballistic:"e-district",conduit:"e-district",seer:"encore",axle:"encore",mirage:"winter-express",lifeline:"broken-moon-1",catalyst:"broken-moon-1",alter:"broken-moon-1",newcastle:"habitat",vantage:"habitat"};
/* every map: its name, and the part of the picture to show on a wide and on a tall screen (-1 left, 1 right) */
const PLACE={"kings-canyon-1":["Kings Canyon",.75,-.2],"worlds-edge-3":["World's Edge",-.7,-.62],"olympus-1":["Olympus",-.1,.28],"storm-point":["Storm Point",.5,.22],"broken-moon-1":["Broken Moon",.5,.36],"e-district":["E-District",-.4,-.2],"kings-canyon-3":["Kings Canyon",-.9,-.96],"worlds-edge-fire":["World's Edge",-.2,-.24],"encore":["Encore",0,0],"worlds-edge-2":["World's Edge",-.3,-.3],"habitat":["Habitat",.7,.44],"winter-express":["World's Edge",-.6,-.5]};
let mapPick=null,mapNow="";
function nextMap(){const K=Object.keys(PLACE),n=PLACE[mapNow]&&PLACE[mapNow][0];let i=K.indexOf(mapNow);do i=(i+1)%K.length;while(PLACE[K[i]][0]===n);mapPick=K[i];scene(lines())}
/* the Legend chosen on the front page greets the visitor here */
const MAIN=(()=>{try{const m=localStorage.getItem("ac_main");return/^[a-z-]{3,12}$/.test(m||"")&&MAPS[m]?m:"wraith"}catch(e){return"wraith"}})();
const holdKey=x=>x.fin||x.id;
/* where an item stands around the Legend */
const catOf=x=>["gun","react"].includes(x.g)||x.g==="rare"&&!x.l?"gun":["prestige","collab","prime","rare"].includes(x.g)?"skin":["coin","box"].includes(x.g)||x.id===SHARDS?"prop":"melee";
let GL=null,filmLeg="wraith",heldKey=null;
/* the name and price of what is in hand */
function hero(k){heldKey=k;const l=k&&lines().find(l=>holdKey(l.x)===k||l.fin&&l.fin===k);$("heldBox").hidden=!l;if(!l)return;$("heldBox").classList.toggle("one",!GL||GL.state().order.length<2);const n=l.fin?`${l.fin} Katar`:l.n,c=l.k==="free"?"Included":l.v===null?"":usd(l.v);if($("heldName").textContent!==n||$("heldCost").textContent!==c){$("heldName").textContent=n;$("heldCost").textContent=c;if(!calm)$("heldBox").querySelector("p").animate([{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],{duration:420,easing:"cubic-bezier(.2,.8,.2,1)"})}}
/* the build on the whole screen */
let wide=false,shutAt=-1e4;
function galaFill(){if(!wide)return;const L=lines(),s=sum(L);$("galaTitle").innerHTML=$("title").innerHTML;$("galaHas").textContent=[...$("tally").children].map(d=>{const q=d.querySelector("dd").textContent,t=d.querySelector("dt").textContent;return`${q} ${/^(Apex|Exotic)/.test(t)?t:t.toLowerCase()}`}).join(", ");$("galaPrice").innerHTML=L.length?`${s.soft?"<small>about</small>":""}${usd(s.t)}`:"";$("galaGo").textContent=$("openSend").textContent;$("gala").hidden=!L.length}
function gala(on){on=!!on&&!!GL;if(on===wide)return;wide=on;document.documentElement.classList.toggle("gala-on",on);$("scene").classList.toggle("full",on);$("galaX").hidden=!on;$("gala").hidden=!on;for(const n of document.querySelectorAll("body>*:not(main):not(script),#rack,.plate,.till"))n.inert=on;if(GL)GL.full(on);if(on){galaFill();$("galaX").focus({preventScroll:true});try{history.pushState({...(history.state||{}),gala:1},"")}catch(e){}}else{shutAt=performance.now();$("grow").focus({preventScroll:true})}}
/* closing takes back the step that opening put into the history, so the back button of a phone closes it too */
const shut=()=>{if(!wide)return;if(history.state&&history.state.gala)history.back();else gala(false)};
addEventListener("popstate",()=>gala(false),true);
const plain=()=>{GL=null;$("scene").classList.remove("live");$("stageGl").hidden=true;scene(lines())};
if(window.AC_SCENE)try{GL=AC_SCENE.make($("stageGl"),{still:calm,onFail:()=>{gala(false);plain()},onHero:hero,onTap:(k,i)=>{const x=lines().map(l=>l.x).find(x=>holdKey(x)===k);if(x&&i){last=x.id;scene(lines());if(heap)heapUp()}}})}catch(e){}
if(GL)$("scene").classList.add("live");else $("stageGl").hidden=true;
function scene(L){
 const S=$("scene"),empty=!L.length,H=headline(L);S.dataset.empty=empty?1:"";S.dataset.rank=H.t||"";S.dataset.loose=Object.keys(QT).some(k=>qn(k))?"1":"";S.dataset.gold=L.some(l=>MYTH.includes(l.g))?1:"";
 for(const k in QT)if(qn(k))rollTo(k,amt(k,qn(k)));else rolls.delete(k);
 const rk=Object.keys(QT).find(k=>qn(k)&&H.a.startsWith(num(amt(k,qn(k)))+" "));
 $("title").innerHTML=empty?"Build your account":`${rk?`<span data-roll="${rk}">${H.a.split(" ")[0]}</span> ${esc(H.a.slice(H.a.indexOf(" ")+1))}`:esc(H.a)}`;$("lead").hidden=!empty;
 const lx=last&&picked.has(last)?BY.get(last):null,own=lx&&lx.l?lx:L.map(l=>l.x).filter(x=>x.l&&(x.g==="heirloom"||x.g==="prestige")).pop(),skin=x=>x&&x.a.startsWith("b:s-"),pres=skin(lx)?lx:own&&picked.has(own.l+"-prestige")?BY.get(own.l+"-prestige"):own&&!skin(own)?null:L.map(l=>l.x).filter(skin).pop()||null;
 const lead=pres?pres.l:own?own.l:(L.map(l=>l.x).filter(x=>x.l).pop()||{}).l||MAIN,want=pres?big(src(pres.a)):`./assets/legends/${lead}-h${LS?"s":""}.webp?v=750`;filmLeg=lead;
 /* everything you can hold up: the newest picks, one picture each */
 const fins=L.some(l=>l.fin),show=L.filter(l=>!["rank","badge","pass"].includes(l.g)&&!(pres&&l.x.id===pres.id)&&!(fins&&l.x.id===KATAR)).map(l=>l.x).filter((x,i,A)=>x.fin||A.findIndex(y=>y.a===x.a)===i);if(show.some(x=>x.g!=="box"))for(let i=show.length;i--;)if(show[i].g==="box"&&show[i]!==lx)show.splice(i,1);if(lx){const i=show.findIndex(x=>x.id===lx.id||x.a===lx.a||x.fin&&x.fin===lx.fin);if(i>-1)show.unshift(show.splice(i,1)[0])}
 mapNow=mapPick||MAPS[lead]||"kings-canyon-1";$("mapName").textContent=PLACE[mapNow][0];$("mapBtn").setAttribute("aria-label",`${PLACE[mapNow][0]}, show another map`);
 if(GL){const max=small()?14:24,few=show.filter(x=>!PILE[x.id]).slice(0,max),keep=few.slice().sort((a,b)=>a.i-b.i);
  GL.set({first:!begun,empty,rank:H.t,wave:L.length!==drawn,worth:empty?0:sum(L).t,belt:Object.keys(QT).filter(k=>qn(k)&&picked.has(k)).map(k=>[PILE[k],k===SHARDS?packs():amt(k,qn(k))/UNIT[k]]),map:`./assets/maps/${mapNow}${LS}.webp`,aim:PLACE[mapNow].slice(1),leg:{src:want,pres:!!pres,fb:`./assets/legends/wraith-h${LS?"s":""}.webp?v=750`},front:few[0]&&holdKey(few[0]),items:keep.map(x=>({key:holdKey(x),cat:catOf(x),src:big(src(x.a)),kind:x.a[0]==="g"?1:0}))});drawn=L.length;begun=true}
 else{
 if(want!==legNow){legNow=want;const box=$("sceneLeg"),im=new Image;im.alt="";im.className=pres?"pres":"";im.onload=()=>{if(legNow!==want)return;box.appendChild(im);im.getBoundingClientRect();[...box.children].forEach(o=>{if(o!==im){o.classList.remove("on");setTimeout(()=>o.remove(),420)}});im.classList.add("on")};im.src=want}
 const fan=show.slice(0,small()?3:5),box=$("sceneItems"),W=S.clientWidth,Hh=S.clientHeight,k=Math.min(W,Hh*.95),pos=[[.5,.5,.47,0],[.15,.2,.25,-8],[.85,.2,.25,8],[.14,.47,.23,6],[.86,.47,.23,-6]],have=new Map([...box.children].map(n=>[n.dataset.k,n]));
 fan.forEach((x,i)=>{const P=pos[i],w=k*P[2],key=holdKey(x);let n=have.get(key);have.delete(key);const nu=!n;if(nu){n=document.createElement("div");n.dataset.k=key}if(nu||n.dataset.a!==x.a){n.dataset.a=x.a;n.innerHTML=pic(x,0)}
  const shift=fan.length===1?.5:P[0],yy=P[1]-(small()&&!i?.07:0),put=s=>{n.style.setProperty("--w",w*s+"px");n.style.setProperty("--x",W*shift-w*s/2+"px");n.style.setProperty("--y",Hh*yy-w*s/2+"px");n.style.setProperty("--r",P[3]+"deg")};
  if(nu){n.className="gone";put(.6);box.appendChild(n);n.getBoundingClientRect()}n.className=i?"":"front";n.style.zIndex=9-i;put(1)});
 have.forEach(n=>{n.className="gone";setTimeout(()=>n.className==="gone"&&n.remove(),320)})}
 const R=L.filter(l=>l.g==="rank").map(l=>l.x).sort((a,b)=>["predator","master","diamond"].indexOf(a.t)-["predator","master","diamond"].indexOf(b.t)||b.s-a.s);
 const RN={predator:"Predator",master:"Master",diamond:"Diamond"},top=R.length>4?3:4;
 $("benchRanks").innerHTML=R.slice(0,top).map(x=>`<li class="rk-${x.t||"p"}">${pic(x,0)}<b>S${x.s}</b><span>${x.g==="arena"?"Arenas":RN[x.t]||""}</span></li>`).join("")+(R.length>top?`<li class="rk-more"><b>+${R.length-top}</b><span>more</span></li>`:"");heapUp()}
function till(L){
 const s=sum(L),n=g=>L.filter(l=>g.includes(l.g)&&!l.fin).length,T=[["Mythics",L.filter(l=>MYTH.includes(l.g)&&!l.fin&&!l.x.base).reduce((v,l)=>v+(l.q||1),0)],["Ranked seasons",n(["rank"])],["Reactive skins",n(["react"])],["Battle passes",n(["pass"])],["Apex Coins",amt("apex-coins",qn("apex-coins")),"apex-coins"],["Exotic Shards",amt("exotic-shards",qn("exotic-shards")),"exotic-shards"],["Collab skins",n(["collab"])],["Rare skins",n(["rare"])],["Badges",n(["badge"])],["Prime skins",n(["prime"])]].filter(t=>t[1]&&t[0]!=="Ranked seasons"&&!(t[0]==="Mythics"&&(t[1]<3||/mythics$/i.test(headline(L).a))));$("tally").dataset.n=T.length;
 $("tally").innerHTML=T.map(([t,v,k])=>`<div><dt>${v===1?t.replace(/(ss)es$|s$/,"$1"):t}</dt><dd${k?` data-roll="${k}"`:""}>${num(v)}</dd></div>`).join("");
 const p=`${s.soft?"<small>about</small>":""}${usd(s.t)}`;roll(L.length?s.t:0,s.soft,L.length);
 $("priceNote").innerHTML=!L.length?"":[s.save>=1?`<span class="save">You save ${usd(s.save)}.</span>`:"",s.ask?`plus ${s.ask} item${s.ask>1?"s":""} we price for you.`:"",prices.failed&&!prices.ready?"Live prices didn't load, so this is a rough figure.":canPay(s)?"":"You see the final price before you pay."].filter(Boolean).join(" ");
 $("dockCount").textContent=L.length?`${L.length} item${L.length>1?"s":""}${s.ask?`, ${s.ask} priced by us`:""}`:"Nothing added yet";
 for(const b of["openSend","dockSend"])$(b).disabled=!L.length;$("shr").hidden=$("wipe").hidden=$("dockWipe").hidden=!L.length;$("grow").hidden=!GL||!L.length;if(GL)hero(heldKey);galaFill();$("openList").textContent=L.length?`Your list (${L.length})`:"Your list";$("openList").disabled=!L.length}
/* the price counts to its new value */
let shown=0,rf=0;
function roll(to,soft,any){cancelAnimationFrame(rf);const from=shown,t0=performance.now(),put=v=>{const p=`${soft?"<small>about</small>":""}${usd(v)}`;$("price").innerHTML=any?p:"";$("dockPrice").innerHTML=any?p:"Your build"};
 if(calm||!any||!from||from===to){shown=to;put(to);return}const step=now=>{const k=Math.min(1,(now-t0)/480);shown=k<1?from+(to-from)*(1-Math.pow(1-k,3)):to;put(shown);if(k<1)rf=requestAnimationFrame(step)};rf=requestAnimationFrame(step)}
/* accounts we already have that cover most of the build */
let accounts=[];
const words=a=>norm([a.title,a.details,APEX.shown(a),APEX.named(a).join("\n")].join("\n"));
function owns(a,x,t,seas){
 if(x.g==="rank"){const s=seas[x.s];return!!s&&(s.kind===x.t||s.kind==="predator"&&x.t!=="predator"||s.kind==="master"&&x.t==="diamond")}
 if(x.g==="pass"){return[...String(a.details||"").matchAll(/pass(?:es)?\D{0,12}S(\d{1,2})\s*[–-]\s*S?(\d{1,2})/gi)].some(m=>x.s>=+m[1]&&x.s<=+m[2])}
 if(x.id===KATAR)return/katar/.test(t);if(x.id===SHARDS)return packs()<2&&/150 (heirloom |mythic )?shards/.test(t);if(x.id==="universal-raptor")return/raptors claw/.test(t);
 if(x.g==="arena"||x.fin)return false;const w=norm(x.n);if(w.length<5||x.g==="collab"||x.g==="box")return false;if(t.includes(w))return true;
 return x.g==="heirloom"&&!["wraith-hope-dawn","bloodhound-winter","pathfinder-belva","octane-prototype","bangalore-emerald-edge","revenant-death-grip","crypto-durumi"].includes(x.id)&&new RegExp(`\\b(${x.l.replace("-"," ")}|${x.l.slice(0,4)})\\b[^.]{0,40}heirloom|heirloom sets? [^.]{0,60}\\b${x.l.replace("-"," ")}\\b`).test(t)&&!APEX.shown(a)}
function stock(L){const box=$("stock"),want=L.filter(l=>l.k!=="free"&&!["badge","prime","coin"].includes(l.g)).map(l=>l.x);const tot=L.filter(l=>l.k!=="free").length;if(!want.length||!accounts.length){box.hidden=true;return}
 const S=accounts.map(a=>{const t=words(a),se=APEX.seasons(a),hit=want.filter(x=>owns(a,x,t,se));return{a,hit}}).filter(s=>s.hit.length&&s.hit.length>=Math.ceil(want.length*.5)).sort((p,q)=>q.hit.length-p.hit.length||Number(p.a.price)-Number(q.a.price)).slice(0,2);
 box.hidden=!S.length;if(S.length)box.innerHTML=`<h2>Ready to buy now</h2>`+S.map(({a,hit})=>{const c=(String(a.title).match(/#(\d{2,6})/)||[])[1];return`<a href="./index.html${c?"#"+c:"#accounts"}"><b>${c?"#"+c:esc(a.title)} ${hit.length===tot?"has everything you picked":`has ${hit.length} of your ${tot} picks`}</b><i>${usd(Number(a.price))}</i><span>${esc(hit.slice(0,4).map(name).join(", "))}${hit.length>4?" and more":""}</span></a>`}).join("")}
async function getStock(){try{const r=await fetch(API+"/api/accounts",{cache:"no-store"});if(!r.ok)return;const d=await r.json();accounts=(Array.isArray(d)?d:d.accounts||[]).filter(a=>a&&!/sold|hidden/i.test(a.status||""));stock(lines())}catch(e){}}

function draw(keep){const L=lines(),y=scrollY,act=document.activeElement,id=act&&act.dataset&&act.dataset.id;tabs();shelf();scene(L);till(L);tell();stock(L);if(id){const n=[...document.querySelectorAll(`#shelf [data-id="${CSS.escape(id)}"]`)][0];if(n)n.focus({preventScroll:true})}if(scrollY!==y)scrollTo(0,y);if($("sheet").open&&mode==="list")list()}

/* pointing at an item shows its outline on the stage */
let pk=0;
if(matchMedia("(hover:hover)").matches)$("shelf").addEventListener("pointerover",e=>{const b=e.target.closest("[data-id]"),x=b&&BY.get(b.dataset.id);clearTimeout(pk);pk=setTimeout(()=>GL&&GL.peek(x&&!["rank","arena","badge","pass"].includes(x.g)&&offered(x)&&!PILE[x.id]?{key:holdKey(x),cat:catOf(x),src:big(src(x.a)),kind:x.a[0]==="g"?1:0}:null),x?90:220)}),$("shelf").addEventListener("pointerleave",()=>{clearTimeout(pk);pk=setTimeout(()=>GL&&GL.peek(null),220)});
/* the picked item travels to the build */
function fly(x,from){if(GL&&!small())return;if(calm||!from||!from.isConnected&&!from.box)return;const b=from.box,t=(small()?$("dock"):$("scene")).getBoundingClientRect();if(!b||!b.width)return;const n=document.createElement("div");n.className="fly";n.innerHTML=pic(x,0);const w=Math.min(b.width,150);n.style.cssText=`width:${w}px;height:${w}px`;document.body.appendChild(n);
 const a=[b.left+b.width/2-w/2,b.top+b.height/2-w/2],z=small()?[60,t.top-20]:[t.left+t.width/2-w/2,t.top+t.height*.4-w/2];n.animate([{transform:`translate(${a[0]}px,${a[1]}px)`,opacity:1},{transform:`translate(${(a[0]+z[0])/2}px,${Math.min(a[1],z[1])-40}px)`,opacity:.95,offset:.55},{transform:`translate(${z[0]}px,${z[1]}px) scale(${small()?.35:1})`,opacity:0}],{duration:460,easing:"cubic-bezier(.3,.6,.3,1)"}).onfinish=()=>n.remove()}
let tt=0;
function toast(t,undo=true){const T=$("toast");T.firstElementChild.textContent=t;T.lastElementChild.hidden=!undo||!before;T.hidden=false;clearTimeout(tt);tt=setTimeout(()=>T.hidden=true,6500)}

/* ---------- list and request ---------- */
let mode="list",busy=false;
const form={name:"",email:"",discord:"",region:"",level:"",budget:"",notes:"",plats:[],pay:"crypto",coin:""};
try{Object.assign(form,JSON.parse(sessionStorage.getItem("ac_build_form")||"{}"))}catch(e){}if(form.pay!=="skrill")form.pay="crypto";
const GN={heirloom:"Heirlooms",uni:"Universal melee",katar:"Katar",prestige:"Prestige skins",gun:"Mythic guns",collab:"Collab skins",rank:"Ranked seasons",react:"Reactive skins",pass:"Battle passes",coin:"Coins and shards",badge:"Badges",rare:"Rare skins",prime:"Prime skins"};
const head=t=>`<div class="sheet-top"><h2 id="sheetTitle">${t}</h2><button class="x" type="button" data-close="1" aria-label="Close">Close</button></div>`;
function list(){mode="list";const L=lines(),s=sum(L);if(!L.length){$("sheetIn").innerHTML=head("Your list")+`<p class="fine">Nothing added yet. Close this and tap an item to add it.</p>`;return}
 $("sheetIn").innerHTML=head("Your list")+TABS.map(([g])=>{const G=L.filter(l=>l.g===g);return G.length?`<h3>${GN[g]}</h3>`+G.map(l=>`<div class="row">${pic(l.x)}<b>${esc(l.n)}<span>${esc(l.k==="free"&&l.why?l.why:l.s)}</span>${QT[l.x.id]?step(l.x.id):""}</b><i class="${l.k==="free"?"free":""}">${tag(l)}</i>${l.fin==="Nitride"?"<span></span>":`<button type="button" data-drop="${l.fin?"fin:"+l.fin:l.x.id}" aria-label="Remove ${esc(l.n)}"></button>`}</div>`).join(""):""}).join("")
 +`<h3>Account</h3><div class="row base"><b>Base account</b><i>${prices.baseWas>prices.base?`<s>${usd(prices.baseWas)}</s>`:""}${usd(prices.base)}</i></div><div class="total"><span>${s.soft?"About":"Total"}</span><b>${usd(s.t)}</b></div>${s.save>=1?`<p class="save">You save ${usd(s.save)} until January 1.</p>`:""}<p class="fine">${s.ask?`${s.ask} item${s.ask>1?"s are":" is"} not in this figure yet. We price ${s.ask>1?"them":"it"} for you. `:""}${canPay(s)?"":"You get the final price by email and pay only if you accept it."}</p><div class="acts"><button class="go" type="button" data-send="1">${GO()}</button><button class="go quiet" type="button" data-card="1">Share picture</button></div><button class="text" type="button" data-copy="link">Copy link</button><button class="text" type="button" data-clear="1">Remove everything</button>`}
const PL=["PC","PlayStation","Xbox","Switch"],AREA=["Europe","North America","South America","Asia","Oceania","Middle East","Africa"];
function send(note=""){mode="send";if(window.PULSE&&picked.size)PULSE("buy","Custom build");const L=lines(),s=sum(L),pay=canPay(s);if(!L.length)return list();const o=(v,a)=>a.map(x=>`<option${x===v?" selected":""}>${x}</option>`).join(""),n=`${L.length} item${L.length>1?"s":""}`;
 $("sheetIn").innerHTML=head(pay?"Order and pay":"Send request")+(pay?`<div class="total due"><span>${n} and the account</span><b id="due">${usd(s.t)}</b></div>${s.save>=1?`<p class="save">You save ${usd(s.save)}.</p>`:""}${eta("after your payment is confirmed")}`:`<p class="fine">${n}, ${s.soft?"about ":""}${usd(s.t)}${s.ask?` plus ${s.ask} we price for you`:""}. We check what we can get and email you the final price. No payment now.</p>${eta("after you accept the price and pay")}`)+`
 <form class="f" id="form" novalidate>
 <div class="two"><label>Your name<input name="name" maxlength="70" autocomplete="name" value="${esc(form.name)}"></label><label>Email<input name="email" type="email" maxlength="200" autocomplete="email" inputmode="email" value="${esc(form.email)}"></label></div>
 <fieldset><legend>Where you play</legend><div class="plats">${PL.map(p=>`<button type="button" class="chip${form.plats.includes(p)?" on":""}" data-plat="${p}" aria-pressed="${form.plats.includes(p)}">${p}</button>`).join("")}</div></fieldset>
 ${pay?`<fieldset><legend>Pay with</legend>${PAY.html({method:form.pay,coin:form.coin,build:1,text:()=>`I want to pay with PayPal.\nCustom build: ${usd(sum().t)}\n${link()}${form.plats.length?`\nPlatform: ${form.plats.join(", ")}`:""}`})}</fieldset>`:""}
 <div class="two"><label><span>Discord <small>optional</small></span><input name="discord" maxlength="100" value="${esc(form.discord)}"></label><label><span>Region <small>optional</small></span><select name="region"><option value="">Any</option>${o(form.region,AREA)}</select></label></div>
 ${pay?"":`<div class="two"><label><span>Account level <small>optional</small></span><select name="level"><option value="">Any</option>${o(form.level,["100 or higher","500 or higher","1000 or higher","2000 or higher"])}</select></label><label><span>Your budget in USD <small>optional</small></span><input name="budget" inputmode="numeric" maxlength="7" value="${esc(form.budget)}"></label></div>`}
 <label><span>Anything else <small>optional</small></span><textarea name="notes" maxlength="300">${esc(form.notes)}</textarea></label>
 <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
 <p class="err" id="err" role="alert">${esc(note)}</p><div class="acts"><button class="go" id="sendGo" type="submit">${pay?"Get payment details":"Send request"}</button><button class="go quiet" type="button" data-list="1">Back to list</button></div>${pay?'<p class="fine pay-note" style="margin:0">This makes your order and shows where to send the payment.</p>':""}</form>`}
/* a picture of the build, to post or to send to a friend */
let shot=null,cardJs=null;const cards=()=>cardJs||(cardJs=new Promise((ok,no)=>{const s=document.createElement("script");s.src="./assets/card.js?v=750";s.onload=ok;s.onerror=()=>{cardJs=null;no(Error("card"))};document.head.append(s)}));
const FX2={bangalore:562,horizon:480,pathfinder:562,wraith:597,revenant:534,octane:571,ash:549,valkyrie:599,bloodhound:539,crypto:528,loba:543,caustic:569,alter:653,axle:515,ballistic:630,catalyst:560,conduit:572,fuse:589,gibraltar:525,lifeline:565,"mad-maggie":566,mirage:572,newcastle:548,rampart:420,seer:560,sparrow:519,vantage:560,wattson:572};
const BGS={r:"./assets/build/bg-mythic.webp?v=750",l:"./assets/build/bg-legendary.webp?v=750",i:"./assets/build/bg-iconic.webp?v=750"};
function cardData(){const L=lines(),H=headline(L),X=L.map(l=>l.x),lx=last&&picked.has(last)?BY.get(last):null,skin=x=>x.a.startsWith("b:s-"),pres=lx&&(skin(lx)||lx.g==="prestige")?lx:X.find(x=>x.g==="prestige"&&(!lx||x.l===lx.l))||null,own=pres||(lx&&lx.l?lx:null)||X.filter(x=>x.l&&x.g==="heirloom").pop()||X.filter(x=>x.l).pop(),lead=own?own.l:MAIN;
 const O=["heirloom","uni","katar","prestige","gun","react","collab","rare","prime","coin","pass","badge","box","rank","arena"],big1=l=>["heirloom","uni","katar"].includes(l.x.g)&&!l.x.base,list=L.filter(l=>l.x!==pres&&!["rank","badge","pass","arena"].includes(l.x.g)&&l.x.a[0]!=="g"&&!(l.x.id===KATAR&&L.some(q=>q.fin))).sort((a,b)=>(b.x===lx)-(a.x===lx)||!!a.x.base-!!b.x.base||O.indexOf(a.x.g)-O.indexOf(b.x.g)),f=list.findIndex(l=>l.x===lx),h=f<0?list.findIndex(big1):-1;if(h>0)list.unshift(list.splice(h,1)[0]);
 const rest=L.filter(l=>!list.includes(l)&&!(l.g==="rank")),R=L.filter(l=>l.g==="rank").map(l=>l.x).sort((a,b)=>["predator","master","diamond"].indexOf(a.t)-["predator","master","diamond"].indexOf(b.t)||b.s-a.s),s=sum(L),row=l=>({src:list.includes(l)?src(l.x.a):"",thumb:l.x.a[0]==="g"?"":src(l.x.g==="prestige"?l.x.a.replace("b:p-","b:pc-"):l.x.a),name:l.n,cat:catOf(l.x),bg:["heirloom","uni","katar","prestige","gun","box"].includes(l.x.g)?BGS.r:l.x.g==="collab"?BGS.i:BGS.l});
 return{map:`./assets/maps/${mapNow||MAPS[lead]||"kings-canyon-1"}.webp`,leg:pres?src(pres.a):`./assets/legends/${lead}-h.webp?v=750`,pres:!!pres,face:(FX2[lead]||560)/1120,who:own?cap(lead):"Apex",title:[H.a||"Custom build",H.b].filter(Boolean),rank:{predator:"#ff4a55",master:"#c39bff",diamond:"#7cc4ff"}[H.t]||"",tint:{predator:[1,.3,.24],master:[.68,.42,1],diamond:[.36,.7,1]}[H.t]||[1,.72,.3],items:[...list,...rest].map(row),count:list.length+rest.length,price:usd(s.t),ranks:R.map(x=>src(x.a)),logo:"./assets/logo-mark.webp",link:link()}}
async function shareCard(){mode="card";const box=$("sheetIn");box.innerHTML=head("Share your build")+`<div class="shot" aria-live="polite"><p class="fine">Making your picture</p></div>`;
 try{await cards();if(!window.AC_QR)await new Promise(ok=>{const q=document.createElement("script");q.src="./assets/qr.js?v=750";q.onload=q.onerror=ok;document.head.append(q)});const c=await AC_CARD.make(cardData()),b=await new Promise((ok,no)=>c.toBlob(x=>x?ok(x):no(Error("blob")),"image/jpeg",.92));if(mode!=="card")return;if(shot)URL.revokeObjectURL(shot.url);const file=new File([b],"my-apexcheap-build.jpg",{type:"image/jpeg"});shot={file,url:URL.createObjectURL(b)};
  let can=false;try{can=!!(navigator.canShare&&matchMedia("(pointer:coarse)").matches&&navigator.canShare({files:[file]}))}catch(e){}
  box.innerHTML=head("Share your build")+`<div class="shot"><img src="${shot.url}" width="1080" height="1350" alt="Picture of your build: ${esc(headline(lines()).a)}, ${usd(sum().t)}"></div><div class="acts">${can?'<button class="go" type="button" data-sendpic="1">Share</button>':""}<a class="go${can?" quiet":""}" href="${shot.url}" download="my-apexcheap-build.jpg">Save picture</a><button class="go quiet" type="button" data-copy="link">Copy link</button></div><p class="fine">The link opens exactly this build.</p>`}
 catch(e){box.innerHTML=head("Share your build")+`<p class="fine">The picture didn't work in this browser. The link opens exactly this build.</p><div class="acts"><button class="go" type="button" data-copy="link">Copy link</button></div>`}}
async function sendPic(){try{await navigator.share({files:[shot.file],title:"My Apex build",text:link()})}catch(e){}}
/* the order that was just made: where to send the money, then the proof */
const DUE="ac_build_order";let due=null;
try{due=JSON.parse(localStorage.getItem(DUE)||"null");if(due&&!(due.order&&due.at>Date.now()-3*864e5))due=null}catch(e){}
function dueSave(){try{due?localStorage.setItem(DUE,JSON.stringify(due)):localStorage.removeItem(DUE)}catch(e){}dueBar()}
function dueBar(){const b=$("dueBar");b.hidden=!due;if(due)b.innerHTML=`<span>Order ${esc(due.order)} is waiting for your payment of ${usd(due.amount)}.</span><button type="button" data-due="1">Payment details</button>`}
const pl=(t,v,c)=>v?`<div class="pl"><span>${t}</span><b>${esc(v)}</b>${c?`<button type="button" class="chip" data-copy="val" data-v="${esc(v)}" aria-label="Copy ${esc(t.toLowerCase())}">Copy</button>`:""}</div>`:"";
const money=n=>"$"+Number(n).toLocaleString("en-US",{minimumFractionDigits:Number(n)%1?2:0,maximumFractionDigits:2});
function pay(){mode="pay";const o=PAY.of(due.pay||{});if(o.closed){$("sheetIn").innerHTML=head("Your order")+`<p class="code">${esc(due.order)}</p><p class="fine">${PAY.CLOSED}</p><div class="acts"><a class="go" href="https://discord.gg/apexcheap" target="_blank" rel="noopener noreferrer">Open Discord</a></div>`;return}
 $("sheetIn").innerHTML=head("Send your payment")+`<div>${PAY.head(due.pay)}${pl("Amount",money(due.amount)+o.unit)}${pl(o.toLabel,o.to,1)}${pl("Your order number",due.order,1)}</div>${eta("after your payment is confirmed",due.w||span())}
 <p class="fine" style="margin-top:14px">${o.note}</p>
 <form class="f" id="proof" novalidate><label><span>After you paid <small>${o.proof}</small></span><input name="ref" maxlength="300" autocomplete="off"></label><p class="err" id="err" role="alert"></p><button class="go" id="proofGo" type="submit">I have paid</button></form><a class="text" href="./index.html#order-tracking">Track this order</a>`}
async function proof(e){e.preventDefault();const i=e.target.elements.ref,b=$("proofGo"),err=$("err");i.removeAttribute("aria-invalid");err.textContent="";if(i.value.trim().length<3){err.textContent=PAY.of(due.pay||{}).ask;i.setAttribute("aria-invalid","true");i.focus();return}
 b.disabled=true;b.textContent="Sending";try{await post("/api/orders/payment-proof",{order_number:due.order,payment_reference:i.value.trim()});const o=due.order;due=null;dueSave();mode="done";if(GL)GL.wave();$("sheetIn").innerHTML=head("Payment sent")+`<p class="code">${esc(o)}</p><p class="fine">We check the payment and start on your account. Track it with this number and your email.</p>${eta("after your payment is confirmed")}<div class="acts"><a class="go" href="./index.html#order-tracking">Track this order</a><a class="go quiet" href="https://discord.gg/apexcheap" target="_blank" rel="noopener noreferrer">Open Discord</a></div><button class="text" type="button" data-fresh="1">Start a new build</button>`}
 catch(x){err.textContent=x.say||"That didn't reach us. Try again in a minute.";b.disabled=false;b.textContent="I have paid"}}
async function post(path,body){const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);let r,d={};try{r=await fetch(API+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:c.signal})}finally{clearTimeout(t)}
 try{d=await r.json()}catch(x){}if(!r.ok){const e=Error("no");e.status=r.status;e.detail=d.detail;e.say=r.status<500&&typeof d.detail==="string"?d.detail:"";throw e}return d}
/* the request as text: grouped, always within what the server accepts, with a link that opens the full build */
function squeeze(a){const o=[];for(let i=0;i<a.length;){let j=i;while(j+1<a.length&&a[j+1]===a[j]+1)j++;o.push(j-i>1?`S${a[i]}-S${a[j]}`:a.slice(i,j+1).map(n=>"S"+n).join(" "));i=j+1}return o.join(" ")}
function request(){const L=lines(),s=sum(L),url=link(),G=g=>L.filter(l=>l.g===g);
 const head=[`CUSTOM BUILD: ${L.length} item${L.length>1?"s":""}, ${s.soft?"about ":""}${usd(s.t)}${s.ask?` + ${s.ask} to price`:""} (base ${usd(prices.base)})`,`Full build: ${url}`,`Delivery told to the buyer: ${hours(span())} after payment`],tail=[form.level&&`Account level: ${form.level}`,form.notes&&`Notes: ${form.notes.replace(/\s+/g," ").trim()}`].filter(Boolean);
 const R=G("rank"),P=G("pass"),rk=["rank","arena"].flatMap(g=>["predator","master","diamond"].map(t=>{const a=R.filter(l=>l.x.g===g&&l.x.t===t).map(l=>l.x.s).sort((a,b)=>a-b);return a.length?`${g==="arena"?"Arenas ":""}${cap(t)} ${squeeze(a)}`:""})).filter(Boolean).join(", ");
 const full=P.filter(l=>!l.x.sp).map(l=>l.x.s),sp=P.filter(l=>l.x.sp).map(l=>`S${l.x.s}.${l.x.sp}`),ps=[squeeze(full),sp.join(" ")].filter(Boolean).join(" ");
 const make=(price,cut)=>[...head,...["heirloom","coin","uni","katar","prestige","gun","collab","react","rare","badge","prime"].map(g=>{const X=G(g);if(!X.length)return"";const n=X.slice(0,cut).map(l=>(g==="heirloom"&&l.x.l||g==="prestige"||g==="collab"||g==="rare"&&l.x.l?cap(l.x.l)+" ":"")+l.n+(price&&l.k!=="free"?` ${l.v===null?"?":l.k==="guide"?"~"+usd(l.v):usd(l.v)}`:""));return`${GN[g].toUpperCase()}: ${n.join(", ")}${X.length>cut?` +${X.length-cut} more, see the link`:""}`}).filter(Boolean),rk&&`RANKED: ${rk}`,ps&&`PASSES: ${ps}`,...tail].filter(Boolean).join("\n");
 let t=make(true,999);if(t.length>LIMIT)t=make(false,999);for(let c=40;t.length>LIMIT&&c>=0;c-=c>10?5:1)t=make(false,c);return t.slice(0,LIMIT)}
function keep(){const f=$("form");if(!f)return;for(const k of["name","email","discord","region","level","budget","notes"])if(f.elements[k])form[k]=f.elements[k].value.trim();if(f.querySelector(".pk")){const c=PAY.read(f);form.pay=c.method;if(c.method==="crypto")form.coin=c.coin}try{sessionStorage.setItem("ac_build_form",JSON.stringify(form))}catch(e){}}
async function submit(e){e.preventDefault();if(busy)return;keep();const f=$("form"),err=$("err"),bad=(el,t)=>{f.querySelectorAll("[aria-invalid]").forEach(n=>n.removeAttribute("aria-invalid"));err.textContent=t;if(el){el.setAttribute("aria-invalid","true");el.focus()}};
 if(form.name.length<2)return bad(f.elements.name,"Enter your name.");if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email))return bad(f.elements.email,"Enter an email address we can reach you on.");
 if(!form.plats.length)return bad(f.querySelector("[data-plat]"),"Choose at least one platform.");const instant=!!f.querySelector(".pk"),money=instant?"":form.budget.replace(/[$,\s]/g,"");if(money&&!/^\d+$/.test(money))return bad(f.elements.budget,"Write the budget as a number, like 300.");
 if(instant){const w=PAY.miss(f);if(w)return bad(null,w)}
 bad(null,"");busy=true;const b=$("sendGo");b.disabled=true;b.textContent="Sending";
 if(instant)return order(f);
 const L=lines(),R=L.filter(l=>l.x.g==="rank").map(l=>l.x),top=["predator","master","diamond"].map(t=>[t,R.filter(x=>x.t===t).length]).filter(x=>x[1]).map(([t,n])=>`${n} ${cap(t)}`).join(", ").slice(0,50);
 const body={service:"account",name:form.name,email:form.email,discord:form.discord,platform:form.plats.join(", "),region:form.region,requirements:request(),website:f.elements.website.value};if(money)body.budget="$"+money;if(top)body.rank=top;const my=L.filter(l=>MYTH.includes(l.g)&&!l.fin&&!l.x.base).length;if(my)body.mythics=String(my);
 try{const d=await post("/api/custom-orders",body);if(!d.reference)throw Error("");done(d.reference)}
 catch(x){const E=$("err");if(E){E.innerHTML=(x.say?esc(x.say):"Your request didn't reach us.")+` You can <button class="text" type="button" data-copy="text">copy it</button> and send it on <a class="text" style="line-height:44px" href="https://discord.gg/apexcheap" target="_blank" rel="noopener noreferrer">Discord</a> instead.`}}
 finally{busy=false;const g=$("sendGo");if(g){g.disabled=false;g.textContent="Send request"}}}
/* the server works the price out again; if it differs, the buyer sees the new total before anything is ordered */
async function order(f){const s=sum(),crypto=form.pay==="crypto";form.level="";
 try{const d=await post("/api/custom-orders/pay",{name:form.name,email:form.email,discord:form.discord,platform:form.plats.join(", "),region:form.region,requirements:request(),items:all(),total:Math.round(s.t*100)/100,payment_method:form.pay,crypto_currency:crypto?form.coin:null,website:f.elements.website.value});
  if(!d.order||!d.payment)throw Error("");due={order:d.order.order_number,amount:d.order.amount,pay:d.payment,email:form.email,at:Date.now(),w:span()};reroll();dueSave();if(GL)GL.wave();if($("sheet").open){pay();$("sheet").scrollTop=0}}
 catch(x){let t=x.say;if(x.status===409){await getPrices(9);if(x.detail&&x.detail.code==="price")t=`A price changed. The total is now ${usd(sum().t)}. Check it and continue.`;if(picked.size&&mode==="send"){send(t);return}list();toast(t||"Your build changed.",false);return}
  const E=$("err");if(E)E.innerHTML=t?esc(t):`Your order didn't reach us. Try again, or <button class="text" type="button" data-copy="text">copy your build</button> and send it on <a class="text" style="line-height:44px" href="https://discord.gg/apexcheap" target="_blank" rel="noopener noreferrer">Discord</a>.`}
 finally{busy=false;const g=$("sendGo");if(g){g.disabled=false;g.textContent=canPay(sum())?"Get payment details":"Send request"}}}
function done(ref){mode="done";$("sheetIn").innerHTML=head("Request sent")+`<p class="code">${esc(ref)}</p><p class="fine">Keep this number. We email ${esc(form.email)} with the final price and a private link to pay. Nothing is charged until then.</p><div class="acts"><button class="go" type="button" data-copy="ref" data-v="${esc(ref)}">Copy number</button><a class="go quiet" href="https://discord.gg/apexcheap" target="_blank" rel="noopener noreferrer">Open Discord</a></div><button class="text" type="button" data-fresh="1">Start a new build</button>`}
async function copy(t,b){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0";($("sheet").open?$("sheet"):document.body).appendChild(a);a.select();try{ok=document.execCommand("copy")}catch(x){}a.remove()}
 const o=b.textContent;b.textContent=ok?"Copied":"Couldn't copy";setTimeout(()=>{if(b.isConnected)b.textContent=o},1600)}
const open=f=>{f();const s=$("sheet");if(!s.open)s.showModal();s.scrollTop=0};

/* ---------- events ---------- */
document.addEventListener("click",e=>{const b=e.target.closest("button,a");if(!b)return;const d=b.dataset;if(d.made)return;
 if(d.id){const a=(b.querySelector(".it-art,img")||b).getBoundingClientRect();toggle(d.id,{box:a,isConnected:true})}
 else if(d.pack){if(held){held=false;return}setQ(d.for,qn(d.for)+Number(d.pack));buzz()}else if(d.add)setQ(d.for,qn(d.for)+Number(d.add));
 else if(d.menu){if(history.state&&history.state.cat&&nav==="cat")history.back();else goMenu()}
 else if(d.find){goMenu();scrollTo(0,0);$("search").focus()}
 else if("by"in d){by=d.by;shelf();const o=$("shelf").getBoundingClientRect().top+scrollY-$("rack").querySelector(".tools").offsetHeight;if(scrollY>o)scrollTo(0,o)}
 else if(d.wipe){if(e.detail===0)wipe()}
 else if(d.tab&&PH.matches)goCat(d.tab);
 else if(d.tab){by="";const was=tab;tab=d.tab;$("search").value="";$("legend").value="";tabs();shelf();b.isConnected||[...$("tabs").children].find(n=>n.dataset.tab===tab).focus({preventScroll:true});$("tabs").querySelector("[aria-selected=true]").scrollIntoView({block:"nearest",inline:"center"});const y=$("rack").getBoundingClientRect().top+scrollY;if(scrollY>y)scrollTo(0,y)}
 else if(d.fill){const w=want[d.fill],lo=Math.min(w[1],w[2]),hi=Math.max(w[1],w[2]),add=ALL.filter(x=>x.g===d.fill&&x.s>=lo&&x.s<=hi&&(d.fill==="pass"||x.t===w[0]&&!ALL.some(y=>y.g==="rank"&&y.s===x.s&&picked.has(y.id)))&&offered(x)).map(x=>x.id);
  change(()=>{picked=settle([...all(),...add]);last=last||add[0]},d.fill==="rank"?!add.length?"Those seasons already have a rank. Tap another one to change it.":`${cap(w[0])} set for ${add.length} season${add.length>1?"s":""}.${w[0]==="master"&&lo<4?" Master began in S4.":""}`:lo===hi?`S${lo} pass added.`:`Passes S${lo} to S${hi} added.`)}
 else if(d.katar){const f=d.katar,x=BY.get(kid(f,5));if(d.to==="0"){if(f==="Cobalt")toggle(KATAR);else change(()=>{for(let l=1;l<=5;l++)picked.delete(kid(f,l))},`Removed the ${f} finish.`)}else katar(x,{box:b.closest(".kat").querySelector(".kat-art").getBoundingClientRect(),isConnected:true})}
  else if(d.drop){const f=d.drop.startsWith("fin:")&&d.drop.slice(4);if(f)change(()=>{for(let l=1;l<=5;l++)picked.delete(kid(f,l))},`Removed the ${f} finish.`);else toggle(d.drop)}
 else if(d.map)nextMap();else if(d.show==="1")gala(true);else if(d.show==="0")shut();else if(d.turn){if(GL)GL.next(+d.turn)}else if(b.id==="galaGo"){gala(false);if(history.state&&history.state.gala)history.back();open(()=>send())}
 else if(d.card)open(shareCard);else if(d.sendpic)sendPic();
 else if(d.close)$("sheet").close();else if(d.send)open(()=>send());else if(d.list){keep();open(list)}
 else if(d.plat){form.plats=form.plats.includes(d.plat)?form.plats.filter(p=>p!==d.plat):PL.filter(p=>p===d.plat||form.plats.includes(p));b.classList.toggle("on");b.setAttribute("aria-pressed",String(form.plats.includes(d.plat)))}
 else if(d.due){if(due)open(pay)}
 else if(d.copy){e.preventDefault();copy(d.copy==="link"?link():d.copy==="ref"||d.copy==="val"?d.v:request(),b)}
 else if(d.clear){change(()=>{picked=new Set;last=null});$("sheet").close();toast("Build cleared.")}
 else if(d.fresh){change(()=>{picked=new Set;last=null});$("sheet").close()}
 else if(d.keep){mine=null;save();$("shared").hidden=true}else if(d.back){picked=mine;mine=null;last=null;save();$("shared").hidden=true;draw()}
 else if(b.id==="openList"||b.id==="dockList")open(list);else if(b.id==="openSend"||b.id==="dockSend")open(()=>send());
 else if(b.parentNode===$("toast")&&before){picked=before;before=null;save();draw();$("toast").hidden=true}});
$("sheet").addEventListener("click",e=>{if(e.target===$("sheet"))$("sheet").close()});$("sheet").addEventListener("close",keep);
document.addEventListener("submit",e=>{if(e.target.id==="form")submit(e);else if(e.target.id==="proof")proof(e)});
document.addEventListener("change",e=>{if("packs"in e.target.dataset){const id=e.target.dataset.packs,v=Number(e.target.value.replace(/\D/g,""));setQ(id,QT[id].packs?stepsFor(id,v):v);const n=qn(id);document.querySelectorAll(`[data-packs="${id}"]`).forEach(i=>i.value=QT[id].packs?num(amt(id,n)):n);return}if("cash"in e.target.dataset){dragging=null;sync();return}const r=e.target.closest("[data-range]");if(r){const w=want[r.dataset.range],i=+e.target.dataset.r;w[i]=i?+e.target.value:e.target.value}});
document.addEventListener("input",e=>{const id=e.target.dataset&&e.target.dataset.cash;if(!id)return;dragging=e.target;const b=before,n=fromBar(id,+e.target.value);if(n!==qn(id)){setQ(id,n);if(b&&dragUndo)before=dragUndo;else dragUndo=before}e.target.style.setProperty("--f",(e.target.value/RANGE*100).toFixed(1)+"%")});
/* holding + or - keeps pouring, faster and faster */
let held=false,ht=0;const buzz=()=>{try{navigator.vibrate&&matchMedia("(pointer:coarse)").matches&&navigator.vibrate(7)}catch(e){}};
document.addEventListener("pointerdown",e=>{held=false;clearTimeout(ht);const b=e.target.closest&&e.target.closest("[data-pack]");if(!b||b.disabled||e.button)return;const id=b.dataset.for,by=+b.dataset.pack,start=copyOf(picked);let k=0;const go=()=>{const n=qn(id),to=Math.max(0,Math.min(QT[id].max(id),n+by*(k>26?Math.max(1,Math.round(QT[id].max(id)/250)):1)));if(to===n)return;held=true;k++;setQ(id,to);before=start;buzz();ht=setTimeout(go,Math.max(48,150-k*9))};ht=setTimeout(go,380)});
for(const t of["pointerup","pointercancel","blur"])addEventListener(t,()=>{clearTimeout(ht);if(held)setTimeout(()=>held=false,60)});
document.addEventListener("contextmenu",e=>{if(held||e.target.closest("[data-pack]"))e.preventDefault()});
$("snd").addEventListener("click",()=>{const on=AC_PILE.sound.toggle(!AC_PILE.sound.on);$("snd").setAttribute("aria-pressed",String(on));$("snd").textContent=on?"Sound on":"Sound off"});
let dragUndo=null;addEventListener("pointerup",()=>{dragUndo=null});
let st=0;$("search").addEventListener("input",()=>{clearTimeout(st);st=setTimeout(()=>{setNav();tabs();shelf();if(PH.matches&&nav==="find")scrollTo(0,0)},120)});$("legend").addEventListener("change",()=>{setNav();tabs();shelf();if(PH.matches&&nav==="find")scrollTo(0,0)});
$("tabs").addEventListener("keydown",e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;const B=[...$("tabs").children],i=B.indexOf(document.activeElement);if(i<0)return;e.preventDefault();B[(i+d+B.length)%B.length].click()});
document.addEventListener("error",e=>{const i=e.target;if(i.tagName==="IMG"&&!i.closest(".scene-leg"))i.style.visibility="hidden"},true);
let rz=0,lw=innerWidth;addEventListener("resize",()=>{if(PHN&&innerWidth===lw)return;lw=innerWidth;clearTimeout(rz);rz=setTimeout(()=>scene(lines()),150)});
/* hold to clear, like holding a key in the game: the frame runs out while you hold, letting go early keeps everything */
const HOLD=720;let wh=0,wt=0,wv=0,won=false,wn=0;
const wset=v=>{wv=v;document.querySelectorAll("[data-wipe]").forEach(b=>b.style.setProperty("--w",v.toFixed(3)));$("scene").style.setProperty("--w",v.toFixed(3));$("scene").classList.toggle("wiping",v>0);if(GL)GL.suck(v)};
function wstep(now){wh=0;const dt=Math.min(60,now-wt);wt=now;let v=wv+(won?dt/HOLD:-dt/260);if(v>=1){won=false;wset(0);wipe();return}v=Math.max(0,v);wset(v);if(won||v>0)wh=requestAnimationFrame(wstep)}
function whold(on){if(on&&!picked.size)return;if(won===on)return;won=on;if(on){wt=wn=performance.now();if(!wh)wh=requestAnimationFrame(wstep)}else if(performance.now()-wn<HOLD*.8&&wv>0){const t=["Hold to clear","Keep holding"];document.querySelectorAll("[data-wipe]").forEach(b=>{b.classList.add("tip")});$("wipe").querySelector("b").textContent=t[1];clearTimeout(whold.t);whold.t=setTimeout(()=>{$("wipe").querySelector("b").textContent=t[0];document.querySelectorAll("[data-wipe]").forEach(b=>b.classList.remove("tip"))},1500);if(small())toast("Hold the button to clear your build.",false)}}
function wipe(){if(!picked.size)return;change(()=>{picked=new Set;last=null});buzz();if(GL)GL.wave();if($("sheet").open)$("sheet").close();toast("Build cleared.")}
document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("[data-wipe]");if(b&&!e.button)whold(true)});
for(const t of["pointerup","pointercancel","blur"])addEventListener(t,()=>whold(false));
const typing=e=>/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||$("sheet").open||e.ctrlKey||e.metaKey||e.altKey;
addEventListener("keydown",e=>{if(wide&&!$("sheet").open){if(e.key==="Escape"){e.preventDefault();shut();return}const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d&&GL){e.preventDefault();GL.next(d);return}}if(e.code==="KeyX"&&!e.repeat&&!typing(e))whold(true)});addEventListener("keyup",e=>{if(e.code==="KeyX")whold(false)});
document.addEventListener("contextmenu",e=>{if(e.target.closest("[data-wipe]"))e.preventDefault()});
for(const l of LEGENDS)$("legend").add(new Option(cap(l),l));
document.querySelector(".till .eta small").innerHTML=`After your payment is confirmed. <i data-when></i>`;setNav("menu");if(history.state&&history.state.cat)try{history.replaceState(null,"")}catch(e){}restore();draw();dueBar();getPrices();getPay();getStock();
/* the item turns with the pointer, like looking at it in your hand */
if(matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches){let at=null;$("shelf").addEventListener("pointermove",e=>{const a=e.target.closest&&e.target.closest(".it"),b=a&&a.querySelector(".it-art");if(at&&at!==b)at.style.cssText="";at=b;if(!b)return;const r=b.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=Math.max(-.5,Math.min(.5,(e.clientY-r.top)/r.height-.5));b.style.cssText=`--ry:${(x*34).toFixed(1)}deg;--rx:${(-y*24).toFixed(1)}deg;--lx:${((x+.5)*100).toFixed(0)}%;--ly:${((y+.5)*100).toFixed(0)}%`},{passive:true});$("shelf").addEventListener("pointerleave",()=>{if(at)at.style.cssText="";at=null})}
/* for the film about how it is made: this build, the melee weapon first */
const KINDS={melee:0,gem:1,fig:2,gun:3,flat:4},kindOf=x=>x.g==="rank"?"flat":{gun:"gun",skin:"fig",prop:"gem",melee:"melee"}[catOf(x)];
function film(){const L=lines(),I=L.filter(l=>l.x.a[0]!=="g"&&!["pass","badge","arena"].includes(l.x.g)).reverse().map(l=>({src:src(l.x.a),kind:kindOf(l.x),n:l.n})).sort((a,b)=>KINDS[a.kind]-KINDS[b.kind]);return{leg:filmLeg,total:L.length,names:I.filter(i=>i.kind!=="flat").map(i=>i.n),items:I.map(({src,kind})=>({src,kind}))}}
window.BUILD={film,gl:()=>GL,full:gala,nextMap,span,get picked(){return all()},stage:()=>GL&&GL.state(),heap:()=>heap,cups:()=>[...cupOf.values()],set(ids){picked=settle(ids);last=ids[ids.length-1];draw()},setQ,qn,amt,store,lines,sum,code,decode,settle,request,link,katarLv,ALL};
})();
