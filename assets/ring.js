/* Three tools built on the same data: the ring finder, the ranked record table, and the full account view. */
(()=>{
"use strict";
const $=id=>document.getElementById(id),R=Math,E=marketEscape,{ART,look,money,lines,turn,box,still}=AC;
const LEG={bangalore:"Bangalore",horizon:"Horizon",wraith:"Wraith",valkyrie:"Valkyrie",bloodhound:"Bloodhound",lifeline:"Lifeline",pathfinder:"Pathfinder",octane:"Octane",mirage:"Mirage",caustic:"Caustic",gibraltar:"Gibraltar",revenant:"Revenant",rampart:"Rampart",wattson:"Wattson",crypto:"Crypto",loba:"Loba",seer:"Seer",ash:"Ash",fuse:"Fuse",raptor:"Raptor",shards:"150 shards"};
const map=$("ringMap"),zone=$("ringZone"),tokens=$("ringTokens"),out=$("ringOut");
let list=[],want=new Set(),rank="",season=0,budget=Infinity,plat="",pts=new Map(),raf=0,last=0,rr={v:.47,s:0,t:.47};

/* ---- terrain: real contour lines from a height field, drawn once per size ---- */
function terrain(){
 const c=$("ringTerrain"),W=map.clientWidth,H=map.clientHeight,d=R.min(2,devicePixelRatio||1);if(!W)return;c.width=W*d;c.height=H*d;const x=c.getContext("2d");x.scale(d,d);
 const g=9,nx=R.ceil(W/g)+1,ny=R.ceil(H/g)+1,f=new Float32Array(nx*ny);
 const hills=[[.2,.25,.2,1.1],[.78,.2,.17,.95],[.62,.7,.26,1.25],[.18,.82,.16,.8],[.95,.78,.15,.7],[.45,.38,.13,.55]];
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const u=i*g/W,v=j*g/H;let h=.12*R.sin(u*9+v*4)+.1*R.sin(v*11-u*5)+.05*R.sin(u*23+v*19);for(const[a,b,r,k]of hills)h+=k*R.exp(-((u-a)**2*(W/H)**2*.6+(v-b)**2)/(r*r));f[j*nx+i]=h}
 for(let L=0;L<13;L++){const z=.08+L*.105;x.beginPath();
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=f[j*nx+i],b=f[j*nx+i+1],c2=f[(j+1)*nx+i+1],e=f[(j+1)*nx+i],p=[];
   if((a>z)!==(b>z))p.push([(i+(z-a)/(b-a))*g,j*g]);if((b>z)!==(c2>z))p.push([(i+1)*g,(j+(z-b)/(c2-b))*g]);if((e>z)!==(c2>z))p.push([(i+(z-e)/(c2-e))*g,(j+1)*g]);if((a>z)!==(e>z))p.push([i*g,(j+(z-a)/(e-a))*g]);
   for(let k=0;k+1<p.length;k+=2){x.moveTo(...p[k]);x.lineTo(...p[k+1])}}
  x.strokeStyle=`rgba(255,244,228,${L%4===0?.2:.085})`;x.lineWidth=L%4===0?1.3:1;x.stroke()}
}

/* ---- what each account is missing ---- */
function has(a,g){return look(a.id).all.some(x=>x.group===g)}
function misses(a){const m=[],s=APEX.seasons(a);
 want.forEach(g=>{if(!has(a,g))m.push(g==="shards"?"no heirloom shards":g==="raptor"?"no Raptor's Claw":`no ${LEG[g]} heirloom`)});
 const okRank=v=>!rank||v.kind===rank;
 if(season){if(!s[season]||!okRank(s[season]))m.push(`no ${rank?rank[0].toUpperCase()+rank.slice(1):"ranked"} badge from Season ${season}`)}
 else if(rank&&!Object.values(s).some(okRank))m.push(`no ${rank==="predator"?"Predator":"Master"} badge`);
 if(Number(a.price)>budget)m.push(`${money(a.price-budget)} over budget`);
 if(!APEX.runsOn(a,plat))m.push(`not on ${{pc:"PC",playstation:"PlayStation",xbox:"Xbox",switch:"Switch"}[plat]}`);
 return m}
