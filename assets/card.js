/* A poster of the build to share, 1080 x 1350: the same formation as on the stage (AC_SCENE.form), the Legend's name behind it,
   the items as a loadout row, the price, and a code that opens exactly this build. */
window.AC_CARD=(()=>{"use strict";
const W=1080,H=1350,PI=Math.PI,load=s=>new Promise(ok=>{if(!s)return ok(null);const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=s});
const soft="fontStretch"in CanvasRenderingContext2D.prototype,rgb=(c,a)=>`rgba(${c.map(v=>Math.round(v*255)).join(",")},${a})`;
/* condensed heavy type; browsers without fontStretch in canvas get the same shape by squeezing */
function type(g,t,x,y,size,o={}){const{fill="#fff",w=900,st="extra-condensed",sq=.72,max=0,right=0,mid=0,ls}=o;g.save();g.font=`${w} ${size}px Archivo, sans-serif`;let k=1;if(soft)g.fontStretch=st;else if(st!=="normal")k=sq;if("letterSpacing"in g)g.letterSpacing=ls||(st==="normal"?"0px":"-1px");let m=g.measureText(t).width*k;if(max&&m>max){k*=max/m;m=max}g.translate(right?x-m:mid?x-m/2:x,y);g.scale(k,1);g.fillStyle=fill;g.fillText(t,0,0);g.restore();return m}
/* two lines at most, cut with dots */
function lines(g,t,max,size){g.font=`750 ${size}px Archivo, sans-serif`;if(soft)g.fontStretch="semi-condensed";const o=[""];for(const w of t.split(" ")){const c=(o[o.length-1]+" "+w).trim();if(g.measureText(c).width<=max||!o[o.length-1])o[o.length-1]=c;else o.push(w)}if(o.length>2){o.length=2;o[1]+="..."}return o}
const poly=(g,p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()};
const grad=(g,x0,y0,x1,y1,s)=>{const l=g.createLinearGradient(x0,y0,x1,y1);s.forEach(([p,c])=>l.addColorStop(p,c));return l};
function put(g,im,P,glow,far,tint){if(!im)return;const r=im.naturalWidth/im.naturalHeight,w=r>1?P.w:P.w*r,h=r>1?P.w/r:P.w;g.save();g.translate(P.x,P.y);g.rotate(P.rz);
 if(glow){g.save();g.shadowColor=glow;g.shadowBlur=far?34:70;g.drawImage(im,-w/2,-h/2,w,h);g.drawImage(im,-w/2,-h/2,w,h);g.restore()}
 g.shadowColor="rgba(4,6,11,.85)";g.shadowBlur=far?22:40;g.shadowOffsetY=far?10:24;g.drawImage(im,-w/2,-h/2,w,h);g.restore();
 if(P.dim>.02){const c=document.createElement("canvas");c.width=Math.ceil(w);c.height=Math.ceil(h);const q=c.getContext("2d");q.drawImage(im,0,0,w,h);q.globalCompositeOperation="source-in";q.fillStyle="#0d1322";q.fillRect(0,0,w,h);g.save();g.globalAlpha=P.dim*.85;g.translate(P.x,P.y);g.rotate(P.rz);g.drawImage(c,-w/2,-h/2);g.restore()}}
/* d: {map, leg, pres, face, who, title:[..], rank, tint:[r,g,b], items:[{src,thumb,name,cat,bg}], price, ranks:[src], logo, link, count} */
async function make(d){
 try{await Promise.all([document.fonts.load("900 100px Archivo"),document.fonts.load("750 30px Archivo")])}catch(e){}
 const show=d.items.filter(i=>i.src).slice(0,24),tray=d.items.slice(0,d.count>4?3:4),bgs=[...new Set(tray.map(i=>i.bg))];
 const [map,leg,logo]=await Promise.all([load(d.map),load(d.leg),load(d.logo)]),pics=await Promise.all(show.map(i=>load(i.src))),rk=await Promise.all(d.ranks.map(load)),tp=await Promise.all(tray.map(i=>load(i.thumb||i.src))),bi=new Map(await Promise.all(bgs.map(async b=>[b,await load(b)])));
 const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d"),T=d.tint;g.imageSmoothingQuality="high";g.fillStyle="#0a0e17";g.fillRect(0,0,W,H);
 const two=d.title.length>1,SH=1030,cx=W/2,cy=SH*.5;
 /* the place, graded towards the colour of the rank */
 if(map){const k=Math.max(W/map.naturalWidth,1120/map.naturalHeight),a=map.naturalWidth*k,b=map.naturalHeight*k;g.save();if("filter"in g)g.filter="saturate(.75) contrast(1.12) brightness(.8)";g.drawImage(map,(W-a)*.55,-10,a,b);g.restore()}
 g.save();g.globalCompositeOperation="overlay";g.fillStyle=grad(g,0,0,W,900,[[0,rgb(T,.5)],[.6,rgb(T,.12)],[1,"rgba(20,40,90,.5)"]]);g.fillRect(0,0,W,1120);g.restore();
 let r=g.createRadialGradient(cx,cy-40,60,cx,cy-40,760);r.addColorStop(0,"rgba(10,14,23,0)");r.addColorStop(.62,"rgba(10,14,23,.36)");r.addColorStop(1,"rgba(10,14,23,.94)");g.fillStyle=r;g.fillRect(0,0,W,1120);
 /* light from behind */
 g.save();g.globalCompositeOperation="screen";r=g.createRadialGradient(cx,cy-60,10,cx,cy-60,560);r.addColorStop(0,rgb(T,.62));r.addColorStop(.4,rgb(T,.2));r.addColorStop(1,rgb(T,0));g.fillStyle=r;g.fillRect(0,0,W,1120);
 let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<46;i++){const a=-PI/2+(rnd()-.5)*PI*1.5,w=.006+rnd()*.032,R=520+rnd()*520;r=g.createRadialGradient(cx,cy-60,90,cx,cy-60,R);const q=.1+rnd()*.24;r.addColorStop(0,rgb(T,q));r.addColorStop(1,rgb(T,0));g.fillStyle=r;poly(g,[[cx,cy-60],[cx+Math.cos(a-w)*R,cy-60+Math.sin(a-w)*R],[cx+Math.cos(a+w)*R,cy-60+Math.sin(a+w)*R]]);g.fill()}g.restore();
 /* the name, as big as the picture */
 if(d.who){const busy=show.length>4;g.save();g.font="900 300px Archivo, sans-serif";if(soft)g.fontStretch="ultra-condensed";const m=g.measureText(d.who.toUpperCase()).width,sz=Math.min(470,300*(W-70)/m);type(g,d.who.toUpperCase(),cx,122+sz*.74,sz,{st:"ultra-condensed",sq:.62,mid:1,max:W-60,ls:"-4px",fill:grad(g,0,0,0,sz,[[0,`rgba(255,255,255,${busy?.3:.95})`],[1,`rgba(255,255,255,${busy?.06:.32})`]])});g.restore()}
 /* the formation */
 const it=show.map((i,n)=>{const im=pics[n];return im&&{...i,im,t:{w:im.naturalWidth,h:im.naturalHeight,...AC_SCENE.axis(im)}}}).filter(Boolean),F=AC_SCENE.form(it,W,SH,{t:0,cy:.5,hand:1.04}),L=it.map((x,i)=>[F[i],x,i]).filter(q=>q[0]).sort((a,b)=>a[0].z-b[0].z),glow=rgb(T,.55);
 const one=([P,x,i])=>{if(i)P.y-=6;put(g,x.im,P,x.cat==="skin"?rgb(T,.3):i?glow:"rgba(255,205,110,.75)",P.z<0)};
 L.filter(q=>q[0].z<-.12).forEach(one);
 if(leg){const h=d.pres?SH*.94:SH*1.12,k=h/leg.naturalHeight,w=leg.naturalWidth*k,x=d.pres?cx-w/2:cx-(.5*.35+d.face*.65)*w,y=d.pres?SH*.985-h:SH*.1;g.save();g.shadowColor=rgb(T,.95);g.shadowBlur=46;g.drawImage(leg,x,y,w,h);g.shadowColor="rgba(4,6,11,.9)";g.shadowBlur=60;g.shadowOffsetY=20;g.drawImage(leg,x,y,w,h);g.restore()}
 L.filter(q=>q[0].z>=-.12).forEach(one);
 /* sparks in the air */
 g.save();g.globalCompositeOperation="screen";for(let i=0;i<90;i++){const x=rnd()*W,y=120+rnd()*900,s=1+Math.pow(rnd(),4)*11,q=.25+rnd()*.6;r=g.createRadialGradient(x,y,0,x,y,s*2.4);r.addColorStop(0,rgb(T.map(v=>Math.min(1,v+.25)),q));r.addColorStop(1,rgb(T,0));g.fillStyle=r;g.fillRect(x-s*3,y-s*3,s*6,s*6)}g.restore();
 /* the floor of the poster */
 g.fillStyle=grad(g,0,690,0,1010,[[0,"rgba(10,14,23,0)"],[.55,"rgba(10,14,23,.78)"],[1,"#0a0e17"]]);g.fillRect(0,690,W,330);g.fillStyle="#0a0e17";g.fillRect(0,1009,W,H);
 /* top line */
 g.fillStyle=grad(g,0,0,0,170,[[0,"rgba(10,14,23,.8)"],[1,"rgba(10,14,23,0)"]]);g.fillRect(0,0,W,170);
 if(logo)g.drawImage(logo,52,42,58*logo.naturalWidth/logo.naturalHeight,58);type(g,"APEXCHEAP",52+(logo?58*logo.naturalWidth/logo.naturalHeight+16:0),83,33,{st:"expanded",sq:1.18});
 let x=W-52;rk.filter(Boolean).slice(0,6).forEach(im=>{x-=74;g.save();g.shadowColor=rgb(T,.8);g.shadowBlur=22;g.drawImage(im,x,32,74,74);g.restore();x-=6});
 /* what it is */
 const f=d.rank||"#ffc65c";g.save();g.shadowColor="rgba(4,6,11,.8)";g.shadowBlur=26;if(two){type(g,d.title[0].toUpperCase(),50,878,150,{max:W-100});type(g,d.title[1].toUpperCase(),50,1000,150,{max:W-100,fill:f})}else type(g,d.title[0].toUpperCase(),50,992,176,{max:W-100});g.restore();
 /* the loadout */
 const n=tray.length+(d.count>tray.length?1:0),gap=8,tw=Math.min(300,(W-100-(window.AC_QR&&d.link?218:0)-gap*(n-1))/n),ty=1030,th=170,sk=16;
 for(let i=0;i<n;i++){const X=50+i*(tw+gap),box=[[X+(i?sk:0),ty],[X+tw,ty],[X+tw-(i<n-1?sk:0),ty+th],[X,ty+th]],q=tray[i];g.save();poly(g,box);g.clip();
  if(!q){g.fillStyle="#1d2433";g.fillRect(X,ty,tw,th);type(g,"+"+(d.count-tray.length),X+tw/2,ty+88,84,{mid:1,fill:"#ffc65c"});type(g,"more",X+tw/2,ty+128,27,{mid:1,w:700,st:"normal"});g.restore();continue}
  const b=bi.get(q.bg);if(b){const k=Math.max(tw/b.naturalWidth,th/b.naturalHeight)*1.15;g.drawImage(b,X+tw/2-b.naturalWidth*k/2,ty+th/2-b.naturalHeight*k/2,b.naturalWidth*k,b.naturalHeight*k)}else{g.fillStyle="#1d2433";g.fillRect(X,ty,tw,th)}
  const im=tp[i];if(im){const fig=q.cat==="skin",k=fig?Math.max((tw*.8)/im.naturalWidth,0):Math.min((tw*.8)/im.naturalWidth,(th*.68)/im.naturalHeight),a=im.naturalWidth*k,e=im.naturalHeight*k;g.save();g.shadowColor="rgba(4,6,11,.8)";g.shadowBlur=16;g.shadowOffsetY=8;g.drawImage(im,X+tw/2-a/2,fig?ty+8:ty+64-e/2+6,a,e);g.restore()}
  g.fillStyle=grad(g,0,ty+64,0,ty+th,[[0,"rgba(8,11,18,0)"],[.62,"rgba(8,11,18,.86)"],[1,"rgba(8,11,18,.96)"]]);g.fillRect(X,ty+64,tw,th-64);const l=lines(g,q.name,tw-34,23);l.forEach((t,j)=>type(g,t,X+tw/2,ty+th-14-(l.length-1-j)*25,23,{mid:1,w:750,st:"semi-condensed",sq:.9,max:tw-30}));g.restore()}
 /* price, address and the way in */
 const by=1222;g.fillStyle="#df2530";poly(g,[[0,by],[W,by],[W,H],[0,H]]);g.fill();g.save();poly(g,[[0,by],[430,by],[392,H],[0,H]]);g.clip();g.fillStyle="rgba(10,14,23,.2)";g.fillRect(0,by,440,H);g.restore();
 type(g,d.price,50,by+101,112,{max:330});
 let end=W-50;if(d.link&&window.AC_QR)try{const q=AC_QR(d.link),S=196,m=S/(q.n+6),X=W-50-S,Y=H-26-S;g.save();g.shadowColor="rgba(4,6,11,.55)";g.shadowBlur=26;g.fillStyle="#fff";g.fillRect(X,Y,S,S);g.restore();g.save();g.translate(X+3*m,Y+3*m);g.scale(m,m);g.fillStyle="#0a0e17";g.fill(new Path2D(q.d));g.restore();end=X-26;type(g,"Scan for this build",end,by+52,29,{w:700,st:"normal",right:1})}catch(e){}
 type(g,"discord.gg/apexcheap",end,by+(end<W-60?98:82),37,{w:850,st:"normal",right:1,max:420});
 return c}
return{make}})();
