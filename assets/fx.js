/* Real Apex map behind every account, and reactive energy on the items. Used by the opening screen, the cards and the account page.
   The item pictures themselves are never redrawn: the engine only adds light on top of them. */
window.FX=(()=>{
"use strict";
const WORLD={bangalore:"smoke",horizon:"gravity",shards:"magma",wraith:"rift",raptor:"hex",ash:"portal",valkyrie:"dive",bloodhound:"predator",octane:"toxic",caustic:"toxic",crypto:"volt",wattson:"volt",revenant:"rift",loba:"dawn",seer:"gravity",fuse:"magma",rampart:"smoke",mirage:"dawn",gibraltar:"smoke",lifeline:"volt",pathfinder:"dive",buster:"reactor"};
const BY_ID={"wraith-hope-dawn":"dawn","bloodhound-winter":"frost","revenant-death-grip":"predator","octane-prototype":"reactor","bangalore-emerald-edge":"toxic"};
/* two energy colours, page hue, and how the text is laid out */
const LOOK={smoke:[[1,.62,.16],[1,.9,.5],75,"a"],gravity:[[.42,.5,1],[1,.72,.35],285,"b"],magma:[[1,.34,.05],[1,.78,.3],35,"a"],rift:[[.25,.55,1],[.75,.9,1],250,"c"],hex:[[1,.16,.2],[1,.6,.5],28,"b"],reactor:[[.3,.5,1],[1,.55,.2],235,"a"],portal:[[.1,.95,.9],[.8,1,.95],185,"c"],dawn:[[1,.55,.25],[1,.85,.6],225,"a"],predator:[[1,.22,.08],[1,.7,.25],30,"b"],dive:[[1,.42,.3],[1,.85,.65],210,"c"],toxic:[[.35,1,.25],[.85,1,.4],165,"a"],volt:[[.35,.75,1],[1,.92,.5],310,"b"],frost:[[.45,.85,1],[.9,1,1],230,"c"]};
/* the real map behind each account: file, where to look in it (wide / tall screens), what is in the air */
const MAPS={smoke:["kings-canyon-1","60% 45%","44% 45%","dust"],gravity:["broken-moon-1","50% 30%","62% 40%","motes"],magma:["worlds-edge-2","40% 60%","36% 60%","ember"],rift:["kings-canyon-night","60% 40%","62% 40%","motes"],hex:["kings-canyon-3","50% 45%","58% 45%","dust"],reactor:["worlds-edge-3","40% 60%","34% 60%","motes"],portal:["encore","50% 40%","50% 40%","motes"],dawn:["olympus-1","60% 40%","66% 40%","motes"],predator:["worlds-edge-fire","50% 45%","42% 45%","ember"],dive:["storm-point","50% 45%","46% 45%","wind"],toxic:["habitat","60% 45%","72% 45%","motes"],volt:["e-district","50% 50%","46% 50%","motes"],frost:["winter-express","50% 45%","40% 45%","snow"]};
const AIR={dust:[.1,-.05,.55,.0],motes:[.05,-.06,.5,.0],ember:[.07,-.42,1.1,.0],snow:[.14,.34,.8,.0],wind:[-.9,.18,.5,1.]};
const mapSrc=(w,small)=>"./assets/maps/"+MAPS[w][0]+(small?"-s":"")+".webp",mapPos=(w,tall)=>MAPS[w][tall?2:1];
const HEAD=`#version 300 es
precision highp float;out vec4 O;uniform vec2 uR,uA,uP;uniform float uT,uC,uM,uS;uniform sampler2D uTex;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+3.1));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 vor(vec2 p){vec2 n=floor(p),f=fract(p),mr;float a=9.,b=9.,id=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),o=h2(n+g);float d=length(g+o-f);if(d<a){b=a;a=d;id=h1(n+g+9.);}else b=min(b,d);}return vec3(a,b,id);}
float bits(vec2 p,float k,float sz,vec2 v){float s=0.;for(int i=0;i<3;i++){float fi=float(i);vec2 q=p*(k+fi*2.3)+v*uT*(1.+fi*.35)+fi*17.;vec2 c=floor(q),f=fract(q)-.5;vec2 o=(h2(c)-.5)*.7;float r=h1(c+5.);s+=smoothstep(sz,0.,length(f-o)/(.35+r))*step(.78,r);}return s;}
`;
/* one Legend ability per mode: 0 portal, 1 smoke, 2 gravity lift, 3 jump pad, 4 out of the shadows, 5 scan, 6 grapple, 7 jets */
const GATE=HEAD+`in vec2 v;uniform vec3 uK,uL;void main(){vec2 p=vec2(v.x*uR.x/uR.y,v.y)-uA;float q=uC,t=uT,a=0.;vec3 c=vec3(0.);int m=int(uM+.5);
 if(m==0){vec2 n=p/uP;float l=length(n);vec2 d=n/max(l,1e-3);float ds=(l-1.)*min(uP.x,uP.y)+(fbm(d*2.6+vec2(t*.5,-t*.35))-.5)*.05;float f=smoothstep(0.,.3,q)*(1.-smoothstep(.48,.86,q));float w=pow(fbm(d*3.2+vec2(l*1.6-t*.9,t*.4)),2.);c=(uL*.62*.007/(abs(ds)+.008)+uK*(exp(-abs(ds)*13.)*.3+w*exp(-abs(ds)*8.)*.95))*f;}
 else if(m==1){float n=fbm(p*3.+vec2(t*.1,-t*.22)+1.4*fbm(p*4.2+t*.16));float b=1.-smoothstep(.3,1.05,length(p/uP)+(n-.5)*.5);float k=smoothstep(0.,.2,q)*(1.-smoothstep(.42,1.,q));a=clamp(b*k*(.5+1.5*n)*1.35,0.,.95);c=mix(uK,uL,smoothstep(.34,.68,n+.12*p.y))*a;}
 else if(m==2){float x=p.x/uP.x,g=exp(-x*x*2.);float s1=pow(ns(vec2(p.x*44.,p.y*2.4-t*4.6)),5.)*2.6,s2=pow(ns(vec2(p.x*17.,p.y*1.2-t*2.8)),3.);float f=smoothstep(0.,.18,q)*(1.-smoothstep(.55,1.,q));c=(uK*(.1+s2*.42)+uL*s1*.42)*g*f;}
 else if(m==3){float e=1.-pow(1.-q,2.6);vec2 g=vec2(p.x,(p.y+uP.y)*3.6);float r=.08+.62*e,d=length(g)-r;float f=smoothstep(0.,.06,q)*(1.-smoothstep(.35,.95,q));c=(uL*.6*.008/(abs(d)+.010)+uK*exp(-abs(d)*10.)*.45)*f;float s=pow(ns(vec2(p.x*52.,p.y*1.4+t*5.)),6.)*exp(-p.x*p.x*22.)*step(-uP.y,p.y);c+=mix(uK,uL,.4)*s*1.2*f;}
 else if(m==4){float d=p.y-uP.y+(fbm(vec2(p.x*5.,t*.6))-.5)*.12;float g=exp(-p.x*p.x*5.);float f=smoothstep(0.,.1,q)*(1.-smoothstep(.72,1.,q));float n=fbm(vec2(p.x*7.,p.y*4.-t*1.4));c=(uL*.5*.006/(abs(d)+.009)+uK*exp(-abs(d)*9.)*(.25+1.1*n*n))*g*f;c+=uL*bits(p,4.,.07,vec2(.1,-.7))*smoothstep(.35,0.,abs(d))*g*f;}
 else if(m==5){float d=p.x-uP.x;float g=1.-smoothstep(.38,.62,abs(p.y));float f=smoothstep(0.,.08,q)*(1.-smoothstep(.8,1.,q));vec2 h=p*22.;const vec2 s=vec2(1.,1.732);vec4 hc=floor(vec4(h,h-vec2(.5,1.))/s.xyxy)+.5;vec4 k=vec4(h-hc.xy*s,h-(hc.zw+.5)*s);vec2 u=abs(dot(k.xy,k.xy)<dot(k.zw,k.zw)?k.xy:k.zw);float ln=smoothstep(.43,.49,max(dot(u,s*.5),u.x));c=(uL*.006/(abs(d)+.007)+uK*exp(-abs(d)*16.)*.55+uK*ln*exp(d*5.)*step(d,0.)*.8)*g*f;}
 else if(m==6){vec2 b=uP;float h=clamp(dot(p,b)/dot(b,b),0.,1.);float d=length(p-b*h);float f=1.-smoothstep(.5,.8,q);float k=smoothstep(.0042,.0022,d)*f;a=k;c=mix(uK,uL,.5+.5*sin(h*150.))*k+uL*exp(-d*70.)*.22*f;}
 else{float f=smoothstep(0.,.1,q)*(1.-smoothstep(.6,1.,q));for(int i=0;i<2;i++){vec2 g=p-vec2((float(i)*2.-1.)*uP.x,-uP.y);float y=-g.y;float w=.018+.05*max(y,0.);float n=fbm(vec2(g.x*22.,g.y*6.+t*7.));float b=exp(-g.x*g.x/(w*w))*smoothstep(0.,.03,y)*exp(-max(y,0.)*(3.2+2.5*n));c+=(uK*b*(.7+1.1*n)+uL*pow(b,3.)*.9)*f;}}
 O=vec4(c,a);}`;
const VS=`#version 300 es
in vec3 a;in vec2 u;out vec2 v;void main(){v=u;gl_Position=vec4(a.xy,0.,a.z);}`;
const AIRFS=HEAD+`in vec2 v;uniform vec3 uK;uniform vec4 uAir;void main(){vec2 p=(v-.5)*vec2(uR.x/uR.y,1.)*1.6;float s=0.;for(int i=0;i<3;i++){float f=float(i);vec2 q=p*(2.6+f*2.1)-vec2(uAir.x,-uAir.y)*uT*(1.+f*.3)+f*17.;q.x+=.06*sin(q.y*2.+uT*.8+f);if(uAir.w>.5)q*=mat2(.98,.19,-.19,.98)*mat2(.22,0.,0.,1.);vec2 c=floor(q),e=fract(q)-.5,o=(h2(c)-.5)*.6;float r=h1(c+5.);e-=o;if(uAir.w>.5)e.x*=1.;s+=smoothstep(.055+.05*r,0.,length(e))*step(.86,r)*(.55+.45*sin(uT*1.3+r*40.));}O=vec4(uK*s*uAir.z*.62,0.);}`;
/* energy on the item: veins that spread along it as it powers up, its own bright parts glowing, and an aura */
const IFS=HEAD+`in vec2 v;uniform vec3 uK,uL;uniform vec2 uAx,uSz;uniform float uId;
void main(){vec2 u=v;vec4 s=texture(uTex,u);float a=s.a;vec3 b=a>.01?s.rgb/a:vec3(0.);float lum=max(b.r,max(b.g,b.b));float al=dot((u-.5)*uSz,uAx)+.5;vec2 g=(u-.5)*uSz;float t=uT+uId;
 float fr=uC*1.32-.14;float on=smoothstep(fr+.03,fr-.2,al);float edge=exp(-pow((al-fr)*13.,2.))*step(.02,uC)*step(uC,.985);
 vec2 q=g*7.+.5*vec2(fbm(g*9.+t*.25),fbm(g*9.+7.-t*.2));vec3 r=vor(q);float ve=exp(-(r.y-r.x)*(17.-5.*uC));float fl=pow(.5+.5*sin(al*17.-t*3.1+4.*fbm(g*6.)),3.);float pw=uC*uC*uC;float en=ve*(.22+1.25*fl+1.5*pw)*on;
 float hot=smoothstep(.58,.98,lum);vec3 c=uK*en*1.05+uL*hot*on*(.1+.42*fl+.18*pw)+mix(uK,uL,.5)*edge*(.35+.9*ve);c*=a*(.35+.85*uC);
 float bl=textureLod(uTex,u,4.6).a*.6+textureLod(uTex,u,6.).a*.6;float fm=fbm(vec2(g.x*5.,g.y*5.+t*1.25)+fbm(g*4.-t*.4));vec3 au=mix(uK,uL,fm*.6)*bl*(1.-a)*smoothstep(.25,.85,fm)*(.12+1.1*uC*uC+2.6*pw);
 O=vec4(c+au,0.);}`;
function engine(canvas){
 const gl=canvas.getContext("webgl2",{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:"high-performance"});if(!gl)return null;
 let prog={},tex=new Map(),buf,blank;const init=()=>{buf=gl.createBuffer();blank=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,blank);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([20,14,26,255]));
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)};init();
 canvas.addEventListener("webglcontextlost",e=>e.preventDefault());canvas.addEventListener("webglcontextrestored",()=>{prog={};tex=new Map();init()});
 const par=gl.getExtension("KHR_parallel_shader_compile");
 function warm(k){if(prog[k])return;const p=gl.createProgram(),sh=[];for(const[t,x]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,k==="item"?IFS:k==="gate"?GATE:AIRFS]]){const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);gl.attachShader(p,o);sh.push(o)}
  gl.bindAttribLocation(p,0,"a");gl.bindAttribLocation(p,1,"u");gl.linkProgram(p);prog[k]={p,sh,u:null}}
 /* null until the graphics card has finished, so nothing ever waits for it */
 function make(k){warm(k);const g=prog[k];if(g.u)return g;if(g.bad||gl.isContextLost()||par&&!gl.getProgramParameter(g.p,par.COMPLETION_STATUS_KHR))return null;
  if(!gl.getProgramParameter(g.p,gl.LINK_STATUS)){g.bad=true;console.error("fx "+k+": "+g.sh.map(o=>gl.getShaderInfoLog(o)).join(" "));return null}
  g.u={};for(const n of["uR","uA","uP","uT","uC","uM","uS","uTex","uK","uL","uAx","uSz","uId","uAir"])g.u[n]=gl.getUniformLocation(g.p,n);return g}
 function picture(src,pad){const k=src+pad;let o=tex.get(k);if(o)return o;o={t:null,w:1,h:1,pad};tex.set(k,o);const im=new Image();im.onload=()=>{const S=768/Math.max(im.naturalWidth,im.naturalHeight),w=Math.round(im.naturalWidth*S),h=Math.round(im.naturalHeight*S),c=document.createElement("canvas"),P=Math.round(Math.max(w,h)*pad);c.width=w+2*P;c.height=h+2*P;c.getContext("2d").drawImage(im,P,P,w,h);
   o.t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o.t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);o.w=c.width;o.h=c.height;o.fx=c.width/w;o.fy=c.height/h;dirty&&dirty()};im.src=src;return o}
 let dirty=null;
 function quad(v){gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 return{gl,warm,ready:k=>!!make(k),set onload(f){dirty=f},preload:s=>picture(s,.24),
  clear(w,h,solid){gl.viewport(0,0,w,h);gl.clearColor(0,0,0,solid?1:0);gl.clear(gl.COLOR_BUFFER_BIT)},
  air(w,o){const g=make("air");if(!g)return false;const{p,u}=g;gl.useProgram(p);gl.uniform2f(u.uR,o.w,o.h);gl.uniform1f(u.uT,o.t);gl.uniform3fv(u.uK,LOOK[w][1]);gl.uniform4fv(u.uAir,AIR[MAPS[w][3]]);quad([-1,-1,1,0,0,1,-1,1,1,0,-1,1,1,0,1,1,1,1,1,1]);return true},
  gate(o){const g=make("gate");if(!g)return false;const{p,u}=g;gl.useProgram(p);gl.uniform2f(u.uR,o.w,o.h);gl.uniform1f(u.uT,o.t);gl.uniform1f(u.uC,o.q);gl.uniform1f(u.uM,o.mode);gl.uniform2f(u.uA,o.x,o.y);gl.uniform2f(u.uP,o.rx,o.ry);gl.uniform3fv(u.uK,o.k);gl.uniform3fv(u.uL,o.l);quad([-1,-1,1,0,0,1,-1,1,1,0,-1,1,1,0,1,1,1,1,1,1]);return true},
  /* pts: function(sx,sy) giving [x,y,w] in clip space for picture-relative corners -.5....5 */
  item(src,pts,o){const x=picture(src,.24);if(!x.t)return false;const g=make("item");if(!g)return false;const{p,u}=g;gl.useProgram(p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,x.t);gl.uniform1i(u.uTex,0);gl.uniform1f(u.uT,o.t);gl.uniform1f(u.uC,o.c);gl.uniform1f(u.uId,o.id||0);gl.uniform3fv(u.uK,o.k);gl.uniform3fv(u.uL,o.l);const M=Math.max(x.w,x.h),r=(o.ang==null?-60:o.ang)*Math.PI/180;gl.uniform2f(u.uSz,x.w/M*1.48,x.h/M*1.48);gl.uniform2f(u.uAx,Math.cos(r),Math.sin(r));
   const a=x.fx/2,b=x.fy/2,v=[];for(const[sx,sy,tu,tv]of[[-a,-b,0,0],[a,-b,1,0],[-a,b,0,1],[a,b,1,1]])v.push(...pts(sx,sy),tu,tv);quad(v);return true}}}