function solve(){
 const scored=list.map(a=>({a,m:misses(a)})),inn=scored.filter(o=>!o.m.length).sort((p,q)=>p.a.price-q.a.price),no=scored.filter(o=>o.m.length).sort((p,q)=>p.m.length-q.m.length||p.a.price-q.a.price);
 rr.t=inn.length?.19+.28*R.sqrt((inn.length-1)/R.max(1,list.length-1)):.075;
 inn.forEach((o,k)=>{const p=pts.get(o.a.id),ang=k*2.39996-1.2,far=R.max(.17,rr.t*.8),r=k?.17+(far-.17)*R.sqrt((k-1)/R.max(1,inn.length-2)):0;p.tx=R.cos(ang)*r;p.ty=R.sin(ang)*r;p.el.className="tok"+(k?"":" best")});
 no.forEach((o,k)=>{const p=pts.get(o.a.id),ang=(k+.5)/no.length*6.28318-1.9;p.edge=1;p.tx=R.cos(ang);p.ty=R.sin(ang);p.el.className="tok gone"});
 inn.forEach(o=>pts.get(o.a.id).edge=0);
 const any=want.size||rank||season||budget<Infinity||plat;$("ringReset").hidden=!any;
 const b=(inn[0]||no[0]);if(b)$("find").style.setProperty("--h",near(look(b.a.id).h));
 let h="";
 if(!list.length)h="";
 else if(inn.length){const a=inn[0].a;h=`<p class="ring-n"><b>${inn.length}</b> ${inn.length===1?"account is":"accounts are"} in the ring</p><h3>${E(lines(a).join(" "))}</h3><p>${inn.length===1?"The only one that fits":"The cheapest one that fits"}, at ${money(a.price)}.</p><div class="ring-go"><button class="go" data-open="${a.id}" type="button">View account</button>${any&&inn.length>1?`<button class="go quiet" data-list type="button">See all ${inn.length}</button>`:""}</div>`}
 else{const o=no[0],ids=[...want].map(g=>(ART.find(x=>x.group===g&&x.legend)||{}).id).concat(want.has("raptor")?"universal-raptor":[]).filter(Boolean);
  h=`<p class="ring-n">Nothing is in the ring</p><h3>${E(lines(o.a).join(" "))}</h3><p>This is the closest, at ${money(o.a.price)}: ${E(o.m.join(", "))}.</p><div class="ring-go"><a class="go" href="./custom-build.html${ids.length?"?add="+ids.join(","):""}">Request it as a custom build</a><button class="go quiet" data-open="${o.a.id}" type="button">View closest</button></div>`}
 out.innerHTML=h;wake();
}
let hue=20;function near(h){hue+=((h-hue)%360+540)%360-180;return hue}
function wake(){if(still){pts.forEach(p=>{p.x=goal(p)[0];p.y=goal(p)[1]});rr.v=rr.t;draw();return}if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
function goal(p){const W=map.clientWidth,H=map.clientHeight,S=R.min(W,H),t=S*.075;return p.edge?[p.tx*(W/2-t-8),p.ty*(H/2-t-14)]:[p.tx*S,p.ty*S]}
function draw(){const W=map.clientWidth,H=map.clientHeight,S=R.min(W,H);zone.style.transform=`translate(-50%,-50%) scale(${(rr.v*S*2/600).toFixed(4)})`;pts.forEach(p=>{p.el.style.transform=`translate(-50%,-50%) translate(${(W/2+p.x).toFixed(1)}px,${(H/2+p.y).toFixed(1)}px)`})}
function tick(now){raf=0;const dt=R.min(.032,(now-last)/1000||.016);last=now;let e=0;
 rr.s+=((rr.t-rr.v)*46-rr.s*12.5)*dt;rr.v+=rr.s*dt;e+=R.abs(rr.s)+R.abs(rr.t-rr.v);
 pts.forEach(p=>{const[gx,gy]=goal(p);p.vx+=((gx-p.x)*58-p.vx*11.5)*dt;p.vy+=((gy-p.y)*58-p.vy*11.5)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;e+=(R.abs(p.vx)+R.abs(p.vy)+R.abs(gx-p.x)+R.abs(gy-p.y))/400});
 draw();if(e>.004)raf=requestAnimationFrame(tick)}

function setup(){
 tokens.replaceChildren();pts.clear();
 list.forEach((a,i)=>{const b=document.createElement("button");b.type="button";b.className="tok";b.dataset.open=a.id;b.style.setProperty("--h",look(a.id).h);b.setAttribute("aria-label",`${a.title}, ${money(a.price)}`);b.innerHTML=`<img src="${look(a.id).items[0].src}" alt=""><b>${money(a.price)}</b>`;tokens.append(b);const g=i*2.4;pts.set(a.id,{el:b,x:R.cos(g)*300,y:R.sin(g)*300,vx:0,vy:0,tx:0,ty:0,edge:0})});
 const grid=$("legends");
 grid.replaceChildren(...["raptor","shards",...new Set(ART.filter(x=>x.legend).map(x=>x.group))].map(g=>{const n=list.filter(a=>has(a,g)).length,art=ART.find(x=>x.group===g),b=document.createElement("button");b.type="button";b.dataset.g=g;b.dataset.n=n;b.style.setProperty("--h",art.h);b.setAttribute("aria-pressed","false");b.setAttribute("aria-label",`${LEG[g]}, ${n} in stock`);b.innerHTML=`<img src="${art.src}" alt="" loading="lazy" style="rotate:${turn(art.ang,[-58,58])}deg"><span>${LEG[g]}</span>`;return b}).sort((p,q)=>q.dataset.n-p.dataset.n));
 const S=new Set();list.forEach(a=>Object.keys(APEX.seasons(a)).forEach(n=>S.add(Number(n))));
 $("ringSeason").innerHTML='<option value="0">Any season</option>'+[...S].sort((a,b)=>b-a).map(n=>`<option value="${n}">Season ${n}${APEX.NAMES[n]?", "+APEX.NAMES[n]:""}</option>`).join("");
 const P=list.map(a=>Number(a.price)),hi=R.ceil(R.max(...P,100)/5)*5,lo=R.floor(R.min(...P,hi)/5)*5,s=$("ringBudget");s.min=lo;s.max=hi;s.step=5;s.value=hi;$("ringBudgetOut").textContent="Any price";
}
$("legends").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const g=b.dataset.g,on=!want.has(g);on?want.add(g):want.delete(g);b.setAttribute("aria-pressed",String(on));solve()});
$("ringRank").addEventListener("click",e=>{const b=e.target.closest("button");if(b)setRank(b.dataset.rank)});
function setRank(r){rank=r;$("ringRank").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.rank===r)));solve()}
$("ringSeason").addEventListener("change",e=>{season=Number(e.target.value);solve()});
$("ringPlat").addEventListener("change",e=>{plat=e.target.value;solve()});
$("ringBudget").addEventListener("input",e=>{const v=Number(e.target.value),top=v>=Number(e.target.max);budget=top?Infinity:v;$("ringBudgetOut").textContent=top?"Any price":"Up to "+money(v);solve()});
function reset(){want.clear();season=0;budget=Infinity;plat="";$("ringSeason").value="0";$("ringPlat").value="";const s=$("ringBudget");s.value=s.max;$("ringBudgetOut").textContent="Any price";$("legends").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed","false"));setRank("")}
$("ringReset").addEventListener("click",reset);
$("find").addEventListener("click",e=>{const o=e.target.closest("[data-open]");if(o)return openAccountDetails(o.dataset.open);
 if(e.target.closest("[data-list]")){const ok=new Set(list.filter(a=>!misses(a).length).map(a=>Number(a.id)));document.querySelectorAll(".band").forEach(b=>b.hidden=!ok.has(Number(b.dataset.accountId)));$("stockTitle").textContent=`${ok.size} in your ring`;$("accounts").scrollIntoView({behavior:still?"auto":"smooth"})}});
new ResizeObserver(()=>{terrain();pts.forEach(p=>{const g=goal(p);p.x=g[0];p.y=g[1]});draw()}).observe(map);

/* ---- ranked record ---- */
function record(){
 const host=$("recordTable"),data=list.map(a=>({a,s:APEX.seasons(a)})).filter(o=>Object.keys(o.s).length);$("record").hidden=!data.length;if(!data.length)return;
 const all=data.flatMap(o=>Object.keys(o.s).map(Number)),lo=R.min(...all),hi=R.max(...all),cols=[];for(let n=hi;n>=lo;n--)cols.push(n);
 data.sort((p,q)=>Object.values(q.s).filter(v=>v.kind==="predator").length-Object.values(p.s).filter(v=>v.kind==="predator").length||Object.keys(q.s).length-Object.keys(p.s).length);
 host.innerHTML=`<table><thead><tr><td></td>${cols.map(n=>{const k=data.filter(o=>o.s[n]);return `<th scope="col"${k.length?"":' class="none"'}>${k.length?`<button type="button" data-season="${n}" title="Season ${n}: ${APEX.NAMES[n]||""}">S${n}</button>`:`<span title="Season ${n}: ${APEX.NAMES[n]||""}">S${n}</span>`}</th>`}).join("")}</tr></thead><tbody>${data.map(o=>`<tr data-open="${o.a.id}" style="--h:${look(o.a.id).h}"><th scope="row"><button type="button" data-open="${o.a.id}"><img src="${look(o.a.id).items[0].src}" alt="" loading="lazy"><span>${E(lines(o.a)[0])}<b>${money(o.a.price)}</b></span></button></th>${cols.map(n=>{const v=o.s[n];return v?`<td class="${v.kind}"><img src="${APEX.badge(v.kind,n)}" alt="${v.kind==="predator"?"Predator":"Master"}" loading="lazy">${v.place?`<b>#${v.place}</b>`:""}</td>`:"<td></td>"}).join("")}</tr>`).join("")}</tbody></table>`;
}
$("recordTable").addEventListener("click",e=>{const s=e.target.closest("[data-season]");if(s){reset();season=Number(s.dataset.season);$("ringSeason").value=String(season);solve();$("find").scrollIntoView({behavior:still?"auto":"smooth"});return}const o=e.target.closest("[data-open]");if(o)openAccountDetails(o.dataset.open)});

/* ---- full account view ---- */
const modal=$("accountModal"),insp=$("inspect");let openId=0;
const code=a=>(String(a.title).match(/#(\d{2,6})/)||[])[1]||"";
function show(a){
 openId=Number(a.id);const L=look(a.id),items=L.all.filter(x=>x.label),s=APEX.seasons(a);let at=0;
 $("inspectTabs").innerHTML=items.length>1?items.map((x,i)=>`<button type="button" data-i="${i}" aria-pressed="${!i}"><img src="${x.src}" alt="">${E(x.label)}</button>`).join(""):items[0]?`<span>${E(items[0].label)}</span>`:"";
 const put=(i,d)=>{const it=(items[i]||L.items[0]),W=insp.clientWidth,H=insp.clientHeight,deg=turn(it.ang,it.ang!=null&&R.abs(it.ang)<=30?[-14]:[-46,46]),[bw,bh,ox,oy]=box(it,deg),k=R.min(W*.86/bw,H*.86/bh,1.5),im=new Image();im.src=it.src;im.alt=it.label||"";im.style.width=it.w*k+"px";const base=`translate(-50%,-50%) translate(${-ox*k}px,${-oy*k}px)`;im.style.transform=`${base} rotate(${deg}deg)`;
  const old=insp.querySelector("img");insp.prepend(im);if(old)still||!d?old.remove():old.animate([{opacity:1},{opacity:0,translate:`${-d*45}% 0`}],{duration:380,easing:"cubic-bezier(.5,0,.8,.4)"}).finished.then(()=>old.remove());
  if(!still)im.animate([{translate:`${(d||1)*60}% 0`,opacity:0,rotate:`${(d||1)*24}deg`},{translate:"0 0",opacity:1,rotate:"0deg"}],{duration:720,easing:"cubic-bezier(.16,1,.3,1)"});at=i};
 insp.replaceChildren();requestAnimationFrame(()=>put(0,0));
 $("inspectTabs").onclick=e=>{const b=e.target.closest("[data-i]");if(!b||Number(b.dataset.i)===at)return;const i=Number(b.dataset.i);[...e.currentTarget.children].forEach(x=>x.setAttribute("aria-pressed",String(x===b)));put(i,i>at?1:-1)};
 $("inspectLeads").innerHTML=APEX.leads(a.id).map(t=>`<li>${t}</li>`).join("");
 const n=Object.keys(s).length;$("inspectSeas").innerHTML=n?`<h3>Ranked record</h3>${acSeasonList(a,40)}`:"";
 const heir=L.all.some(x=>x.group&&x.group!=="raptor");$("inspectPacks").hidden=!heir;
 const c=code(a);if(c)history.replaceState(null,"","#"+c);
}
const fill=window.ac15PopulateModal;window.ac15PopulateModal=a=>{fill&&fill(a);show(a)};
const shut=()=>{if(location.hash&&/^#\d+$/.test(location.hash))history.replaceState(null,"",location.pathname+location.search)};
new MutationObserver(()=>{if(!modal.classList.contains("open")&&openId){openId=0;shut()}}).observe(modal,{attributes:true,attributeFilter:["class"]});
const step=d=>{const i=list.findIndex(a=>Number(a.id)===openId);if(i>=0){openAccountDetails(list[(i+d+list.length)%list.length].id);modal.scrollTop=0}};
$("inspectPrev").onclick=()=>step(-1);$("inspectNext").onclick=()=>step(1);
$("inspectLink").onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(location.href);b.textContent="Link copied"}catch(x){b.textContent=location.hash}setTimeout(()=>b.textContent="Copy link",1800)};
function fromHash(){const m=location.hash.match(/^#(\d{2,6})$/);if(!m)return;const a=list.find(x=>code(x)===m[1]);if(a)openAccountDetails(a.id)}
addEventListener("hashchange",fromHash);
window.acReady=l=>{const first=!list.length;list=l;$("find").hidden=!l.length;if(!l.length)return;setup();solve();record();if(first)fromHash()};
})();
