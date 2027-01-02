/* How a custom account is made: the film with the cube (box.js draws it). Nothing is fetched until the visitor comes close.
   It plays by itself when it is in view, the steps jump to their place in it, and it uses what the visitor picked. */
(()=>{"use strict";
const box=document.getElementById("made");if(!box)return;
const V="?v=730",$=s=>box.querySelector(s),$$=s=>[...box.querySelectorAll(s)],cv=$("canvas"),stage=$(".md-stage"),steps=$$(".md-steps li"),bars=$$(".md-bars button"),mail=$(".md-mail");
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,small=matchMedia("(max-width:760px),(hover:none) and (pointer:coarse)").matches,fine=matchMedia("(hover:hover)").matches;
const narrow=matchMedia("(max-width:900px),(max-aspect-ratio:1/1)"),phone=()=>narrow.matches;
const STEP=[0,3.85,8.05,12.35],END=17.6,MAIL=14.3;
let B=null,wait=null,t=0,to=null,rate=0,on=false,seen=false,raf=0,last=0,cur=-1,mine="",skip=null,done=false,drag=0,spin=0,held=null,dlg=null,slow=0,cnt=0,bad=0,dpr=0,late=0;

/* what goes into the cube: the visitor's own picks, or a fair example */
const A="./assets/",art=s=>small?s.replace(/assets\/(art|build)\//,"assets/$1-m/"):s;
function order(){let o=null;try{o=window.BUILD&&BUILD.film?BUILD.film():window.MAINS&&MAINS.film?MAINS.film():null}catch(e){}
 if(!o||!o.items.length)o={leg:o&&o.leg||"wraith",items:[{src:A+"art/wraith-kunai.webp",kind:"melee"},{src:A+"art/shards-heirloom.webp",kind:"gem"},{src:A+"build/p-wraith.webp",kind:"fig"},{src:A+"build/m-void-disruption.webp",kind:"gun"}]};
 o.items=o.items.slice(0,6).map(i=>({...i,src:art(i.src.split("?")[0])+V}));return o}
const say=$$(".md-steps i")[1],said=say.textContent;
async function fill(){const o=order(),n=o.names||[],m=(o.total||0)-Math.min(2,n.length),k=JSON.stringify(o);
 const two=n.slice(0,2),many=two.length+m>1||/(shards|coins)$/i.test(two[0]||"");
 say.textContent=two.length?`We buy ${[...two,...(m>0?[`${m} more`]:[])].join(", ").replace(/, ([^,]*)$/," and $1")} and add ${many?"them":"it"} to that account.`:o.total?"We add what you picked to that account.":said;if(k===mine)return;mine=k;late=0;skip=B.room(o.items.length);await B.fill({leg:o.leg,src:`${A}legends/${o.leg}-h${small?"s":""}.webp${V}`,items:o.items})}

const script=s=>new Promise((ok,no)=>{const e=document.createElement("script");e.src=s;e.async=true;e.onload=ok;e.onerror=()=>no(Error(s));document.head.append(e)});
const rest=()=>new Promise(f=>window.requestIdleCallback?requestIdleCallback(()=>f(),{timeout:400}):setTimeout(f,40));
function still(){box.classList.add("flat");const i=new Image();i.alt="";i.decoding="async";i.src=`${A}made.webp${V}`;cv.replaceWith(i)}
function load(){return wait||(wait=(async()=>{
 if(calm||!window.WebGL2RenderingContext)throw 0;
 const[,b]=await Promise.all([script(`${A}box.js${V}`),fetch(`${A}cube.bin${V}`).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}),document.fonts&&document.fonts.load?document.fonts.load('700 40px "Archivo"').catch(()=>{}):0]);
 await rest();B=AC_BOX.make(cv,{parts:b,small});await rest();size();await fill();for(let i=0;i<60&&B.left>0;i++)await new Promise(f=>setTimeout(f,50));
 /* every moment of it is drawn once out of sight, so nothing has to be prepared while it plays */
 B.pose(0,0);await B.ready();for(const x of[1.6,5.2,10.2,14,0]){B.pose(x,x);B.draw();await rest()}
 cv.addEventListener("webglcontextlost",e=>{e.preventDefault();stop();B=null;still()},{once:true});
 new ResizeObserver(()=>{if(B&&size())kick()}).observe(stage);box.classList.add("ready");kick()})().catch(e=>{if(e)console.warn("made",e.message||e);B=null;still()}))}
function size(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return false;const cap=Math.sqrt((small?1.25e6:2.3e6)/(w*h));dpr=Math.max(.8,Math.min(devicePixelRatio||1,2,cap)*(1-.22*slow));if(phone())B.size(w,h,dpr,0,h*.035,.93);else{/* the scene stands between the text and the right edge */const c=$(".md-copy"),x=c.offsetLeft+c.offsetWidth,m=x+(w-x)*.46;B.size(w,h,dpr,m-w/2,-h*.008,1,2*Math.min(m-x,w-m)*1.05)}return true}

/* ---- time ---- */
const mark=()=>{const i=t>=STEP[3]?3:t>=STEP[2]?2:t>=STEP[1]?1:0;if(i!==cur){cur=i;steps.forEach((s,n)=>{s.classList.toggle("on",n===i);s.classList.toggle("past",n<i);s.firstElementChild.setAttribute("aria-current",n===i?"step":"false")});bars.forEach((s,n)=>s.setAttribute("aria-current",n===i?"step":"false"))}
 for(let n=0;n<4;n++){const a=STEP[n],b=n<3?STEP[n+1]:END,k=Math.max(0,Math.min(1,(t-a)/(b-a))).toFixed(3);steps[n].style.setProperty("--p",k);if(bars[n])bars[n].style.setProperty("--p",k)}
 mail.classList.toggle("in",t>=MAIL&&!(t>=END-.05&&phone()));const d=t>=END-.05;if(d!==done){done=d;box.classList.toggle("done",d)}};
function frame(now){raf=0;if(!B||!on)return;const ms=now-last,dt=Math.min(.05,ms/1000);last=now;
 if(to!==null){t+=rate*dt;if(rate>=0?t>=to:t<=to){t=to;to=null}}else if(t<END){/* wait for a picture that is still on its way */if((t>.85&&t<3.5&&!B.leg||t>3.9&&t<4.2&&B.left>0)&&late<4)late+=dt;else t=Math.min(END,t+dt);if(skip&&t>skip[0]&&t<skip[1])t=skip[1]}
 /* a push with the finger or the mouse turns the cube, then it settles back */
 if(!held){spin*=Math.exp(-dt*3.2);drag+=spin*dt;const back=Math.abs(spin)<.6?1-Math.exp(-dt*2.6):0;drag-=drag*back}
 B.drag=drag;B.pose(t,now/1000);B.draw();mark();
 /* if the device cannot keep up, draw fewer points, not fewer frames */
 if(ms<200&&slow<2){cnt++;if(ms>25)bad++;if(cnt>=80){if(bad>44){slow++;size()}cnt=bad=0}}
 kick()}
function kick(){if(!raf&&B&&on&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame)}}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
function go(i){to=STEP[i]+.02;const d=to-t;rate=d/Math.min(.5,.18+Math.abs(d)*.05);if(!rate)to=null;kick()}
const buy=$(".md-act a.go"),same=document.querySelector(".mn-go");
async function start(n=0){if(same&&buy)buy.href=same.href;if(n){t=0;to=null;done=true;mark();if(B){on=true;kick()}}await load();if(!B)return;on=true;kick();const k=mine;await fill();if(k!==mine&&t>.9){t=0;to=null}kick()}

