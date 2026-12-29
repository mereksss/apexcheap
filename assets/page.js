/* The account and heirloom pages: the video opens in its place, and an account that was sold since the last publish says so. */
(()=>{"use strict";
addEventListener("click",e=>{const f=e.target.closest("a[data-film]");if(!f||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();
 const d=document.createElement("div");d.className="film";const i=document.createElement("iframe");i.src="https://www.youtube.com/embed/"+f.dataset.film+"?autoplay=1&rel=0&playsinline=1";i.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";i.allowFullscreen=true;i.title="Account video";d.append(i);f.replaceWith(d)});
const buy=document.getElementById("buy");if(!buy)return;
const code=(buy.getAttribute("href").match(/#(\d+)/)||[])[1];
fetch("https://apexcheap-backend-production.up.railway.app/api/accounts",{cache:"no-store"}).then(r=>r.ok?r.json():Promise.reject()).then(d=>{const l=Array.isArray(d)?d:d.accounts;if(!Array.isArray(l))return;
 const a=l.find(x=>(String(x.title||"").match(/#(\d{2,6})/)||[])[1]===code&&String(x.status||"available")==="available");
 if(!a){buy.textContent="Build one like it";buy.href="../custom-build.html";document.getElementById("say").textContent="This account is sold. You can see what it had below, or build a similar one.";return}
 const p=Number(a.price);if(p>0){const t="$"+p.toLocaleString("en-US",{minimumFractionDigits:p%1?2:0,maximumFractionDigits:2});buy.textContent="Buy for "+t;const dd=document.querySelector(".lead dd");if(dd)dd.textContent=t}
}).catch(()=>{})})();
