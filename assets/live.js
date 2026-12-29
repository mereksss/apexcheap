/* The shop follows Discord: how many accounts were sold, the latest sales, and an account that is sold while you look at the page leaves it by itself. */
(()=>{"use strict";
const API="https://apexcheap-backend-production.up.railway.app/api/shop/live",$=x=>document.getElementById(x),esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),box=$("accounts"),head=box&&box.querySelector(".stock-head");if(!head)return;
const EV=60000;let rev=null,off=0,busy=false;
const tidy=t=>String(t||"Apex Legends account").replace(/[\u2022\u00b7|]+/g,",").replace(/\s+,/g,",").replace(/,\s*,/g,",").replace(/\s+/g," ").trim();
const day=s=>{if(!s)return"Sold";const d=new Date(String(s).replace(" ","T")+"Z");if(isNaN(d))return"Sold";const n=Math.floor((new Date().setHours(0,0,0,0)-new Date(d).setHours(0,0,0,0))/864e5);return n<=0?"Sold today":n===1?"Sold yesterday":"Sold "+d.toLocaleDateString("en-US",{month:"short",day:"numeric",...(d.getFullYear()!==new Date().getFullYear()?{year:"numeric"}:{})})};
function draw(d){let p=$("liveN");if(!d.sold){if(p)p.remove()}else{if(!p){p=document.createElement("p");p.id="liveN";p.className="live-n";head.append(p)}p.innerHTML=`<b>${d.sold}</b> account${d.sold>1?"s":""} sold so far`}
 let l=$("soldL");const L=(d.recent||[]).slice(0,5);if(L.length<3){if(l)l.remove();return}if(!l){l=document.createElement("div");l.id="soldL";l.className="sold-l";box.append(l)}
 const h=`<h3>Last sold</h3><ol>${L.map(s=>`<li><span>#${String(s.id).padStart(4,"0")}</span><b>${esc(tidy(s.title))}</b><i>$${Number(s.price).toLocaleString("en-US",{maximumFractionDigits:0})}</i><em>${day(s.sold_at)}</em></li>`).join("")}</ol>`;if(l.__h!==h)l.innerHTML=l.__h=h}
/* an account that you are looking at was sold: say so, and nobody pays for something that is gone */
function gone(ids){const m=$("accountModal");if(!m||!m.classList.contains("open"))return;const t=($("accountModalId")||{}).textContent||"",id=Number((t.match(/\d+/)||[])[0]);if(!id||ids.has(id))return;const b=$("accountModalBuy");if(!b||b.disabled)return;b.disabled=true;b.textContent="Sold";const n=document.createElement("p");n.className="gone-note";n.setAttribute("role","status");n.textContent="This account was just sold.";b.closest(".sp-buy").prepend(n);
 const clean=()=>{if(m.classList.contains("open")&&($("accountModalId")||{}).textContent===t)return;b.disabled=false;b.textContent="Buy account";n.remove();o.disconnect()},o=new MutationObserver(clean);o.observe(m,{attributes:true,attributeFilter:["class"]});if($("accountModalId"))o.observe($("accountModalId"),{childList:true,characterData:true,subtree:true})}
async function look(){if(busy||document.hidden||off>4)return;busy=true;try{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);let r;try{r=await fetch(API,{cache:"no-store",signal:c.signal})}finally{clearTimeout(t)}if(r.status===404){off=9;return}if(!r.ok)throw 0;const d=await r.json();off=0;draw(d);
  if(rev&&d.rev!==rev){const q=await fetch(API.replace("/shop/live","/accounts"),{cache:"no-store"});if(q.ok){const a=(await q.json()).accounts||[];gone(new Set(a.map(x=>Number(x.id))));const pay=$("checkoutModal");if(!document.body.classList.contains("modal-open")&&!(pay&&pay.classList.contains("open"))&&typeof renderLiveAccounts==="function"){const y=scrollY;renderLiveAccounts(a);if(Math.abs(scrollY-y)>2)scrollTo({top:y,behavior:"instant"});rev=d.rev}}}else rev=d.rev}
 catch(e){off++}finally{busy=false}}
setTimeout(look,1800);setInterval(look,EV);document.addEventListener("visibilitychange",()=>{if(!document.hidden)look()});
window.AC_LIVE={look};
})();