const pick=it=>it?(/predator badge/i.test(it.label||"")?"predator":BY_ID[it.id]||WORLD[it.group]||(/magma|molten|forge|brimstone|fenrir|volcan|overheat|rampage/i.test(it.label||"")?"magma":/frost|winter/i.test(it.label||"")?"frost":/venom|toxic|poison|slither|biolum|lightning-bug/i.test(it.label||"")?"toxic":"reactor")):"predator";
/* one shared engine feeds every small view: cards, category tiles, account page */
const views=new Set();let sh=null,shc=null,rq=0;const ok=(()=>{try{return!!document.createElement("canvas").getContext("webgl2")}catch(e){return false}})();
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const eye=new IntersectionObserver(es=>{for(const e of es){const v=e.target.__fx;if(v)v.on=e.isIntersecting}kick()},{rootMargin:"60px"});
function view(host,o){const v={host,c:0,want:0,on:false,seed:views.size*7.7+3,...o};const im=v.cv=new Image();if(!o.bare){im.className="fx-world";im.alt="";im.decoding="async";im.loading=o.modal?"eager":"lazy";im.onload=()=>im.classList.add("in");im.onerror=()=>{im.onerror=null;im.src="./assets/olympus.webp"};im.src=mapSrc(o.world,!o.modal);im.style.objectPosition=mapPos(o.world,o.tall);host.prepend(im)}if(o.items&&ok){v.fx=document.createElement("canvas");v.fx.className="fx-energy";(o.over||host).append(v.fx)}host.__fx=v;views.add(v);eye.observe(host);return v}
function drop(v){if(!v)return;views.delete(v);eye.unobserve(v.host);v.cv.remove();v.fx&&v.fx.remove()}
function tidy(){views.forEach(v=>v.host.isConnected||drop(v))}
function sizeOf(v){if(!v.w||v.stale){v.w=v.host.clientWidth;v.h=v.host.clientHeight;v.stale=false}return v.w>0}
function render(v,now){if(!v.fx)return true;if(!sizeOf(v))return false;const t=now/1000+v.seed,s=Math.min(1,900/Math.max(v.w,v.h)),W=Math.round(v.w*s),H=Math.round(v.h*s);
 if(shc.width<W||shc.height<H){shc.width=Math.max(shc.width,W);shc.height=Math.max(shc.height,H)}
 sh.clear(W,H,true);let done=true;(v.items()||[]).forEach((it,i)=>{const L=LOOK[it.world||v.world];const r=it.deg*Math.PI/180,C=Math.cos(r),S=Math.sin(r);if(!sh.item(it.src,(a,b)=>{const x=a*it.w,y=b*it.h;return[(it.x+x*C-y*S)/v.w*2-1,1-(it.y+x*S+y*C)/v.h*2,1]},{t,c:v.c,k:L[0],l:L[1],ang:it.ang,id:i*3.1}))done=false});
 if(v.fx.width!==W||v.fx.height!==H){v.fx.width=W;v.fx.height=H}v.fx.getContext("2d").drawImage(shc,0,shc.height-H,W,H,0,0,W,H);return done}
