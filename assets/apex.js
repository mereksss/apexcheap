/* Reads each listing the way an Apex player would: ranked seasons, placements, platforms, and what it leads the shop in. */
window.APEX=(()=>{
"use strict";
const NAMES=["","Wild Frontier","Battle Charge","Meltdown","Assimilation","Fortune's Favor","Boosted","Ascension","Mayhem","Legacy","Emergence","Escape","Defiance","Saviors","Hunted","Eclipse","Revelry","Arsenal","Resurrection","Ignite","Breakout","Upheaval","Shockwave","From the Rift","Takeover","Prodigy","Showdown","Amped","Breach","Overclocked","Marked","Cipher"];
const badge=(kind,n)=>"./studio-art/"+(n>=(kind==="predator"?2:4)&&n<=23?`badge-you-re-tiering-me-apart-${kind==="predator"?"apex-predator":"master"}-rs${n}.webp`:kind==="predator"?"ranked-tier7-apex-predator.webp":"ranked-tier6-master.webp");
/* the lines under a heading such as RANKED or MYTHICS */
function section(a,name){const l=String(a.details||"").split(/\r?\n/),i=l.findIndex(x=>x.trim().toUpperCase().startsWith(name));if(i<0)return"";let j=i+1;while(j<l.length&&l[j].trim())j++;return l.slice(i+1,j).join("\n")}
/* {27:{kind:"predator",place:489}, 17:{kind:"master"}} */
function seasons(a){
 const out={},ranked=section(a,"RANKED");
 const read=text=>{for(const line of text.split(/\n/))for(const part of line.split("·")){
  const pred=/predator|\bpred\b/i.test(part),mast=/\bmasters?\b/i.test(part);if(!pred&&!mast)continue;
  const kind=pred?"predator":"master",src=part.replace(/\([^)#]*\)/g,"").replace(/split\s*\d/gi,"");
  const heads=[...src.matchAll(/(?:\bseasons?\s*|\bS)(\d{1,2}(?:\s*(?:,|&|and)\s*(?:season\s*)?\d{1,2})*)(?:[^#,&\d]*\(?#\s*([\d,]+))?/gi)];
  for(const m of heads)for(const n of m[1].match(/\d{1,2}/g)){const s=Number(n);if(s<1||s>60)continue;const had=out[s];if(!had||had.kind==="master"&&kind==="predator"||!had.place&&m[2])out[s]={kind:had&&had.kind==="predator"?"predator":kind,place:m[2]?Number(m[2].replace(/,/g,"")):had&&had.place||0}}
 }};
 read(ranked);read(String(a.ranks||""));if(!Object.keys(out).length)read(String(a.title||""));
 return out;
}
const PLAT={pc:/\bpc\b|\bea\b|steam/i,playstation:/psn|playstation|ps[45]/i,xbox:/xbox/i,switch:/switch|nintendo/i};
function runsOn(a,p){if(!p)return true;const t=String(a.platform||"");if(!t||/any/i.test(t))return true;return t.split(/·|,/).some(x=>PLAT[p].test(x)&&!/not\s+link/i.test(x))}
const num=s=>{const m=String(s||"").match(/([\d,.]+)\s*([kKmM]?)/);return m?Number(m[1].replace(/,/g,""))*({k:1e3,m:1e6}[m[2].toLowerCase()]||1):0};
function kills(a){try{return num(window.ac15ExtractStats(a).kills)}catch(e){return 0}}
let all=[],best={};
function load(list){all=list;best={};if(list.length<3)return;
 const top=(f,label)=>{const v=[...list].map(a=>[f(a),a]).sort((p,q)=>q[0]-p[0]);if(v[0][0]>0&&v[0][0]>v[1][0])(best[v[0][1].id]=best[v[0][1].id]||[]).push(label)};
 top(a=>Number(a.mythics||0),"Most mythics in the shop");top(kills,"Most kills in the shop");
 top(a=>Object.values(seasons(a)).filter(s=>s.kind==="predator").length,"Most Predator seasons in the shop");
 top(a=>Object.values(seasons(a)).length,"Longest ranked record in the shop");
 top(a=>1e5-Math.min(1e5,...Object.values(seasons(a)).map(s=>s.place||1e5)),"Highest Predator placement in the shop");
 top(a=>1e6-Number(a.price||1e6),"Lowest price in the shop");
}
return{section,NAMES,badge,seasons,runsOn,kills,load,leads:id=>best[id]||[],list:()=>all};
})();
