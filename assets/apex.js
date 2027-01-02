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
/* the owner, 31 December 2026: every account works on every platform */
function runsOn(){return true}
const num=s=>{const m=String(s||"").match(/([\d,.]+)\s*([kKmM]?)/);return m?Number(m[1].replace(/,/g,""))*({k:1e3,m:1e6}[m[2].toLowerCase()]||1):0};
/* all kills of the account, not those of one Legend: "11,912 Total Kills" or "Career kills: 16,079" */
const allKills=a=>{const d=String(a.details||""),m=d.match(/([\d,]{3,}(?:\.\d+)?[km]?)\s+(?:total|career|lifetime)\s+kills/i)||d.match(/(?:total|career|lifetime)\s+kills\s*[:\u2013-]?\s*([\d,]{3,}(?:\.\d+)?[km]?)/i);return m?m[1]:""};
function kills(a){try{const n=num(allKills(a)||window.ac15ExtractStats(a).kills);return n<100?0:n}catch(e){return 0}}
/* stat trackers, read from the listing text */
function stats(a){let v={};try{v=window.ac15ExtractStats(a)}catch(e){}
 if(allKills(a))v={...v,kills:allKills(a)};const d=String(a.details||""),rankedKd=/ranked\s+k\s*\/\s*d/i.test(d);
 {const w=d.match(/career wins:?\s*([\d,]+)/i)||d.match(/([\d,]+)\s+career wins/i)||d.match(/([\d,]+)\s+ranked wins/i);if(w)v={...v,wins:w[1]}}
 /* "20 kills" and "4K damage" are badges, not a career */if(num(v.damage)<2e4&&!/(?:total|career|lifetime)\s+damage/i.test(d))v={...v,damage:""};if(num(v.kills)<100&&!/(?:total|career|lifetime)\s+kills/i.test(d))v={...v,kills:""};
 return[["level","Level",a.level],["mythics","Mythics",a.mythics],["kills","Career kills",v.kills],["damage","Career damage",v.damage],["wins",/ranked wins/i.test(d)&&!/career wins/i.test(d)?"Ranked wins":"Career wins",v.wins],["kd",rankedKd?"Ranked K/D":"Lifetime K/D",v.kd],["legendary","Legendary skins",v.legendary]]
 .map(([k,label,raw])=>({k,label,n:num(raw),text:/[km]$/i.test(String(raw||"").trim())?String(raw).trim().toUpperCase():num(raw).toLocaleString("en-US")})).filter(x=>x.n>0).map(x=>({...x,share:top[x.k]?Math.min(1,x.n/top[x.k]):1,best:list0>2&&top[x.k]===x.n}))}
let top={},list0=0;
/* level and mythics always, then whatever this account is strongest at compared with the rest of the shop */
function trackers(a,n){const s=stats(a),fixed=s.filter(x=>x.k==="level"||x.k==="mythics"),rest=s.filter(x=>!fixed.includes(x)).sort((p,q)=>q.share-p.share);return[...fixed,...rest].slice(0,n)}
const works=a=>[["pc","PC"],["playstation","PlayStation"],["xbox","Xbox"],["switch","Switch"]].map(([k,t])=>({t,ok:runsOn(a,k)}));
function similar(a,groups,n){const mine=groups(a),pred=x=>Object.values(seasons(x)).filter(s=>s.kind==="predator").length;
 return all.filter(b=>b.id!==a.id).map(b=>({b,s:groups(b).filter(g=>mine.includes(g)).length*2+(Math.sign(pred(a))===Math.sign(pred(b))?1:0)-Math.abs(Math.log(Number(b.price||1)/Number(a.price||1)))*2.2})).sort((p,q)=>q.s-p.s).slice(0,n).map(o=>o.b)}