steps.forEach((s,i)=>s.firstElementChild.addEventListener("click",()=>{if(B)go(i);else if(box.classList.contains("flat")){steps.forEach((x,n)=>x.classList.toggle("on",n===i))}}));bars.forEach((s,i)=>s.addEventListener("click",()=>go(i)));
$(".md-again").addEventListener("click",()=>start(1));
stage.addEventListener("pointerdown",e=>{if(!B||e.button)return;held={x:e.clientX,at:performance.now(),d:drag};spin=0;stage.setPointerCapture(e.pointerId)});
stage.addEventListener("pointermove",e=>{if(!held)return;const w=stage.clientWidth,n=held.d+(e.clientX-held.x)/Math.min(w,620)*3.1,q=performance.now(),s=(n-drag)/Math.max(.008,(q-held.at)/1000);spin=spin*.6+s*.4;drag=n;held.at=q;kick()});
for(const n of["pointerup","pointercancel","lostpointercapture"])stage.addEventListener(n,()=>{if(held){if(performance.now()-held.at>90)spin=0;spin=Math.max(-9,Math.min(9,spin));held=null}});

/* ---- when it may run ---- */
new IntersectionObserver(e=>{if(e[e.length-1].isIntersecting&&!wait)load()},{rootMargin:"900px 0px"}).observe(box);
const look=new IntersectionObserver(e=>{const x=e[e.length-1];seen=x.isIntersecting&&(x.intersectionRatio>.4||x.intersectionRect.height>innerHeight*.45);if(dlg&&dlg.open)return;if(seen)start();else if(!x.isIntersecting||x.intersectionRatio<.12){on=false;stop()}},{threshold:[0,.12,.25,.4,.55,.7]});look.observe(box);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else kick()});

/* ---- on the custom build page the same film also opens over the page ---- */
const back=$('[data-made="done"]');
function openFilm(){if(back)back.textContent=window.BUILD&&BUILD.picked.length?"Back to your build":"Pick your items";if(!window.HTMLDialogElement)return box.scrollIntoView();
 if(!dlg){dlg=document.createElement("dialog");dlg.className="md-dlg";dlg.setAttribute("aria-labelledby","madeTitle");const x=document.createElement("button");x.type="button";x.className="md-x";x.setAttribute("aria-label","Close");x.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';x.onclick=()=>dlg.close();dlg.append(x);document.body.append(dlg);
  dlg.addEventListener("close",()=>{hole.replaceWith(box);on=false;stop();document.documentElement.classList.remove("md-open");if(from&&from.isConnected)from.focus({preventScroll:true})})}
 from=document.activeElement;hole.style.height=box.offsetHeight+"px";box.replaceWith(hole);dlg.append(box);document.documentElement.classList.add("md-open");dlg.showModal();start(1)}
const hole=document.createElement("div");let from=null;
for(const a of document.querySelectorAll('a[href="#made"]'))a.addEventListener("click",e=>{e.preventDefault();box.scrollIntoView({behavior:calm?"auto":"smooth",block:"start"})});
document.addEventListener("click",e=>{const b=e.target.closest("[data-made]");if(!b)return;const w=b.dataset.made;if(w==="open"){e.preventDefault();openFilm()}else if(w==="done"&&dlg&&dlg.open){e.preventDefault();dlg.close()}});
for(const b of document.querySelectorAll('[data-made="open"]'))for(const n of["pointerenter","touchstart","focus"])b.addEventListener(n,()=>load(),{once:true,passive:true});
if(location.hash==="#how"&&document.querySelector('[data-made="open"]')){history.replaceState(null,"",location.pathname+location.search);openFilm()}
mark();
window.AC_MADE={open:openFilm,start,get t(){return t},get film(){return B},go,hold(v){on=false;stop();t=v;to=null;B.pose(t,t+20);B.draw();mark()}}})();
