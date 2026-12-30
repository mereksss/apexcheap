/* The account and heirloom pages: the video opens in its place, and an account that was sold since the last publish says so. */
(()=>{"use strict";
addEventListener("click",e=>{const f=e.target.closest("a[data-film]");if(!f||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();
 const d=document.createElement("div");d.className="film";const i=document.createElement("iframe");i.src="https://www.youtube.com/embed/"+f.dataset.film+"?autoplay=1&rel=0&playsinline=1";i.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";i.allowFullscreen=true;i.title="Account video";d.append(i);f.replaceWith(d)});
const API="https://apexcheap-backend-production.up.railway.app",buy=document.getElementById("buy"),rows=[...document.querySelectorAll('.rows a[href*="a/"]')],num=t=>(String(t||"").match(/#(\d{2,6})/)||[])[1],usd=p=>"$"+Number(p).toLocaleString("en-US",{maximumFractionDigits:2});
fetch(API+"/api/accounts",{cache:"no-store"}).then(r=>r.ok?r.json():Promise.reject()).then(d=>{const l=Array.isArray(d)?d:d.accounts;if(!Array.isArray(l))return;const by=new Map(l.filter(a=>String(a.status||"available")==="available").map(a=>[num(a.title),a]));
 const show=(e,a)=>{e.textContent="";if(a.was>a.price){const s=document.createElement("s");s.textContent=usd(a.was);e.append(s)}e.append(usd(a.price))};
 for(const r of rows){const a=by.get((r.getAttribute("href").match(/a\/(\d+)\.html/)||[])[1]);if(a)show(r.querySelector("strong"),a)}
 if(d.sale&&d.sale.on){const b=document.createElement("a"),up=/\/(a|heirlooms)\//.test(location.pathname)?"../":"./";b.className="drop";b.href=up+"index.html#newyear";b.textContent="New Year drop: 20% to 60% off everything until January 1";document.body.prepend(b);
  document.querySelectorAll(".looms p").forEach(p=>{const n=document.createElement("b");n.textContent=" The New Year price is lower, open the build to see it.";p.append(n)})}
 if(!buy)return;const a=by.get(num(buy.getAttribute("href")));
 if(!a){buy.textContent="Build one like it";buy.href="../custom-build.html";document.getElementById("say").textContent="This account is sold. You can see what it had below, or build a similar one.";return}
 if(a.price>0){buy.textContent="Buy for "+usd(a.price);const dd=document.querySelector(".lead dd");if(dd)show(dd,a)}
}).catch(()=>{})})();