let all=[],best={};
function load(list){all=list;best={};list0=list.length;top={};for(const a of list)for(const x of stats(a))top[x.k]=Math.max(top[x.k]||0,x.n);if(list.length<3)return;
 const lead=(f,label)=>{const v=[...list].map(a=>[f(a),a]).sort((p,q)=>q[0]-p[0]);if(v[0][0]>0&&v[0][0]>v[1][0])(best[v[0][1].id]=best[v[0][1].id]||[]).push(label)};
 lead(a=>Number(a.mythics||0),"Most mythics in the shop");lead(kills,"Most kills in the shop");
 lead(a=>Object.values(seasons(a)).filter(s=>s.kind==="predator").length,"Most Predator seasons in the shop");
 lead(a=>Object.values(seasons(a)).length,"Longest ranked record in the shop");
 lead(a=>1e5-Math.min(1e5,...Object.values(seasons(a)).map(s=>s.place||1e5)),"Highest Predator place");
 lead(a=>1e6-Number(a.price||1e6),"Lowest price in the shop");
}
/* read from the account's own showcase video, because the listing text names only some of it */
const SHOWN={
"0035":"Octane's Prototype|Butterfly Knife|Hope's Dawn|Hope's Dusk|Winter's Bane|Raven's Bite|Belva Bruisers|Boxing Gloves|Gravity Maw|Strongest Link|Showstoppers|Garra de Alanza|Shock Sticks|Sky Piercer|Raptor's Claw|Void Disruption|Apex Mecha|Apex Voidshifter|Apex Riptide|Apex Hunter|Apex Corruptor|Apex Adonis",
"0037":"Gravity Maw|Cobalt Katar|Molten Katar 4/5|Top Tier|Wrath of Fenrir|Laser Eviscerator|Buzz Kill|Winter Soul|Heart of the Divine|Grace of Odin|Cosmic Cannon|7th Heaven Skirmisher Wraith","0036":"Hope's Dusk|Bound in Bone",
"0034":"Cold Steel|Suzaku|Afterparty","0033":"Gravity Maw|Top Tier|Grace of Odin","0032":"150 shards|Heart of the Divine|Heart of Brimstone","0031":"Hope's Dusk|Blinding Light|Headliner",
"0030":"Raptor's Claw|Hope's Dawn","0028":"Raptor's Claw|Void Disruption|Draconis|Buzz Kill|Kill Joy",
"0027":"Strongest Link|Hope's Dusk|Butterfly Knife|Winter's Bane|Gravity Maw|Garra de Alanza|Problem Solver|Cold Steel|Boxing Gloves|Shock Sticks|Raptor's Claw|Void Disruption|Apex Voidsnake|Heart of Brimstone|Laser Eviscerator|Overheat|Wrath of Fenrir|Kill Joy",
"0025":"Hope's Dawn|Mystic Coil|Top Tier|Wrath of Fenrir|Cosmic Cannon|Dream Machine|Polished Piercer|Winter Soul",
"0024":"Gravity Maw|Raptor's Claw|Void Disruption|Overheat|Radiance Burst|Wrath of Fenrir|Torch Bearer|Heart of the Divine|Dream Machine|Polished Piercer|Scream Machine",
"0023":"Suzaku|Raven's Bite|Energy Reader|Hope's Dawn|Hope's Dusk|Raptor's Claw|Garra de Alanza|Dead Man's Curve|Showstoppers|Shock Sticks|Problem Solver|Apex Voidshifter|Apex Icon|Winter Soul|Laser Eviscerator|Headliner|Fortune Hunter|Cosmic Cannon|Heat Sink"};
/* owned, but there is no clean picture of exactly this version, so it is only named */
const NAMED={"0037":["Bleached Bone Revenant","Heartbeat Harmonizer Valkyrie","Brood Mother Horizon","Alabaster Titan Lifeline","La Catrina Bangalore","Bear-iccade Rampart"],"0035":["Power Sword (full set)","Serpent's Sting (full set)","5 Katar sets complete"],"0033":["Molten Katar","Cobalt Katar"],"0030":["Power Sword (full set)"],"0028":["Gladius Katar (full set)","Cobalt Katar","Frozen Claw","Fluorescent Claw"],"0027":["Power Sword (4/5 set)"],"0025":["Neon Claw","Fluorescent Claw"]};
/* the text says Raptor's Claw, but it is another color than the picture */
const NOT={"0025":["raptor"]};
/* the skins in the account's own video, as item pictures */
const KIND={H:"mythic melee",R:"reactive skin",L:"legendary skin",M18:"mythic weapon, full 18 of 18 set",P3:"prestige skin, level 3"};
function skins(a){const c=code(a);return((window.AC_SKINS||{})[c]||[]).map(k=>({src:`./assets/skins/${c}-${k[0]}.webp?v=240`,label:k[1],on:k[2],sort:k[3][0],kind:KIND[k[3]]||"skin",w:k[4],hh:k[5],ang:k[6],s:k[7],id:"skin",group:k[3]==="H"?"universal":"",shot:true}))}
/* a battle pass played to the end holds its reactive skins, so they are on the account even when the text only says "S9 – Maxed" */
function passSkins(a){const P=window.AC_PASS||{},out=[];let on=false;for(const l of String(a.details||"").split("\n")){if(/battle ?pass/i.test(l))on=true;else if(/^[A-Z][A-Z &/+]{2,28}$/.test(l.trim()))on=false;if(on&&/\bmax(?:ed)?\b|\b(?:level|lvl) ?1[1-9]\d\b/i.test(l)&&!/not max/i.test(l))for(const m of l.matchAll(/\bS(?:eason )?(\d{1,2})\b/gi))out.push(...(P[Number(m[1])]||[]))}return out}
const code=a=>(String(a.title).match(/#(\d{2,6})/)||[])[1]||"";
/* the listing's own video: its video field, a link in its text, or the list made by ADD_VIDEO.bat */
const video=a=>{const V=window.MOVES&&MOVES.video;if(!V)return null;return V(a.showcase_url)||V((String(a.details||"").match(/https?:\/\/\S*youtu\S+/i)||[])[0])||V((window.AC_VIDEOS||{})[code(a)])};
return{video,skins,shown:a=>[SHOWN[code(a)]?SHOWN[code(a)].split("|").join("\n"):"",...passSkins(a)].join("\n"),named:a=>[...(NAMED[code(a)]||[]),...section(a,"SKINS").split("\n").map(l=>l.replace(/^[\s•*-]+/,"").trim()).filter(l=>/ [–-] /.test(l)&&l.length<60&&!/\d{3}/.test(l.replace(/r-?301/i,""))).map(l=>l.split(/ [–-] /).reverse().join(" "))],not:a=>NOT[code(a)]||[],stats,trackers,works,similar,section,NAMES,badge,seasons,runsOn,kills,load,leads:id=>best[id]||[],list:()=>all};
})();
