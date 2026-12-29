/* The shop follows Discord: how many accounts were sold, the latest sales, and an account that is sold while you look at the page leaves it by itself. */
(()=>{"use strict";
const API="https://apexcheap-backend-production.up.railway.app/api/shop/live",$=x=>document.getElementById(x),esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),box=$("accounts"),head=box&&box.querySelector(".stock-head");
/* the shop's own numbers: custom orders marked as delivered, completed sales on the Discord dashboard, and what is for sale now. They count up once, when you first see them */
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches,shown=new WeakMap();
const up=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;up.unobserve(e.target);e.target.querySelectorAll("[data-n]").forEach(roll)}),{threshold:.35});
function roll(b){const to=Number(b.dataset.n),from=shown.get(b)||0;shown.set(b,to);const put=n=>b.textContent=n+(b.dataset.plus||"");if(calm||from===to)return put(to);const t0=performance.now(),d=from?700:1300;(function f(t){const q=Math.min(1,Math.max(0,(t-t0)/d)),e=1-Math.pow(1-q,4);put(Math.round(from+(to-from)*e));if(q<1&&Number(b.dataset.n)===to)requestAnimationFrame(f)})(t0)}
function proof(d){document.querySelectorAll(".proof").forEach(p=>{const big=p.classList.contains("band"),C=[];
 if(d.custom>0)C.push(["custom",d.custom,"+","Custom orders delivered","Built to order and handed over","./custom-build.html","Build yours"]);
 if(d.sold>0)C.push(["sold",d.sold,"",`Account${d.sold>1?"s":""} sold`,"Completed on our Discord","#soldL","See the last ones"]);
 if(big&&d.active>0)C.push(["now",d.active,"","For sale right now","Updated every minute","#stockTitle","Look at them"]);
 const k=C.map(c=>c[0]).join();if(p.__k!==k){p.__k=k;p.hidden=!C.length;p.innerHTML=C.map(c=>big?`<a class="pf pf-${c[0]}" href="${c[5]}"><b data-n="${c[1]}" data-plus="${c[2]}">${c[1]}${c[2]}</b><span>${c[3]}</span><small>${c[4]}</small><em>${c[6]}</em></a>`:`<span class="pf pf-${c[0]}"><b data-n="${c[1]}" data-plus="${c[2]}">${c[1]}${c[2]}</b><span>${c[3]}</span></span>`).join("");up.observe(p)}
 else C.forEach(c=>{const b=p.querySelector(`.pf-${c[0]} b`);if(b&&Number(b.dataset.n)!==c[1]){b.dataset.n=c[1];if(shown.has(b))roll(b);else b.textContent=c[1]+c[2]}})})}
if(!head){if(!document.querySelector(".proof"))return;let bad=0;const go=async()=>{if(document.hidden||bad>4)return;try{const r=await fetch(API,{cache:"no-store"});if(!r.ok)throw 0;proof(await r.json());bad=0}catch(e){bad++}};go();setInterval(go,60000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)go()});return}
const EV=60000;let rev=null,off=0,busy=false;
const tidy=t=>String(t||"Apex Legends account").replace(/[\u2022\u00b7|]+/g,",").replace(/\s+,/g,",").replace(/,\s*,/g,",").replace(/\s+/g," ").trim();
const day=s=>{if(!s)return"Sold";const d=new Date(String(s).replace(" ","T")+"Z");if(isNaN(d))return"Sold";const n=Math.floor((new Date().setHours(0,0,0,0)-new Date(d).setHours(0,0,0,0))/864e5);return n<=0?"Sold today":n===1?"Sold yesterday":"Sold "+d.toLocaleDateString("en-US",{month:"short",day:"numeric",...(d.getFullYear()!==new Date().getFullYear()?{year:"numeric"}:{})})};
function draw(d){
 let l=$("soldL");const L=(d.recent||[]).slice(0,5);if(L.length<3){if(l)l.remove();return}if(!l){l=document.createElement("div");l.id="soldL";l.className="sold-l";box.append(l)}
 const h=`<h3>Last sold</h3><ol>${L.map(s=>`<li><span>#${String(s.id).padStart(4,"0")}</span><b>${esc(tidy(s.title))}</b><i>$${Number(s.price).toLocaleString("en-US",{maximumFractionDigits:0})}</i><em>${day(s.sold_at)}</em></li>`).join("")}</ol>`;if(l.__h!==h)l.innerHTML=l.__h=h}
/* an account that you are looking at was sold: say so, and nobody pays for something that is gone */
function gone(ids){const m=$("accountModal");if(!m||!m.classList.contains("open"))return;const t=($("accountModalId")||{}).textContent||"",id=Number((t.match(/\d+/)||[])[0]);if(!id||ids.has(id))return;const b=$("accountModalBuy");if(!b||b.disabled)return;b.disabled=true;b.textContent="Sold";const n=document.createElement("p");n.className="gone-note";n.setAttribute("role","status");n.textContent="This account was just sold.";b.closest(".sp-buy").prepend(n);
 const clean=()=>{if(m.classList.contains("open")&&($("accountModalId")||{}).textContent===t)return;b.disabled=false;b.textContent="Buy account";n.remove();o.disconnect()},o=new MutationObserver(clean);o.observe(m,{attributes:true,attributeFilter:["class"]});if($("accountModalId"))o.observe($("accountModalId"),{childList:true,characterData:true,subtree:true})}
async function look(){if(busy||document.hidden||off>4)return;busy=true;try{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);let r;try{r=await fetch(API,{cache:"no-store",signal:c.signal})}finally{clearTimeout(t)}if(r.status===404){off=9;return}if(!r.ok)throw 0;const d=await r.json();off=0;draw(d);proof(d);
  if(rev&&d.rev!==rev){const q=await fetch(API.replace("/shop/live","/accounts"),{cache:"no-store"});if(q.ok){const a=(await q.json()).accounts||[];gone(new Set(a.map(x=>Number(x.id))));const pay=$("checkoutModal");if(!document.body.classList.contains("modal-open")&&!(pay&&pay.classList.contains("open"))&&typeof renderLiveAccounts==="function"){const y=scrollY;renderLiveAccounts(a);if(Math.abs(scrollY-y)>2)scrollTo({top:y,behavior:"instant"});rev=d.rev}}}else rev=d.rev}
 catch(e){off++}finally{busy=false}}
setTimeout(look,1800);setInterval(look,EV);document.addEventListener("visibilitychange",()=>{if(!document.hidden)look()});
window.AC_LIVE={look};
})();