let lt=0;
function loop(now){rq=0;const dt=Math.min(.05,(now-lt)/1000||.016);lt=now;const over=document.body.classList.contains("modal-open"),live=[...views].filter(v=>v.fx&&v.on&&(!over||v.modal)&&(v.want>0||v.c>.004));
 if(document.hidden||!live.length)return;live.forEach(v=>{v.c+=(v.want-v.c)*Math.min(1,dt*(v.want>v.c?2.6:3.4));if(!v.want&&v.c<.006)v.c=0;render(v,now)});rq=requestAnimationFrame(loop)}
function kick(){if(calm){views.forEach(v=>{if(v.fx&&v.on&&start()&&!v.done){v.c=v.want;v.done=render(v,9e3);if(!v.done)setTimeout(kick,160)}});return}if(ok&&!rq&&start()){lt=performance.now();rq=requestAnimationFrame(loop)}}
function start(){if(!ok)return false;if(sh)return true;if(!views.size)return false;shc=document.createElement("canvas");shc.width=520;shc.height=400;sh=engine(shc);if(sh)sh.warm("item");if(sh)sh.onload=()=>calm&&(views.forEach(v=>v.done=false),kick());return!!sh}
document.addEventListener("visibilitychange",()=>document.hidden||kick());addEventListener("resize",()=>{views.forEach(v=>{v.stale=true;v.done=false});kick()});
return{engine,LOOK,pick,view,drop,tidy,kick,calm,ok,mapSrc,mapPos};
})();
