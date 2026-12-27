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
const head=p=>{const o=of(p),u=p&&p.type!=="skrill"&&US[p.currency];return`<div class="pk-h">${o.logo}<b>${o.name}</b></div>${u?`<p class="pk-us"><b>No crypto yet?</b> In the US, ${u} The app may ask you to verify your ID first.</p>`:""}`};
window.PAY={html,read,miss,of,head,CLOSED:"PayPal is closed. Message us on Discord and we give you another way to pay this order."}})();
