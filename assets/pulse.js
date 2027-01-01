/* Counts visits for the shop's own admin page. No cookies, nothing is stored on the visitor's device and nothing goes to anyone else.
   The owner's own browser is skipped once they logged in to the admin page there. */
(()=>{"use strict";
const API="https://apexcheap-backend-production.up.railway.app/api/pulse",me=()=>{try{return localStorage.getItem("ac_owner")==="1"}catch(e){return false}};
if(!/(^|\.)apexcheap\.com$|^mereksss\.github\.io$|^127\.0\.0\.1$/.test(location.hostname)||navigator.webdriver&&!window.__pulseTest||navigator.globalPrivacyControl||me()){window.PULSE=()=>{};return}
const q=new URLSearchParams(location.search),host=u=>{try{return new URL(u).hostname}catch(e){return""}},num=t=>(String(t||"").match(/#\s?(\d{2,6})/)||[])[1]||"";
const file=location.pathname.replace(/^\/apexcheap/,"").replace(/^\/|\.html$/g,"").replace(/(^|\/)index$/,"");
const page=!file?"Home":file==="custom-build"?"Custom build":file==="how-to-pay"?"How to pay":file==="accounts"?"All accounts":file==="custom-checkout"?"Private checkout":/^a\/\d+$/.test(file)?"Account #"+file.slice(2):/^heirlooms/.test(file)?"Heirloom page":"Other page";
const base={p:page,r:host(document.referrer),s:(q.get("from")||q.get("utm_source")||(q.has("fbclid")?"facebook":q.has("gclid")?"google":q.has("ttclid")?"tiktok":q.has("igsh")?"instagram":"")).slice(0,40),d:matchMedia("(pointer:coarse)").matches&&Math.min(screen.width,screen.height)<900?"phone":"computer",z:(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){return""}})()};
const was=new Map;
function tell(k,w=""){w=String(w).slice(0,60);const id=k+"|"+w,t=Date.now();if(k!=="ping"&&t-(was.get(id)||0)<15e3)return;was.set(id,t);const b=JSON.stringify({...base,k,w});
 try{if(navigator.sendBeacon&&navigator.sendBeacon(API,b))return}catch(e){}try{fetch(API,{method:"POST",body:b,keepalive:true,credentials:"omit"}).catch(()=>{})}catch(e){}}
window.PULSE=tell;
const begin=()=>{tell("view",page);if(/^a\/\d+$/.test(file))tell("open","#"+file.slice(2));setInterval(()=>{if(!document.hidden)tell("ping")},6e4)};
document.prerendering?document.addEventListener("prerenderingchange",begin,{once:true}):begin();
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-(was.get("ping|")||0)>6e4)tell("ping")});
/* links and buttons */
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a,button");if(!a)return;const h=a.href||"",d=a.dataset;
 if(/discord\.(gg|com)/.test(h))tell("discord");else if(/instagram\.com|tiktok\.com|youtube\.com\/@/.test(h))tell("social",/instagram/.test(h)?"Instagram":/tiktok/.test(h)?"TikTok":"YouTube");
 if(d.how)tell("guide",d.how);if(d.film)tell("video",page.startsWith("Account")?"#"+file.slice(2):"");if(/#promo$/.test(h))tell("promo")},true);
/* orders: looks only at the address and whether it worked, never at what was typed */
const old=window.fetch;window.fetch=function(u,o){const p=old.apply(this,arguments);try{const m=String(o&&o.method||"GET").toUpperCase(),s=typeof u==="string"?u:u&&u.url||"",x=m==="POST"&&(/\/api\/orders$/.test(s)?"pay":/\/api\/custom-orders\/pay$/.test(s)?"pay":/\/api\/custom-checkout\/order$/.test(s)?"pay":/\/api\/custom-orders$/.test(s)?"ask":/\/api\/orders\/payment-proof$/.test(s)?"paid":"");if(x)p.then(r=>{if(r.ok)tell(x,page==="Custom build"?"Custom build":page==="Private checkout"?"Custom build":now)},()=>{})}catch(e){}return p};
let now="";
/* the two windows on the front page */
addEventListener("load",()=>{const wrap=(n,f)=>{const g=window[n];if(typeof g==="function")window[n]=function(){const r=g.apply(this,arguments);try{f()}catch(e){}return r}};
 wrap("openAccountDetails",()=>{const c=(location.hash.match(/^#(\d{2,6})$/)||[])[1];if(c){now="#"+c;tell("open",now)}});
 wrap("openCheckout",()=>{const c=num((document.getElementById("checkoutListingName")||{}).textContent);if(c)now="#"+c;tell("buy",now)})});
})();
