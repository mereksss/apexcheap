/* A picture of the build to share: the same Legend, map and items as on the stage, drawn at 1080 x 1350. */
window.AC_CARD=(()=>{"use strict";
const W=1080,H=1350,load=s=>new Promise(ok=>{if(!s)return ok(null);const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=s});
/* condensed heavy type; browsers without fontStretch in canvas get the same shape by squeezing */
const soft="fontStretch"in CanvasRenderingContext2D.prototype;
function type(g,t,x,y,size,o={}){const {fill="#fff",w=900,st="extra-condensed",sq=.72,max=0,right=0}=o;g.save();g.font=`${w} ${size}px Archivo, sans-serif`;let k=1;if(soft){g.fontStretch=st}else if(st!=="normal")k=sq;g.letterSpacing=st==="normal"?"0px":"-1px";let m=g.measureText(t).width*k;if(max&&m>max){k*=max/m;m=max}g.translate(right?x-m:x,y);g.scale(k,1);g.fillStyle=fill;g.fillText(t,0,0);g.restore();return m}
function fit(g,im,x,y,w,h,rot=0,glow=""){if(!im)return;const k=Math.min(w/im.naturalWidth,h/im.naturalHeight),a=im.naturalWidth*k,b=im.naturalHeight*k;g.save();g.translate(x,y);g.rotate(rot);g.shadowColor=glow||"rgba(5,7,12,.7)";g.shadowBlur=glow?46:34;g.shadowOffsetY=glow?0:20;g.drawImage(im,-a/2,-b/2,a,b);g.restore()}
const cutp=(g,x,y,w,h,c)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x+w-c,y);g.lineTo(x+w,y+c);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.closePath()};
/* d: {map, leg, pres, face, title:[..], rank, items:[{src,name,by}], more, price, ranks:[src], logo} */
async function make(d){
 try{await Promise.all([document.fonts.load("900 100px Archivo"),document.fonts.load("600 30px Archivo")])}catch(e){}
 const [map,leg,logo,...pics]=await Promise.all([load(d.map),load(d.leg),load(d.logo),...d.items.map(i=>load(i.src))]),rk=await Promise.all(d.ranks.map(load));
 const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");g.imageSmoothingQuality="high";g.fillStyle="#0b0f18";g.fillRect(0,0,W,H);
 if(map){const k=Math.max(W/map.naturalWidth,960/map.naturalHeight)*1.06,a=map.naturalWidth*k,b=map.naturalHeight*k;g.globalAlpha=.92;g.drawImage(map,(W-a)*.55,-20,a,b);g.globalAlpha=1}
 let s=g.createLinearGradient(0,0,0,980);s.addColorStop(0,"rgba(11,15,24,.74)");s.addColorStop(.2,"rgba(11,15,24,.12)");s.addColorStop(.6,"rgba(11,15,24,.28)");s.addColorStop(1,"rgba(11,15,24,1)");g.fillStyle=s;g.fillRect(0,0,W,1000);
 /* the Legend */
 if(leg){g.save();g.shadowColor="rgba(5,7,12,.75)";g.shadowBlur=50;g.shadowOffsetY=16;if(d.pres){const h=830,k=h/leg.naturalHeight;g.drawImage(leg,W*.54-leg.naturalWidth*k/2,96,leg.naturalWidth*k,h)}else{const h=980,k=h/leg.naturalHeight,fx=d.face*leg.naturalWidth*k;g.drawImage(leg,W*.56-(fx*.62+leg.naturalWidth*k*.5*.38),70,leg.naturalWidth*k,h)}g.restore()}
 s=g.createLinearGradient(0,640,0,960);s.addColorStop(0,"rgba(11,15,24,0)");s.addColorStop(1,"rgba(11,15,24,1)");g.fillStyle=s;g.fillRect(0,640,W,320);g.fillStyle="#0b0f18";g.fillRect(0,959,W,H);
 /* the items: the newest in front, the rest around the Legend */
 const at=[[330,560,430,430,0],[905,235,240,220,.06],[935,520,230,220,-.05],[150,250,220,210,-.08],[930,760,200,170,.05],[130,800,190,170,.06]];
 for(let i=Math.min(5,pics.length-1);i>=0;i--){const p=at[i];fit(g,pics[i],p[0],p[1],p[2],p[3],p[4],i?"":"rgba(255,198,92,.5)")}
 /* top line */
 if(logo)g.drawImage(logo,56,48,66*logo.naturalWidth/logo.naturalHeight,66);type(g,"APEXCHEAP",56+(logo?66*logo.naturalWidth/logo.naturalHeight+18:0),95,38,{st:"expanded",sq:1.18});
 /* what it is */
 let y=d.title.length>1?858:905;d.title.slice(0,2).forEach((t,i)=>{type(g,t.toUpperCase(),54,y,d.title.length>1?112:122,{max:W-108,fill:i&&d.rank?d.rank:"#fff"});y+=96});
 y=d.title.length>1?1000:955;
 let x=56;rk.forEach(im=>{if(im){g.drawImage(im,x,y-6,58,58);x+=66}});if(rk.some(Boolean))y+=66;
 /* the list in two columns */
 const n=d.items.length,rows=Math.min(3,Math.ceil(n/2)),show=Math.min(n,rk.some(Boolean)?4:6);g.save();for(let i=0;i<show;i++){const X=56+(i%2)*490,Y=y+Math.floor(i/2)*70;g.fillStyle="#ffc65c";g.fillRect(X,Y+6,7,44);type(g,d.items[i].name,X+22,Y+28,30,{w:750,st:"normal",max:440});if(d.items[i].by)type(g,d.items[i].by,X+22,Y+55,23,{w:500,st:"normal",fill:"#b9c0cf",max:440})}g.restore();
 /* the price and where to get it */
 g.fillStyle="#df2530";cutp(g,0,1206,W,H-1206,40);g.fill();type(g,d.price,54,1312,104,{max:420});
 const more=d.count>show?`${d.count} items in this build`:"Build yours";type(g,more,W-54,1266,31,{w:650,st:"normal",right:1});type(g,"discord.gg/apexcheap",W-54,1314,40,{w:850,st:"normal",right:1,max:520});
 return c}
return{make}})();
