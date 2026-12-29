/* How the buyer pays: the same choices, in the same order, as the Buy Account button on Discord.
   The addresses themselves always come from the shop's server together with the order. */
(()=>{"use strict";
const L=(f,s=30)=>`<img src="./assets/pay/${f}" alt="" width="${s}" height="${s}">`;
const COIN=[["BTC","Bitcoin"],["ETH","Ethereum"],["LTC","Litecoin"],["SOL","Solana"],["USDC","USDC"],["USDT","USDT"]];
const CHAIN={ETH:["Ethereum","eth"],BSC:["BSC","bsc"],SOL:["Solana","sol"],TRON:["Tron","tron"],POLYGON:["Polygon","polygon"]};
const NET={USDC:["ETH","BSC","SOL"],USDT:["ETH","BSC","SOL","TRON","POLYGON"]};
const LOGO={Ethereum:"eth",BSC:"bsc",Solana:"sol",Tron:"tron",Polygon:"polygon"};
const tile=(name,v,on,inner,c="")=>`<label class="pk-o ${c}"><input type="radio" name="${name}" value="${v}"${on?" checked":""}><span>${inner}</span></label>`;
const nets=(coin,key)=>`<p class="pk-t">${coin} network</p><div class="pk-n">${NET[coin].map(n=>tile("pk-net",n,key===coin+"_"+n,L(CHAIN[n][1]+".svg",24)+CHAIN[n][0])).join("")}</div>`;
function html(s={}){const m=s.method==="skrill"?"skrill":"crypto",key=s.coin||"",coin=key.split("_")[0];
 return`<div class="pk"><div class="pk-m" role="radiogroup" aria-label="Payment method">${tile("pk-method","crypto",m==="crypto",`<i class="pk-s">${L("btc.svg",34)}${L("eth.svg",34)}${L("usdt.svg",34)}</i>Crypto`)}${tile("pk-method","skrill",m==="skrill",L("skrill.webp",42)+"Skrill")}</div>
 <div class="pk-c"${m==="crypto"?"":" hidden"}><p class="pk-t">Coin</p><div class="pk-g" role="radiogroup" aria-label="Coin">${COIN.map(([k,t])=>tile("pk-coin",k,k===coin,L(k.toLowerCase()+".svg")+t)).join("")}</div><div class="pk-w" role="radiogroup" aria-label="Network">${NET[coin]?nets(coin,key):""}</div></div></div>`}
const val=(r,n)=>{const i=r.querySelector(`input[name=${n}]:checked`);return i?i.value:""};
function read(root){const r=root.querySelector(".pk")||root;if(val(r,"pk-method")==="skrill")return{method:"skrill",coin:""};const c=val(r,"pk-coin"),n=val(r,"pk-net");return{method:"crypto",coin:NET[c]?(n?c+"_"+n:""):c,half:NET[c]&&!n?c:""}}
/* "" when the choice is complete, otherwise what is still missing */
function miss(root){const s=read(root);if(s.method==="skrill"||s.coin)return"";const w=root.querySelector(s.half?"[name=pk-net]":"[name=pk-coin]");if(w)w.focus();return s.half?`Choose the network for ${s.half}.`:"Choose a coin."}
document.addEventListener("change",e=>{const i=e.target,r=i.closest&&i.closest(".pk");if(!r)return;if(i.name==="pk-method")r.querySelector(".pk-c").hidden=i.value!=="crypto";if(i.name==="pk-coin")r.querySelector(".pk-w").innerHTML=NET[i.value]?nets(i.value,""):""});
/* what the order screen shows */
function of(p={}){const k=p.type==="skrill",coin=String(p.currency||""),c=COIN.find(x=>x[0]===coin),net=p.network||"",two=!!NET[coin];
 return{closed:p.type==="paypal",skrill:k,unit:k||!coin?"":" in "+coin,name:k?"Skrill":(c?c[1]:coin)+(two&&net?" on "+net:""),to:k?p.recipient:p.address,toLabel:k?"Send to this Skrill account":`Send ${coin||"the payment"} to this address`,
  logo:k?L("skrill.webp",40):c?`<i class="pk-d">${L(coin.toLowerCase()+".svg",40)}${two&&LOGO[net]?L(LOGO[net]+".svg",20):""}</i>`:"",
  proof:k?"Skrill transaction ID, from your Skrill history":"transaction hash",ask:k?"Paste the transaction ID from your Skrill history so we can find your payment.":"Paste the transaction hash so we can find your payment.",
  note:k?"Send the exact amount in US dollars. After you paid, paste the transaction ID below.":two?`Send ${coin} only on the ${net} network. Coins sent on another network are lost.`:`Send only ${c?c[1]:coin} to this address. Other coins sent there are lost.`}}
/* where a buyer in the United States gets the coin without an exchange */
const US={BTC:"Cash App and Venmo both sell Bitcoin and can send it to the address below.",ETH:"Venmo sells Ethereum and can send it to the address below.",LTC:"Venmo sells Litecoin and can send it to the address below."};
/* the amount in the coin itself, at the price of this minute, with a code to scan. Without a live price the dollar amount stays as it was */
const DIG={BTC:6,ETH:5,LTC:4,SOL:4,USDC:2,USDT:2},URI={BTC:"bitcoin",LTC:"litecoin"};let qrJs=null;
const qr=()=>qrJs||(qrJs=new Promise((ok,no)=>{if(window.AC_QR)return ok();const s=document.createElement("script");s.src="./assets/qr.js?v=430";s.onload=()=>ok();s.onerror=()=>{qrJs=null;no()};document.head.append(s)}));
if(window.customElements&&!customElements.get("ac-coin"))customElements.define("ac-coin",class extends HTMLElement{
 connectedCallback(){if(this.t)return;this.usd=Number(this.getAttribute("usd"));this.coin=this.getAttribute("coin");this.to=this.getAttribute("to");if(!(this.usd>0)||!DIG[this.coin]||!this.to)return;
  this.innerHTML=`<div class="cn-q" role="img" aria-label="Code to scan with your wallet app"></div><div class="cn-a"><small>Send this amount</small><b></b><p></p><div><button type="button" class="chip">Copy amount</button><a class="chip" hidden>Open in your wallet</a></div></div>`;
  const b=this.querySelector("button");b.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(this.n)}catch(e){ok=false}b.textContent=ok?"Copied":this.n;clearTimeout(this.c);this.c=setTimeout(()=>b.textContent="Copy amount",1600)};this.tick();this.t=setInterval(()=>document.hidden||this.tick(),6e4)}
 disconnectedCallback(){clearInterval(this.t);this.t=0}
 async tick(){let rate=0;const flat=/^USD[CT]$/.test(this.coin);if(flat)rate=1;else try{const c=new AbortController(),t=setTimeout(()=>c.abort(),9000),r=await fetch("https://api.coinbase.com/v2/exchange-rates?currency="+this.coin,{signal:c.signal,cache:"no-store"});clearTimeout(t);rate=Number((await r.json()).data.rates.USD)}catch(e){}
  if(rate>0){const k=10**DIG[this.coin];this.n=(Math.ceil(this.usd/rate*k-1e-6)/k).toFixed(DIG[this.coin]);this.at=Date.now()}
  if(!this.n){this.hidden=true;return}this.hidden=false;const old=Date.now()-this.at>3e5,usd="$"+this.usd.toLocaleString("en-US",{minimumFractionDigits:this.usd%1?2:0,maximumFractionDigits:2}),u=URI[this.coin],code=u?`${u}:${this.to}?amount=${this.n}`:this.to;
  this.querySelector("b").textContent=`${this.n} ${this.coin}`;this.querySelector("p").textContent=flat?`${usd}. Your app may add a network fee on top.`:`${usd} at ${old?"the last price we got":"the live price"}, ${new Date(this.at).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}. Your app may add a network fee on top.`;
  const l=this.querySelector("a");l.hidden=!u;if(u)l.href=code;
  if(this.code!==code){this.code=code;try{await qr();const q=window.AC_QR(code);this.querySelector(".cn-q").innerHTML=`<svg viewBox="-4 -4 ${q.n+8} ${q.n+8}" shape-rendering="crispEdges"><path fill="#fff" d="M-4 -4h${q.n+8}v${q.n+8}h-${q.n+8}z"/><path fill="#0b0f18" d="${q.d}"/></svg><span>${u?"Scan to pay":"Scan the address"}</span>`}catch(e){this.querySelector(".cn-q").remove()}}}
});
const head=p=>{const o=of(p),u=p&&p.type!=="skrill"&&US[p.currency];return`<div class="pk-h">${o.logo}<b>${o.name}</b></div>${u?`<p class="pk-us"><b>No crypto yet?</b> In the US, ${u} The app may ask you to verify your ID first.</p>`:""}${p&&!o.skrill&&!o.closed&&o.to&&Number(p.amount_usd)>0?`<ac-coin usd="${Number(p.amount_usd)}" coin="${String(p.currency).replace(/\W/g,"")}" to="${String(o.to).replace(/[^\w]/g,"")}"></ac-coin>`:""}`};
window.PAY={html,read,miss,of,head,CLOSED:"PayPal is closed. Message us on Discord and we give you another way to pay this order."}})();
