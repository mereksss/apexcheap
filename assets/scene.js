/* The custom build stage: a replicator. Each pick is drawn as a gold outline, printed from the floor up into the real item,
   and then circles the Legend, in front of it and behind it. Drag to turn it. One WebGL2 canvas; without it the page uses plain pictures. */
window.AC_SCENE=(()=>{
"use strict";
const VS=`#version 300 es
in vec2 p;uniform vec4 uBox;uniform vec3 uRot;uniform vec2 uRes;out vec2 uv;
void main(){uv=p*.5+.5;vec2 q=p*uBox.zw*.5;float c=cos(uRot.x),s=sin(uRot.x);q=mat2(c,s,-s,c)*q;float z=q.x*sin(uRot.y)/uRes.y;q.x*=cos(uRot.y);float w=1.+z*uRot.z;
vec2 g=(uBox.xy+q/w)/uRes*2.-1.;gl_Position=vec4(g.x*w,-g.y*w,0.,w);uv.y=uv.y;}`;
const FS=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uT;uniform float uP,uTime,uDim,uA,uLit,uHol;uniform int uK;uniform vec3 uTint,uFog;uniform vec2 uPx;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec4 tx(vec2 u){u=vec2(u.x,u.y);vec4 c=texture(uT,u);if(uK==1){vec3 g=mix(vec3(.72,.43,.11),mix(vec3(1.,.78,.36),vec3(1.,.95,.78),smoothstep(.55,1.,1.-u.y+u.x*.2)),smoothstep(0.,.6,1.-u.y));c=vec4(g*c.a,c.a);}return c;}
void main(){vec4 c=tx(uv);float y=1.-uv.y,e=uP*1.12-.05,j=(n(vec2(uv.x*22.,uTime*3.))-.5)*.05,on=uP>=1.?1.:smoothstep(e+.012,e-.012,y+j);
vec3 col=c.rgb;float a=c.a;
float sh=pow(max(0.,1.-abs(uv.x+uv.y*.35-.65-uLit)*3.2),3.);col+=a*sh*vec3(.36,.32,.24);
if(uP<1.){vec2 d=uPx*1.6;float l=abs(tx(uv+vec2(d.x,0)).a-tx(uv-vec2(d.x,0)).a)+abs(tx(uv+vec2(0,d.y)).a-tx(uv-vec2(0,d.y)).a);
 float lum=dot(c.rgb,vec3(.3,.6,.1)),dl=dot(tx(uv+d).rgb-tx(uv-d).rgb,vec3(.4));l=clamp(l+abs(dl)*1.7,0.,1.);
 float scan=.5+.5*sin((uv.y*1.+uTime*.02)*uPx.y*0.+uv.y/uPx.y*.72+uTime*2.2);vec3 hv=uTint*(l*1.05+a*(.05+.11*scan+lum*.13));float ha=clamp(l*.85+a*(.12+.12*scan),0.,1.)*uHol;hv*=uHol;
 col=mix(hv,col,on);a=mix(ha,a,on);float b=exp(-abs(y+j-e)*34.)*c.a*smoothstep(0.,.05,uP);col+=uTint*b*1.25+vec3(1.,.9,.7)*pow(b,4.)*.6;a=max(a,b*c.a);}
col=mix(col,uFog*a,uDim);o=vec4(col,a)*uA;}`;
/* the room: the map, drifting haze, and the replicator ring on the floor */
const BG=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uRes,uTexR,uPar;uniform float uTime,uOn,uSpin,uA;uniform vec3 uTint;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.28+n(p*4.3+3.)*.17;}
void main(){vec2 q=vec2(uv.x,uv.y);float ra=uRes.x/uRes.y,rt=uTexR.x/uTexR.y;vec2 u=q-.5;if(ra<rt)u.x*=ra/rt;else u.y*=rt/ra;u=u*.92+.5+vec2(.09,-.04)+uPar*.012;vec3 c=texture(uT,u).rgb*.7;
vec2 w=vec2(uv.x*ra,uv.y);float f=fb(w*2.4+vec2(uTime*.045,-uTime*.03)),k=fb(w*3.6-vec2(uTime*.06,uTime*.02)+f);c+=mix(vec3(.35,.45,.62),uTint,.55)*pow(f*k*1.6,1.7)*.42*smoothstep(1.1,.2,uv.y);
vec2 g=(uv-vec2(.5,.8))*vec2(ra,2.9);float r=length(g),an=atan(g.y,g.x);float R=.36*ra;float d=abs(r-R);
float tick=smoothstep(.35,.5,abs(fract((an+uSpin)*30./6.2832)-.5)),arc=smoothstep(.0,.25,sin(an*3.-uSpin*2.6));
float ring=exp(-d*70.)*1.1+exp(-abs(r-R*.86)*120.)*tick*.6+exp(-abs(r-R*1.13)*90.)*arc*.8;float glow=exp(-max(0.,r-R*.2)*3.2)*.3;
c+=uTint*(ring+glow)*(.3+.7*uOn);
float col=exp(-pow((uv.x-.5)*ra/(.26*ra),2.)*2.)*smoothstep(.82,.1,uv.y)*.0;c+=uTint*col;
c*=mix(1.,.16,smoothstep(.58,.98,uv.y));c=c/(1.+max(max(c.r,c.g),c.b)*.12);o=vec4(c+(h(uv*uRes+uTime)-.5)*.012,1.)*uA;}`;
const PV=`#version 300 es
in vec4 a;in vec4 b;uniform vec2 uRes;out vec4 v;void main(){vec2 g=a.xy/uRes*2.-1.;gl_Position=vec4(g.x,-g.y,0,1);gl_PointSize=a.z;v=b;}`;
const PF=`#version 300 es
precision mediump float;in vec4 v;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.,k=pow(max(0.,1.-d),2.2);o=vec4(v.rgb*k*v.a,0.);}`;
const TINT={"":[1,.78,.38],predator:[1,.28,.24],master:[.7,.46,1],diamond:[.36,.7,1]},io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function make(canvas,{still=false,onFail}={}){
 const gl=canvas.getContext("webgl2",{alpha:false,antialias:true,powerPreference:"high-performance"});if(!gl)return null;
 const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.bindAttribLocation(p,0,"p");gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const q=gl.getActiveUniform(p,i).name;u[q]=gl.getUniformLocation(p,q)}return{p,u}};
 let A,B,P;try{A=prog(VS,FS);B=prog(VS,BG);P=prog(PV,PF)}catch(e){console.warn("stage",e.message);return null}
 const quad=gl.createVertexArray(),qb=gl.createBuffer();gl.bindVertexArray(quad);gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const MAXP=260,pa=new Float32Array(MAXP*8),pv=gl.createVertexArray(),pb=gl.createBuffer();gl.bindVertexArray(pv);gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,pa.byteLength,gl.DYNAMIC_DRAW);for(const[k,o]of[["a",0],["b",16]]){const l=gl.getAttribLocation(P.p,k);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,o)}
 gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);
 let W=2,H=2,dpr=1,raf=0,seen=true,dead=false,last=0,T=0,need=true;
 const tex=new Map();
 function load(src){let t=tex.get(src);if(t)return t;t={ok:false,w:1,h:1,id:gl.createTexture()};tex.set(src,t);const im=new Image();im.decoding="async";im.onload=async()=>{try{await im.decode()}catch(e){}if(dead)return;t.w=im.naturalWidth;t.h=im.naturalHeight;gl.bindTexture(gl.TEXTURE_2D,t.id);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);t.ok=true;kick()};im.onerror=()=>{t.bad=true};im.src=src;return t}
 /* state */
 const its=new Map();let order=[],base=0,want=0,vel=0,hold=0,spin=0,drag=null,par=[0,0],pt=[0,0],on=0,onT=0,tint=[1,.78,.38],tintT=[1,.78,.38],maps=[],ghost=null,legs=[],sparks=[],wave=0;
 const small=()=>W/dpr<700&&H/dpr<480;
 function size(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);const w=Math.max(2,Math.round(r.width*d)),h=Math.max(2,Math.round(r.height*d));if(w!==W||h!==H||d!==dpr){W=canvas.width=w;H=canvas.height=h;dpr=d}}
 const slot=i=>order.length?i*6.2832/Math.max(3,order.length):0;
 function place(it,i,t){const N=order.length;let th;if(N===1)th=.42*Math.sin(t*.55)+base*.0;else if(N===2)th=(i?.98:-.98)+.2*Math.sin(t*.5)+base;else th=slot(i)+base;
  const z=Math.cos(th),k=(z+1)/2,s=small(),big=Math.min(W*.5,H*.4)*(s?1.02:1),w=big*(.5+.5*k);
  return{x:W*.5+Math.sin(th)*W*(s?.38:.37),y:H*((s?.4:.42)+(s?.13:.15)*z+.012*Math.sin(t*.9+i*1.7)),z,w,ry:-Math.sin(th)*.75+.16*Math.sin(t*.7+i),rz:.05*Math.sin(t*.6+i*2.1),dim:(1-k)*.66}}
 /* shards and coins: every step of the amount throws more loose pieces out of the main one, and they stay in the room and circle the Legend.
    One belt for each kind, tipped a different way. The golden angle keeps a belt evenly filled at any number */
 const bits=new Map(),BELT=[{y:.57,tip:-.13,r:.37,v:.17,h:.17},{y:.55,tip:.2,r:.4,v:-.14,h:.075},{y:.5,tip:-.3,r:.38,v:.12,h:.09}],TB=[[1,.45,.16],[1,.82,.25],[.65,1,.25]];
 const rnd=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)};
 function pour(P){const keys=new Set(P.map(p=>p.key));for(const[k,b]of bits)if(!keys.has(k))b.n=0;
  for(const p of P){let b=bits.get(p.key);if(!b)bits.set(p.key,b={list:[],belt:p.belt,from:p.from,t:p.src.map(load)});b.n=p.n;const live=b.list.filter(q=>!q.out).length;let w=0;
   for(let i=0;i<p.n;i++){const q=b.list[i];if(q&&q.out)q.out=0;else if(!q)b.list[i]={i,p:still?1:-Math.min(1.6,w++*(p.n-live>14?.05:.09)),out:0}}}
  for(const b of bits.values())for(let i=b.n;i<b.list.length;i++)if(b.list[i]&&!b.list[i].out)b.list[i].out=still?1:1e-4}
 function flock(L,dt){for(const[k,b]of bits){const B=BELT[b.belt],s=small(),m=its.get(b.from),o=m&&m.at,big=Math.min(W*(s?.75:1),H*1.1),tall=.12+Math.min(.34,b.list.length*.0055),ct=Math.cos(B.tip),st=Math.sin(B.tip);
   for(const q of b.list){if(!q)continue;const t=b.t[q.i%b.t.length];if(!t.ok)continue;if(q.out)q.out+=dt*2;
    if(q.p<1){const was=q.p;q.p=Math.min(1,q.p+dt/1.15);if(was<0&&q.p>=0&&o)spark(o.x,o.y,2,TB[b.belt],.7);if(q.p<0)continue}
    const a=q.i*2.39996+T*B.v*(.85+.3*rnd(q.i,1)),z=Math.cos(a),k2=(z+1)/2,R=B.r*(.86+.3*rnd(q.i,2)),ex=Math.sin(a)*W*R,ey=H*(.1*z+(rnd(q.i,3)-.5)*tall+.008*Math.sin(T*1.1+q.i));
    let x=W*.5+ex*ct-ey*st,y=H*B.y+ex*st*.55+ey*ct,h=big*B.h*(.55+.6*k2)*(.78+.44*rnd(q.i,4));
    if(q.p<1&&o){const e=1-Math.pow(1-q.p,3);x=o.x+(x-o.x)*e;y=o.y+(y-o.y)*e-Math.sin(Math.PI*q.p)*H*.16;h*=.25+.75*e}
    const f=q.out?1-io(cl(q.out)):cl(q.p*5),sp=(1-cl(q.p))*(q.i%2?5:-5);
    L.push([{x,y,z:q.p<.55?1.01:z,w:h,ry:.95*Math.sin(T*(.7+.5*rnd(q.i,5))+q.i*1.7),rz:(b.belt?.16:.17)*Math.sin(T*.5+q.i*2.3)+sp*.35,dim:(1-k2)*.6},{t,bit:1,a:f}])}
   while(b.list.length&&(!b.list[b.list.length-1]||b.list[b.list.length-1].out>=1))b.list.pop();if(!b.list.length&&!b.n)bits.delete(k)}}
 function spark(x,y,n,c,sp=1){for(let i=0;i<n&&sparks.length<MAXP-40;i++){const a=Math.random()*6.28,v=(.3+Math.random())*sp;sparks.push({x,y,vx:Math.cos(a)*v*60*dpr,vy:(Math.sin(a)*.6-.7)*v*70*dpr,l:0,d:.7+Math.random()*.9,s:(2+Math.random()*5)*dpr,c})}}
 function set(S){
  if(!maps.length||maps[maps.length-1].src!==S.map){maps.push({src:S.map,t:load(S.map),p:still||!maps.length?1:0});if(maps.length>3)maps.shift()}const keys=new Set(S.items.map(x=>x.key));for(const[k,x]of its)if(!keys.has(k)&&!x.out&&!x.ghost){if(still)its.delete(k);else x.out=1e-4}
  for(const x of S.items){const o=its.get(x.key);if(o&&o.ghost&&!o.out){o.ghost=false;o.wait=0;ghost=null;continue}if(!o||o.out){its.set(x.key,{...x,t:load(x.src),p:still||S.first?1:0,hol:still||S.first?1:0,out:0,wait:o?0:.25})}else if(o.src!==x.src){o.src=x.src;o.t=load(x.src);o.kind=x.kind;o.p=still?1:0;o.hol=.6}}
  order=S.items.map(x=>x.key);const f=order.indexOf(S.front);if(f>=0&&order.length>1){const goal=-(order.length===2?0:slot(f));want=base+Math.atan2(Math.sin(goal-base),Math.cos(goal-base));hold=still?0:2.6;vel=0}if(still)base=want;
  onT=S.items.length||!S.empty?1:0;tintT=TINT[S.rank||""];
  const L=legs[legs.length-1];if(!L||L.src!==S.leg.src){if(still)legs=[];else if(L)L.out=L.out||1e-4;legs.push({...S.leg,t:load(S.leg.src),p:0,hol:0,out:0});if(legs.length>3)legs.shift()}legs[legs.length-1].want=S.empty?0:1;if(still||S.first)legs[legs.length-1].p=S.empty?0:1;
  if(S.piles)pour(S.piles);if(!still&&S.wave)wave=1;kick()}
 /* an item the visitor points at: only its outline, until it is picked */
 function peek(x){if(still)return;if(ghost&&(!x||x.key!==ghost)){const o=its.get(ghost);if(o&&o.ghost)o.out=o.out||1e-4;ghost=null}if(!x)return;const o=its.get(x.key);if(o&&!o.ghost&&!o.out){face(x.key);return}if(o&&!o.out)return;its.set(x.key,{...x,t:load(x.src),p:0,hol:0,out:0,wait:0,ghost:true});ghost=x.key;kick()}
 function face(k){const f=order.indexOf(k);if(f<0||order.length<2)return;const goal=-(order.length===2?0:slot(f));want=base+Math.atan2(Math.sin(goal-base),Math.cos(goal-base));hold=2.2;vel=0}
 function draw(pr,t,x,y,w,h,ry,rz,o){gl.useProgram(pr.p);const u=pr.u;gl.uniform4f(u.uBox,x,y,w,h);gl.uniform3f(u.uRot,rz,ry,.9);gl.uniform2f(u.uRes,W,H);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t.id);gl.uniform1i(u.uT,0);gl.uniform1f(u.uTime,T%600);gl.uniform3fv(u.uTint,tint);
  if(pr===A){gl.uniform1f(u.uP,o.p);gl.uniform1f(u.uDim,o.dim||0);gl.uniform1f(u.uA,o.a);gl.uniform1f(u.uLit,o.lit||0);gl.uniform1f(u.uHol,o.hol??1);gl.uniform1i(u.uK,o.k||0);gl.uniform3f(u.uFog,.05,.07,.115);gl.uniform2f(u.uPx,1/Math.max(40,w),1/Math.max(40,h))}gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 function frame(now){raf=0;const dt=Math.min(.05,(now-last)/1000||.016);last=now;T+=dt;size();gl.viewport(0,0,W,H);
  const q=1-Math.exp(-dt*4);on+=(onT-on)*q;for(let i=0;i<3;i++)tint[i]+=(tintT[i]-tint[i])*q;par[0]+=(pt[0]-par[0])*q;par[1]+=(pt[1]-par[1])*q;spin+=dt*(.25+on*.35+wave*3);wave*=Math.exp(-dt*1.6);
  if(!still&&!drag){if(hold>0){hold-=dt;base+=(want-base)*(1-Math.exp(-dt*5))}else if(order.length>2){vel+=(.2-vel)*(1-Math.exp(-dt*1.2));base+=vel*dt}else if(order.length===2){base+=vel*dt;vel+=((-Math.sin(T*.35)*.5-base)*.5-vel)*dt}}
  gl.clearColor(.03,.04,.065,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  for(const m of maps)if(m.t.ok){m.p=Math.min(1,m.p+dt/1.1);gl.useProgram(B.p);gl.uniform2f(B.u.uTexR,m.t.w,m.t.h);gl.uniform2f(B.u.uPar,par[0],par[1]);gl.uniform1f(B.u.uOn,on);gl.uniform1f(B.u.uSpin,spin);gl.uniform1f(B.u.uA,io(m.p));draw(B,m.t,W/2,H/2,W,H,0,0)}
  while(maps.length>1&&maps[maps.length-1].p>=1)maps.shift();
  const L=[];for(const[k,x]of its){const i=order.indexOf(k);let P=i<0?x.ghost&&!x.out?{x:W*.5,y:H*(small()?.5:.55),z:1,w:Math.min(W*.5,H*.42)*1.12,ry:.35*Math.sin(T*.9),rz:0,dim:0}:x.at:place(x,i,T);if(!P)continue;x.at=x.at&&i>=0&&!still?{...P,x:x.at.x+(P.x-x.at.x)*(1-Math.exp(-dt*9)),y:x.at.y+(P.y-x.at.y)*(1-Math.exp(-dt*9)),w:x.at.w+(P.w-x.at.w)*(1-Math.exp(-dt*9))}:P;P=x.at;
   if(x.out){x.out+=dt*2.2;if(x.out>=1){its.delete(k);continue}}
   if(x.t.ok&&!x.out&&x.p<1){x.hol=Math.min(1,x.hol+dt*3.2);if(x.ghost);else if(x.wait>0)x.wait-=dt;else{x.p=Math.min(1,x.p+dt/1.05);if(Math.random()<.75){const r=x.t.w/x.t.h,h=r>1?P.w/r:P.w;spark(P.x+(Math.random()-.5)*P.w*.6,P.y+h*(.5-x.p),1,tint,.5)}if(x.p>=1)spark(P.x,P.y,10,tint,.8)}}
   L.push([P,x])}
  if(bits.size)flock(L,dt);
  L.sort((a,b)=>a[0].z-b[0].z);
  const item=([P,x])=>{if(!x.t.ok)return;if(x.bit){draw(A,x.t,P.x+par[0]*P.z*-14*dpr,P.y,P.w*x.t.w/x.t.h,P.w,P.ry,P.rz,{p:1,hol:1,a:x.a,dim:P.dim,lit:Math.sin(P.ry*1.6)*.9});return}const r=x.t.w/x.t.h,w=r>1?P.w:P.w*r,h=r>1?P.w/r:P.w,o=x.out?1-io(x.out):1;draw(A,x.t,P.x+par[0]*P.z*-10*dpr,P.y,w*(x.out?1+.06*x.out:1),h,P.ry,P.rz,{p:x.out?o:x.p>=1?1:io(x.p),hol:x.out?o:x.hol,a:1,dim:P.dim,lit:Math.sin(P.ry*1.6)*.9,k:x.kind})};
  L.filter(x=>x[0].z<-.12).forEach(item);
  legs=legs.filter(l=>l.out<1);for(const l of legs){if(l.t.bad&&l.fb){l.t=load(l.fb);l.fb=null}if(!l.t.ok)continue;if(l.out)l.out=Math.min(1,l.out+dt*2.4);l.hol=Math.min(1,l.hol+dt*2.5);if(l.want>l.p)l.p=Math.min(1,l.p+dt/1.5);else if(l.want<l.p)l.p=Math.max(0,l.p-dt/.8);
   const s=small(),h=l.pres?H*(s?.86:.7):H*(s?1.2:1.04),w=h*l.t.w/l.t.h,y=l.pres?H*(s?.86:.8)-h/2:H*(s?.62:.55),a=l.out?1-io(l.out):1;draw(A,l.t,W/2+par[0]*5*dpr,y+Math.sin(T*.8)*H*.003,w,h*(1+.004*Math.sin(T*1.3)),par[0]*.05,0,{p:l.p>=1?1:io(l.p),hol:l.hol*a,a,dim:0,lit:-1.4+((T*.12)%3.4),k:0})}
  L.filter(x=>x[0].z>=-.12).forEach(item);
  /* embers from the ring, sparks from the printer */
  if(!still){if(sparks.length<46+on*50&&Math.random()<.5){const a=Math.random()*6.28;sparks.push({x:W*.5+Math.cos(a)*W*.36,y:H*.8+Math.sin(a)*H*.1,vx:(Math.random()-.5)*10*dpr,vy:-(14+Math.random()*34)*dpr,l:0,d:2.2+Math.random()*2.4,s:(2+Math.random()*4)*dpr,c:tint,e:1})}
   let n=0;sparks=sparks.filter(s=>(s.l+=dt)<s.d);for(const s of sparks){if(!s.e)s.vy+=70*dpr*dt;s.x+=(s.vx+(s.e?Math.sin(T*1.4+s.d*9)*9*dpr:0))*dt;s.y+=s.vy*dt;const f=Math.sin(Math.PI*s.l/s.d)*(s.e?.5*on+.2:.9),o=n++*8;pa[o]=s.x;pa[o+1]=s.y;pa[o+2]=s.s*2.6;pa[o+3]=0;pa[o+4]=s.c[0];pa[o+5]=s.c[1];pa[o+6]=s.c[2];pa[o+7]=f;if(n>=MAXP)break}
   if(n){gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(P.p);gl.uniform2f(P.u.uRes,W,H);gl.bindVertexArray(pv);gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,pa.subarray(0,n*8));gl.drawArrays(gl.POINTS,0,n)}}
  api.frames++;if(!still&&seen&&!document.hidden)raf=requestAnimationFrame(frame)}
 function kick(){if(dead||raf)return;last=performance.now();raf=requestAnimationFrame(frame)}
 new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)kick()}).observe(canvas);document.addEventListener("visibilitychange",()=>{if(!document.hidden)kick()});new ResizeObserver(()=>kick()).observe(canvas);
 canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();dead=true;onFail&&onFail()});
 const host=canvas.parentElement;host.addEventListener("pointermove",e=>{const r=host.getBoundingClientRect();pt=[(e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1];if(drag&&order.length>1){const d=(e.clientX-drag.x)/r.width;drag.v=drag.v*.6+(d*3.4/Math.max(.008,(e.timeStamp-drag.t)/1000))*.4;base+=d*3.4;drag.x=e.clientX;drag.t=e.timeStamp;hold=0;if(still)kick()}});
 host.addEventListener("pointerleave",()=>pt=[0,0]);host.addEventListener("pointerdown",e=>{if(e.button||e.target.closest("a,button"))return;drag={x:e.clientX,t:e.timeStamp,v:0};host.setPointerCapture&&host.setPointerCapture(e.pointerId);host.classList.add("held")});
 const up=()=>{if(drag){vel=cl(drag.v,-6,6);drag=null;host.classList.remove("held")}};host.addEventListener("pointerup",up);host.addEventListener("pointercancel",up);
 const api={set,peek,wave(){if(!still){wave=1;kick()}},frames:0,state:()=>({n:its.size,bits:Object.fromEntries([...bits].map(([k,b])=>[k,b.list.filter(q=>q&&!q.out).length])),order,p:[...its.values()].map(x=>x.p),leg:legs.map(l=>[l.src,l.p])}),kick};return api}
return{make}})();
