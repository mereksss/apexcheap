/* Shop admin: add and edit accounts. Every change is saved on the shop's server, so it is live at once and nothing has to be published. */
(()=>{
"use strict";
const API="https://apexcheap-backend-production.up.railway.app",$=id=>document.getElementById(id),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),usd=n=>"$"+Number(n).toLocaleString("en-US");
let key="",all=[],edit=null,tt=0;
const code=a=>(String(a.title).match(/#(\d{2,6})/)||[])[1]||"";
const pic=u=>!u?"":/^https?:/i.test(u)?u:API+(u[0]==="/"?"":"/")+u;
const STATE={available:"For sale",sold:"Sold",hidden:"Hidden"};
function toast(t){const T=$("toast");T.firstElementChild.textContent=t;T.hidden=false;clearTimeout(tt);tt=setTimeout(()=>T.hidden=true,5000)}
async function call(method,path,body){const h={Authorization:"Basic "+key};let b=body;if(body&&!(body instanceof FormData)){h["Content-Type"]="application/json";b=JSON.stringify(body)}
 let r;try{r=await fetch(API+path,{method,headers:h,body:b,cache:"no-store",credentials:"omit"})}catch(e){throw Error("The shop's server didn't answer. Check your connection and try again.")}
 let d={};try{d=await r.json()}catch(e){}if(r.status===401)throw Object.assign(Error("Wrong username or password."),{auth:true});
 if(!r.ok)throw Error(typeof d.detail==="string"?d.detail:r.status===422?"One of the fields is not right. Check the number fields.":"The server refused this ("+r.status+").");return d}
const body=(a,over)=>{const o={title:a.title,price:Number(a.price)||0,level:a.level??null,mythics:Number(a.mythics)||0,ranks:a.ranks||"",platform:a.platform||"",details:a.details||"",image_url:a.image_url||"",showcase_url:a.showcase_url||"",status:a.status||"available",...over};return o};
async function load(){const d=await call("GET","/api/admin/accounts");all=(Array.isArray(d)?d:d.accounts||[]).sort((a,b)=>(b.status==="available")-(a.status==="available")||Number(code(b))-Number(code(a))||b.id-a.id);draw();codes();sale()}

/* ---------- what differs from the Discord shop, read on 26 December 2026. Each line shows only while the shop still has the old value ---------- */
const V={"0024":"PHthLgC1wuE","0028":"MDmG21rIdok"},SOLD=["0023","0025","0027","0030","0031","0032","0033","0034"],PRICE={"0024":[500,250],"0028":[385,204]};
const N35={title:"#0035 · 25 MYTHICS • 2X PREDATOR",price:1690,level:1364,mythics:25,ranks:"Season 30 – Predator (#536) · Season 21 – Animated Glowing Predator (#705 & #665)",platform:"Any platform",status:"available",
 details:"RANKED\n• Season 30 – Predator (#536)\n• Season 21 – Animated Glowing Predator (#705 & #665)\n• S30: 403 games, 80 wins, 3.39 K/D\n• S21: 643 games, 99 wins, 2.42 K/D\n\nMYTHICS\n• 13 heirlooms: Octane's Prototype, Butterfly Knife, Hope's Dawn, Hope's Dusk, Winter's Bane, Raven's Bite, Belva Bruisers, Boxing Gloves, Gravity Maw, Strongest Link, Showstoppers, Garra de Alanza, Shock Sticks\n• Sky Piercer 7/7, Raptor's Claw 12/12, Power Sword 5/5, Serpent's Sting 3/3, Cobalt Katar + 5 Katar sets complete\n• Void Disruption (R-301), all sets, 18/18\n• 6 prestige skins: Apex Mecha, Apex Voidshifter, Apex Riptide, Apex Hunter, Apex Corruptor, Apex Adonis\n\nCOLLECTION\n• 20 kills and 4K badges on 12 Legends: Octane, Pathfinder, Wraith, Horizon, Ash, Alter, Revenant, Bloodhound, Seer, Lifeline, Mirage, Conduit\n• 1,310 Legendary skins · 30 Exotic Shards\n• Career kills: 16,079 · Career damage: 5.6M · Career wins: 879 · 1,021 weapon mastery\n• Battle passes: Seasons 2, 10–13, 16 and 19–26",
 image_url:"https://mereksss.github.io/apexcheap/listings/0035.webp",showcase_url:"https://youtu.be/TJ-9Ma1TTbs"};
function changes(){const C=[],by=c=>all.find(a=>code(a)===c);
 if(!by("0035"))C.push({t:"Add #0035, 25 Mythics, 2x Predator, $1,690, with its video",go:()=>call("POST","/api/admin/accounts",N35)});
 for(const c of["0024","0028"]){const a=by(c);if(!a||a.status!=="available")continue;const o={},t=[];if(Number(a.price)===PRICE[c][0]){o.price=PRICE[c][1];t.push(`price from ${usd(PRICE[c][0])} to ${usd(PRICE[c][1])}`)}if(!a.showcase_url){o.showcase_url="https://youtu.be/"+V[c];t.push("add its video")}
  if(t.length)C.push({t:`#${c}: ${t.join(", ")}`,go:()=>call("PUT","/api/admin/accounts/"+a.id,body(a,o))})}
 for(const c of SOLD){const a=by(c);if(a&&a.status==="available")C.push({t:`#${c}: mark as sold (${usd(a.price)})`,go:()=>call("PUT","/api/admin/accounts/"+a.id,body(a,{status:"sold"}))})}
 return C}
let plan=[];
function drawPlan(){plan=changes();const p=$("plan");p.hidden=!plan.length;if(!plan.length)return;
 p.innerHTML=`<h2 class="title">Your Discord shop is different</h2><p class="fine">Read from #shop and #sold on 26 December. Take the tick off anything that is wrong.</p><ul>${plan.map((c,i)=>`<li><label><input type="checkbox" checked data-i="${i}">${esc(c.t)}</label></li>`).join("")}</ul><button class="go" type="button" id="planGo">Make these changes</button>`}
async function runPlan(b){const on=[...$("plan").querySelectorAll("input:checked")].map(x=>plan[+x.dataset.i]);if(!on.length)return toast("Nothing is ticked.");b.disabled=true;let n=0;
 try{for(const c of on){b.textContent=`Saving ${n+1} of ${on.length}`;await c.go();n++}toast(`Done, ${n} change${n>1?"s":""} saved. Your shop shows ${n>1?"them":"it"} now.`)}catch(e){toast(`${n} of ${on.length} saved. ${e.message}`);if(e.auth)return leave(e.message)}
 try{await load()}catch(e){b.disabled=false;b.textContent="Make these changes"}}

/* ---------- list ---------- */
function draw(){drawPlan();$("list").innerHTML=all.length?all.map(a=>`<article class="acc${a.status==="available"?"":" off"}">${a.image_url?`<img src="${esc(pic(a.image_url))}" alt="" loading="lazy">`:'<span class="noimg"></span>'}<div><b>${esc(a.title)}</b><p>${[a.showcase_url?"Has a video":"No video",a.level?"level "+Number(a.level).toLocaleString("en-US"):"",a.platform].filter(Boolean).map(esc).join(", ")}</p></div><span class="cost">${usd(a.price)}</span><div class="do">${Object.keys(STATE).map(s=>`<button type="button" class="chip${a.status===s?" on":""}" data-state="${s}" data-id="${a.id}" aria-pressed="${a.status===s}">${STATE[s]}</button>`).join("")}<button type="button" class="chip" data-edit="${a.id}">Edit</button></div></article>`).join(""):'<p class="none">No accounts yet. Press Add account.</p>'}

/* ---------- New Year sale: the normal prices stay as they are, this only sets the percent ---------- */
async function sale(){let d;try{d=await call("GET","/api/admin/sale")}catch(e){$("sale").hidden=true;return}const over=Date.parse(d.now)>=Date.parse(d.ends);$("sale").hidden=over;if(over)return;
 $("saleSay").textContent=`It ends by itself on ${new Date(d.ends).toLocaleString("en-GB",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"})}, your time. Your normal prices are not changed. Custom build items have 40% to 60% off, one of five has 20% to 35%, and coins, shards and the base account have 20%.`;
 const F=$("saleForm").elements;F.on.checked=d.wanted;$("saleList").innerHTML=d.accounts.map(a=>`<li><b>${esc(a.title)}</b><label><input name="off" data-code="${esc(a.code)}" inputmode="numeric" maxlength="2" value="${a.off}" aria-label="Percent off for #${esc(a.code)}"> % off</label><span data-was="${a.was}">${usd(a.was)} becomes ${usd(cutTo(a.was,a.off))}</span></li>`).join("")}
const cutTo=(w,o)=>o>0?Math.max(1,Math.floor(w*(100-o)/100+1e-9)):w;
document.addEventListener("input",e=>{if(e.target.name!=="off")return;const s=e.target.closest("li").querySelector("span"),o=Number(e.target.value);s.textContent=/^\d{1,2}$/.test(e.target.value)&&o<=80?`${usd(+s.dataset.was)} becomes ${usd(cutTo(+s.dataset.was,o))}`:"Use 0 to 80"});
document.addEventListener("submit",async e=>{if(e.target.id!=="saleForm")return;e.preventDefault();const b=e.target.querySelector("button"),A={};for(const i of e.target.querySelectorAll("[data-code]")){if(!/^\d{1,2}$/.test(i.value.trim())||+i.value>80)return toast("Use a percent from 0 to 80.");A[i.dataset.code]=+i.value}
 b.disabled=true;try{await call("PUT","/api/admin/sale",{on:e.target.elements.on.checked,accounts:A});toast(e.target.elements.on.checked?"Saved. The sale is on.":"Saved. The sale is off.");await sale()}catch(x){x.auth?leave(x.message):toast(x.message)}finally{b.disabled=false}});

/* ---------- promo codes: who gets what ---------- */
let promo=null;const cash=n=>"$"+Number(n).toLocaleString("en-US",{minimumFractionDigits:Math.round(n*100)%100?2:0,maximumFractionDigits:2});
async function codes(){try{promo=await call("GET","/api/admin/promo")}catch(e){$("codes").hidden=true;return}
 $("codes").hidden=false;const P=[...promo.people].sort((a,b)=>b.ready-a.ready||b.waiting-a.waiting),m=n=>cash(n);
 $("codeList").innerHTML=P.length?P.map(p=>{const S=promo.sales.filter(s=>s.partner_id===p.id&&s.state!=="off");return`<article class="acc pcode${p.ready>0?" due":""}"><div><b>${esc(p.code)}</b><p>${esc(p.email)}</p></div><div><b>${esc(p.method)}</b><p class="sel">${esc(p.payout)}</p></div><span class="cost">${m(p.ready)}</span><div class="do"><button type="button" class="chip" data-copyv="${esc(p.payout)}">Copy</button>${p.ready>0?`<button type="button" class="chip on" data-paid="${p.id}">I paid it</button>`:""}</div>${S.length?`<details><summary>${S.length} sale${S.length>1?"s":""}${p.waiting?`, ${m(p.waiting)} still waiting`:""}${p.paid?`, ${m(p.paid)} paid`:""}</summary><ul>${S.map(s=>`<li><span>${esc(s.what||"Account")}</span><i>${usd(s.amount)}</i><b>${m(s.share)}</b><em>${{ready:"To pay",waiting:"Order not finished",paid:"Paid"}[s.state]}</em>${s.state==="paid"?"<span></span>":`<button type="button" class="chip" data-dropsale="${s.id}">Remove</button>`}</li>`).join("")}</ul></details>`:""}</article>`}).join(""):'<p class="fine">Nobody has a code yet.</p>';
 $("codeCount").elements.n.value=promo.custom_before;$("countNow").textContent=`the site shows ${promo.custom_delivered}+, it adds every custom order you mark as delivered`}
async function codesDo(b,work){b.disabled=true;try{await work();await codes()}catch(x){x.auth?leave(x.message):toast(x.message)}finally{b.disabled=false}}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(b.id==="plusOne")codesDo(b,async()=>{await call("PUT","/api/admin/promo/custom-before",{custom:promo.custom_before+1});toast(`Counted. The site shows ${promo.custom_delivered+1}+ now.`)});
 else if(d.copyv)navigator.clipboard.writeText(d.copyv).then(()=>toast("Copied."),()=>toast(d.copyv));
 else if(d.paid){const p=promo.people.find(x=>x.id===+d.paid);if(b.dataset.sure!=="1"){b.dataset.sure="1";b.textContent=`Yes, ${cash(p.ready)} is sent`;return}codesDo(b,async()=>{await call("POST","/api/admin/promo/paid",{ids:promo.sales.filter(s=>s.partner_id===p.id&&s.state==="ready").map(s=>s.id)});toast(`${p.code}: marked as paid.`)})}
 else if(d.dropsale){if(b.dataset.sure!=="1"){b.dataset.sure="1";b.textContent="Sure?";return}codesDo(b,()=>call("DELETE","/api/admin/promo/sale/"+d.dropsale))}});
document.addEventListener("submit",e=>{const f=e.target,E=f.elements,b=f.querySelector&&f.querySelector("button[type=submit]");
 if(f.id==="codeSale"){e.preventDefault();const a=Number(E.amount.value.replace(/[$,\s]/g,""));if(!E.code.value.trim()||!(a>0))return toast("Write the code and the price.");codesDo(b,async()=>{const r=await call("POST","/api/admin/promo/sale",{code:E.code.value,amount:a,what:E.what.value});f.reset();toast(`${r.code} gets ${cash(r.share)}.`)})}
 if(f.id==="codeCount"){e.preventDefault();const n=E.n.value.trim();if(!/^\d+$/.test(n))return toast("Use only digits.");codesDo(b,async()=>{await call("PUT","/api/admin/promo/custom-before",{custom:Number(n)});toast("Saved.")})}});

/* ---------- add or edit ---------- */
const vid=l=>(String(l).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|live\/|embed\/|v\/))([\w-]{11})/i)||[])[1]||"";
const PLATS=["Any platform","PC","PlayStation","Xbox","Switch"];
/* reads a pasted Discord listing */
function read(t){
 const T=t.replace(/\r/g,"").replace(/<a?:\w+:\d+>/g,"").replace(/\*\*|__|~~|`/g,"").replace(/^[>\s]*#{1,3}\s+/gm,"").replace(/^[ \t]*[-*▪◦●►➤]\s+/gm,"• "),o={},num=m=>m?Number(m[1].replace(/[,\s]/g,"")):null,lines=T.split("\n").map(s=>s.trim());
 const head=lines.find(l=>/#\s?\d{3,6}\b/.test(l)&&!/predator|\bpred\b.*#|season/i.test(l.split(/#\s?\d{3,6}/)[0]));if(head){const m=head.match(/#\s?(\d{3,6})\s*[·|:–—-]*\s*(.*)/);o.num=m[1].padStart(4,"0");o.head=m[2].replace(/[\s·|–—-]*\$\s?[\d,.]+.*$/,"").trim()}
 o.price=num(T.match(/\$\s?([\d,]+)/)||T.match(/([\d,]+)\s?(?:\$|usd)/i));
 o.level=num(T.match(/level[^\d\n]{0,14}([\d,]+)/i)||T.match(/([\d,]+)\s+level/i));o.mythics=num(T.match(/mythics?\s*:\s*(\d+)/i)||T.match(/(\d+)\s*(?:x\s*)?mythics?/i));
 const v=T.match(/https?:\/\/\S*youtu\S+/i);if(v)o.video=v[0].replace(/[)>\]]+$/,"");
 const R=lines.filter(l=>/(season\s*\d+|\bS\d{1,2}\b).*(predator|\bpred\b|master)|(predator|\bpred\b|master).*(season\s*\d+|\bS\d{1,2}\b)/i.test(l)&&!/legendary|mythics?\b/i.test(l)&&l!==head).map(l=>l.replace(/^•\s*/,"").replace(/^(ranks?|ranked)\s*:?\s*/i,""));if(R.length)o.ranks=R.join(" · ").slice(0,480);
 const P=T.match(/^.*\b(?:platforms?|linkable)\b.*$/im),pt=P?P[0]:"";if(/all platforms|any platform/i.test(T))o.plat="Any platform";else if(pt){const L=[["PC",/\bpc\b|steam|\bea\b/i],["PlayStation",/psn|playstation|ps[45]/i],["Xbox",/xbox/i],["Switch",/switch|nintendo/i]].filter(x=>x[1].test(pt)).map(x=>x[0]);if(L.length)o.plat=L.join(", ")}
 o.details=T.split("\n").filter(l=>l.trim()!==head&&!/^\s*(?:price\s*:?\s*)?\$\s?[\d,.]+\s*(?:usd)?\s*$/i.test(l)&&!/^\s*(?:video\s*:?\s*)?https?:\/\/\S*youtu\S+\s*$/i.test(l)).filter(l=>!/^\s*(?:•\s*)?level\s*:?\s*[\d,]+\s*$/i.test(l)).map(s=>/^[A-Z][A-Z &+]{3,30}:?$/.test(s.trim())?"\n"+s.trim().replace(/:$/,""):s.trimEnd()).join("\n").replace(/\n{3,}/g,"\n\n").trim().slice(0,5000);
 return o}
function form(a){edit=a||null;const c=a?code(a):"",h=a?String(a.title).replace(/^#\d+\s*[·|–-]?\s*/,""):"",next=String(Math.max(0,...all.map(x=>Number(code(x))||0),0)+1).padStart(4,"0"),v=x=>esc(x??"");
 $("sheetIn").innerHTML=`<div class="sheet-top"><h2 id="sheetTitle">${a?"Edit #"+esc(c||a.id):"Add account"}</h2><button class="x" type="button" data-close="1" aria-label="Close">Close</button></div>
 <form class="f" id="form" novalidate>
 ${a?"":`<label><span>Paste the text from your Discord listing <small>it fills in the fields below</small></span><textarea id="paste" class="big" placeholder="#0036 · 3 MYTHICS • S30 PREDATOR"></textarea></label>`}
 <div class="three"><label>Number<input name="num" inputmode="numeric" maxlength="6" value="${v(a?c:next)}"></label><label>Price in USD<input name="price" inputmode="decimal" maxlength="9" value="${v(a&&a.price)}"></label><label>Level<input name="level" inputmode="numeric" maxlength="6" value="${v(a&&a.level)}"></label></div>
 <label>Headline<input name="head" maxlength="130" value="${v(h)}" placeholder="3 MYTHICS • S30 PREDATOR"></label>
 <div class="two"><label>Mythics<input name="mythics" inputmode="numeric" maxlength="3" value="${v(a&&a.mythics)}"></label><label>Works on<input name="platform" maxlength="200" list="plats" value="${v(a?a.platform:"Any platform")}"></label></div><datalist id="plats">${PLATS.map(p=>`<option value="${p}">`).join("")}</datalist>
 <label><span>Ranks <small>like Season 30 – Predator (#536)</small></span><input name="ranks" maxlength="500" value="${v(a&&a.ranks)}"></label>
 <label><span>YouTube video <small>the link behind your Video button, unlisted is fine</small></span><input name="video" inputmode="url" maxlength="300" value="${v(a&&a.showcase_url)}" placeholder="https://youtu.be/..."></label>
 <div class="pic"><span id="shot">${a&&a.image_url?`<img src="${esc(pic(a.image_url))}" alt="">`:'<span class="noimg" style="display:block"></span>'}</span><label><span>Listing GIF or picture <small>up to 25 MB</small></span><input name="file" type="file" accept=".gif,.png,.jpg,.jpeg,.webp"></label></div>
 <label><span>Details <small>groups like RANKED, MYTHICS, COLLECTION with • lines</small></span><textarea name="details" class="big" maxlength="5000">${v(a&&a.details)}</textarea></label>
 <p class="err" id="err" role="alert"></p><div class="acts"><button class="go" id="save" type="submit">${a?"Save changes":"Put it on the site"}</button></div></form>`;
 const s=$("sheet");if(!s.open)s.showModal();s.scrollTop=0}
function fill(t){const o=read(t),E=$("form").elements,put=(n,x)=>{if(x!==undefined&&x!==null&&x!=="")E[n].value=x};put("num",o.num);put("head",o.head);put("price",o.price);put("level",o.level);put("mythics",o.mythics);put("platform",o.plat);put("ranks",o.ranks);put("video",o.video);put("details",o.details)}
async function save(e){e.preventDefault();const E=$("form").elements,b=$("save"),err=$("err"),n=x=>E[x].value.replace(/[$,\s]/g,"");err.textContent="";document.querySelectorAll("#form [aria-invalid]").forEach(x=>x.removeAttribute("aria-invalid"));
 const bad=(x,t)=>{err.textContent=t;E[x].setAttribute("aria-invalid","true");E[x].focus()};
 const num=n("num").replace(/^#/,"");if(!/^\d{1,6}$/.test(num))return bad("num","Write the account number, like 0036.");const c=num.padStart(4,"0"),twin=all.find(a=>code(a)===c&&a!==edit);if(twin)return bad("num",`#${c} is already in the shop. Close this and press Edit on it, or use another number.`);
 if(E.head.value.trim().length<3)return bad("head","Write a headline.");if(!(Number(n("price"))>0))return bad("price","Write the price as a number.");for(const k of["level","mythics"])if(n(k)&&!/^\d+$/.test(n(k)))return bad(k,"Use only digits here.");
 const link=E.video.value.trim();if(link&&!vid(link))return bad("video","This is not a YouTube link. It should look like https://youtu.be/...");const file=E.file.files[0];if(file&&file.size>25*1048576)return bad("file","This file is over 25 MB.");
 const label=b.textContent;b.disabled=true;
 try{let img=edit?edit.image_url||"":"";if(file){b.textContent="Uploading";const f=new FormData;f.append("file",file);const d=await call("POST","/api/admin/upload",f);img=pic(d.url)}
  b.textContent="Saving";const o=body(edit||{},{title:`#${c} · ${E.head.value.trim()}`,price:Number(n("price")),level:n("level")?Number(n("level")):null,mythics:Number(n("mythics"))||0,ranks:E.ranks.value.trim(),platform:E.platform.value.trim(),details:E.details.value.trim(),image_url:img,showcase_url:link?"https://youtu.be/"+vid(link):""});
  await call(edit?"PUT":"POST","/api/admin/accounts"+(edit?"/"+edit.id:""),o);$("sheet").close();toast(edit?`#${c} saved.`:`#${c} is on your site now.`);await load()}
 catch(x){if(x.auth)leave(x.message);else err.textContent=x.message}finally{b.disabled=false;b.textContent=label}}

/* ---------- login ---------- */
function leave(t=""){key="";all=[];$("list").innerHTML="";$("plan").innerHTML="";$("sheetIn").innerHTML="";if($("sheet").open)$("sheet").close();$("desk").hidden=true;$("gate").hidden=false;$("out").hidden=true;$("pass").value="";$("loginErr").textContent=t}
$("login").addEventListener("submit",async e=>{e.preventDefault();const u=$("user").value.trim(),p=$("pass").value,b=$("loginGo");$("loginErr").textContent="";if(!u||!p){$("loginErr").textContent="Type both.";return}
 b.disabled=true;b.textContent="One moment";key=btoa(String.fromCharCode(...new TextEncoder().encode(u+":"+p)));
 try{await load();$("pass").value="";$("gate").hidden=true;$("desk").hidden=false;$("out").hidden=false}catch(x){key="";$("loginErr").textContent=x.message}finally{b.disabled=false;b.textContent="Log in"}});
$("out").addEventListener("click",()=>leave());
$("links").innerHTML=[["/admin","Account orders"],["/admin/custom-orders","Custom build requests"],["/admin/builder-bulk","Custom build prices"]].map(([p,t])=>`<a class="go quiet" href="${API+p}" target="_blank" rel="noopener noreferrer">${t}</a>`).join("");
$("add").addEventListener("click",()=>form(null));
document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;if(d.close)$("sheet").close();else if(b.id==="planGo")runPlan(b);else if(d.edit)form(all.find(a=>a.id===+d.edit));
 else if(d.state){const a=all.find(x=>x.id===+d.id);if(a.status===d.state)return;b.disabled=true;try{await call("PUT","/api/admin/accounts/"+a.id,body(a,{status:d.state}));toast(`#${code(a)||a.id}: ${STATE[d.state].toLowerCase()}.`);await load()}catch(x){b.disabled=false;x.auth?leave(x.message):toast(x.message)}}});
document.addEventListener("submit",e=>{if(e.target.id==="form")save(e)});
document.addEventListener("input",e=>{if(e.target.id==="paste")fill(e.target.value)});
document.addEventListener("change",e=>{if(e.target.name==="file"&&e.target.files[0]){const u=URL.createObjectURL(e.target.files[0]);$("shot").innerHTML=`<img src="${u}" alt="">`}});
})();
