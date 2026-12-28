/* The custom build stage. Each pick is printed as a gold outline into the real item and then takes its place around the Legend:
   the newest is held in front, melee weapons open like wings behind the shoulders, guns hang on racks at the sides, skins stand as a squad.
   Drag to swing it, tap an item to take it in hand. One WebGL2 canvas; without it the page uses plain pictures. */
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
/* the same look on a solid object (mesh.js): turned in space, lit live */
const VM=`#version 300 es
layout(location=1)in vec3 p;layout(location=2)in vec3 n;layout(location=3)in vec2 t;layout(location=4)in float k;uniform vec4 uBox;uniform vec3 uRot;uniform vec2 uRes;out vec2 uv;out vec3 n0,n1;out float sd;
mat3 rot(vec3 r){float a=cos(r.x),b=sin(r.x),c=cos(r.y),d=sin(r.y),e=cos(r.z),f=sin(r.z);return mat3(1,0,0,0,a,b,0,-b,a)*mat3(c,0,-d,0,1,0,d,0,c)*mat3(e,f,0,-f,e,0,0,0,1);}
void main(){uv=t;sd=k;n0=n;mat3 R=rot(uRot);n1=R*n;vec3 q=R*p*uBox.z;float w=1.-q.z/uRes.y*.9;vec2 g=(uBox.xy+vec2(q.x,-q.y)/w)/uRes*2.-1.;gl_Position=vec4(g.x*w,-g.y*w,-q.z/uBox.z*.8*w,w);}`;
const FM=()=>FS.replace("in vec2 uv;","in vec2 uv;in vec3 n0,n1;in float sd;uniform float uG;").replace("float h(vec2 p)",AC_3D.LIGHT+"\nfloat h(vec2 p)").replace("void main(){vec4 c=tx(uv);","void main(){vec4 c=tx(uv);bool wall=sd>.25&&sd<.75;if(wall){c=texture(uT,uv,3.2);if(c.a<.2)discard;c=vec4(c.rgb/c.a,1.);}if(c.a<.04)discard;").replace(/float sh=pow[^\n]*\n/,"vec3 na=normalize(n0),nb=normalize(n1);float lm=dot(texture(uT,uv,2.5).rgb,vec3(.3,.6,.1));vec2 gr=vec2(dFdx(lm),dFdy(lm))*.9;if(!wall)nb=normalize(nb-vec3(gr,0.));col=lit3(col,a,wall?vec3(0,0,1):na,nb,wall?.5:sd,vec3(.9,.95,1.),uG);\n");
/* the room: the map, drifting haze, and the replicator ring on the floor */
const BG=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uRes,uTexR,uPar;uniform float uTime,uOn,uSpin,uA,uCrest;uniform vec3 uTint;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.28+n(p*4.3+3.)*.17;}
void main(){vec2 q=vec2(uv.x,uv.y);float ra=uRes.x/uRes.y,rt=uTexR.x/uTexR.y;vec2 u=q-.5;if(ra<rt)u.x*=ra/rt;else u.y*=rt/ra;u=u*.92+.5+vec2(.09,-.04)+uPar*.012;vec3 c=texture(uT,u).rgb*.7;
vec2 w=vec2(uv.x*ra,uv.y);float f=fb(w*2.4+vec2(uTime*.045,-uTime*.03)),k=fb(w*3.6-vec2(uTime*.06,uTime*.02)+f);c+=mix(vec3(.35,.45,.62),uTint,.55)*pow(f*k*1.6,1.7)*.42*smoothstep(1.1,.2,uv.y);
vec2 g=(uv-vec2(.5,.8))*vec2(ra,2.9);float r=length(g),an=atan(g.y,g.x);float R=.36*ra;float d=abs(r-R);
float tick=smoothstep(.35,.5,abs(fract((an+uSpin)*30./6.2832)-.5)),arc=smoothstep(.0,.25,sin(an*3.-uSpin*2.6));
float ring=exp(-d*70.)*1.1+exp(-abs(r-R*.86)*120.)*tick*.6+exp(-abs(r-R*1.13)*90.)*arc*.8;float glow=exp(-max(0.,r-R*.2)*3.2)*.3;
c+=uTint*(ring+glow)*(.3+.7*uOn);
vec2 hp=(uv-vec2(.5,.5))*vec2(ra,1.);float hr=length(hp),ha=atan(hp.x,-hp.y),ry=pow(n(vec2(ha*7.,uTime*.12)),2.2)*1.5+pow(n(vec2(ha*17.+9.,uTime*.2)),4.)*1.3;float up=smoothstep(-.55,.25,-hp.y),mr=min(ra,1.)*.5;
c+=uTint*(ry*exp(-hr*2.6/max(mr*2.,.6))*.62+exp(-pow((hr-mr*.86)/.012,2.))*(.35+.65*smoothstep(.45,.5,fract(ha*9.5493+uTime*.05)))*.3+exp(-hr*5.)*.35)*up*uCrest;
c*=mix(1.,.16,smoothstep(.58,.98,uv.y));c=c/(1.+max(max(c.r,c.g),c.b)*.12);o=vec4(c+(h(uv*uRes+uTime)-.5)*.012,1.)*uA;}`;
const PV=`#version 300 es
in vec4 a;in vec4 b;uniform vec2 uRes;out vec4 v;void main(){vec2 g=a.xy/uRes*2.-1.;gl_Position=vec4(g.x,-g.y,0,1);gl_PointSize=a.z;v=b;}`;
const PF=`#version 300 es
precision mediump float;in vec4 v;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.,k=pow(max(0.,1.-d),2.2);o=vec4(v.rgb*k*v.a,0.);}`;
/* how a picture lies: the direction of its long side with the heavy end first (y down), and how long it is compared with its width */
function axis(im){const n=72,c=document.createElement("canvas"),k=n/Math.max(im.naturalWidth,im.naturalHeight),w=c.width=Math.max(2,Math.round(im.naturalWidth*k)),h=c.height=Math.max(2,Math.round(im.naturalHeight*k)),g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0,w,h);let d;try{d=g.getImageData(0,0,w,h).data}catch(e){return{ang:0,long:1}}
 let m=0,X=0,Y=0,a=0,b=0,q=0;const P=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>110){P.push(x,y);m++;X+=x;Y+=y}if(m<20)return{ang:0,long:1};X/=m;Y/=m;for(let i=0;i<P.length;i+=2){const u=P[i]-X,v=P[i+1]-Y;a+=u*u;b+=v*v;q+=u*v}
 let ang=.5*Math.atan2(2*q,a-b);const D=Math.hypot(a-b,2*q),long=Math.sqrt((a+b+D)/Math.max(1,a+b-D)),cx=Math.cos(ang),sy=Math.sin(ang);let lo=1e9,hi=-1e9;for(let i=0;i<P.length;i+=2){const t=(P[i]-X)*cx+(P[i+1]-Y)*sy;if(t<lo)lo=t;if(t>hi)hi=t}if(hi>-lo)ang+=Math.PI;return{ang,long}}
const near=(a,L)=>{let o=0,b=9;for(const x of L){const d=Math.atan2(Math.sin(x-a),Math.cos(x-a));if(Math.abs(d)<b){b=Math.abs(d);o=d}}return o};
/* the formation. items: [{cat,t:{w,h,ang,long}}], the first one is in hand. Gives every item its place in a W x H room */
function form(items,W,H,{t=0,swing=0,up=-1,slim=false,hand=1,cy=.5}={}){
 const M=Math.min(W,H*.94),by={melee:[],gun:[],skin:[],prop:[]},out=new Array(items.length),S=Math.sin;items.forEach((x,i)=>i&&by[x.cat].push(i));
 if(items.length){const a=items[0],g=a.cat==="gun",f=a.cat==="skin",long=a.t.long>1.55,sway=.05*S(t*.8)+swing*.35;let rz=0;if(g)rz=near(a.t.ang,[-.16,Math.PI-.16]);else if(!f&&long)rz=near(a.t.ang,[-.86,-Math.PI+.86]);
  out[0]={x:W*(.5+.03*S(t*.45)+swing*.12),y:H*(cy+(slim?.1:.155)+.008*S(t*1.1)),w:M*(g?.66:long?.62:.44)*hand,rz:rz+sway,ry:f?.2*S(t*.5)+swing*.8:.46*S(t*.55)+swing*1.9,rx:.09*S(t*.72),z:1,dim:0}}
 /* wings */
 const L=by.melee,n=Math.ceil(L.length/2),two=n>5;L.forEach((i,k)=>{const side=k%2?1:-1,j=k>>1,cnt=Math.ceil((L.length-(k%2))/2),x=items[i],sp=cnt>1?Math.min(.5,1.62/(cnt-1)):0,a0=cnt===1?.86:.42,ph=side*(a0+sp*j)+swing*.55+.022*S(t*.7+j*.8),lift=up===i?1.15:1,ring=two&&j%2?.74:1,R=(1+.018*S(t*.9+j))*lift*ring,dx=S(ph),dy=-Math.cos(ph),long=x.t.long>1.55,sz=M*(two?.33:cnt>3?.37:.42)*(long?1:.66);
  out[i]={x:W*.5+dx*W*(slim?.36:.345)*R,y:H*cy+dy*H*(slim?.4:.31)*R,w:sz*(lift>1?1.06:1),rz:long?near(x.t.ang,[Math.atan2(dy,dx)]):ph*.3,ry:-dx*.5+.26*S(t*.6+j*1.3+side)+swing*1.3,rx:.1*S(t*.5+j),z:-.3-(ring<1?.1:0)-j*.01,dim:lift>1?0:.1+(ring<1?.12:0)}});
 /* racks */
 by.gun.forEach((i,k)=>{const side=k%2?1:-1,j=k>>1,cnt=Math.ceil((by.gun.length-(k%2))/2),x=items[i],gap=Math.min(.125,.4/Math.max(1,cnt)),lift=up===i;out[i]={x:W*(.5+side*(slim?.38:.335)+swing*.08*side),y:H*(cy+.07-(cnt-1)*gap*.5+j*gap+.004*S(t*.9+k)),w:M*(cnt>3?.34:.4)*(lift?1.14:1),rz:near(x.t.ang,[side*.16,Math.PI+side*.16]),ry:side*-.45+.16*S(t*.55+k)+swing*1.1,rx:.05*S(t*.7+k),z:.2+j*.01+(lift?.3:0),dim:lift?0:.04}});
 /* squad */
 by.skin.forEach((i,k)=>{const side=k%2?1:-1,j=k>>1,cnt=Math.ceil((by.skin.length-(k%2))/2),step=Math.min(.13,.26/Math.max(1,cnt-1)),x=items[i],h=H*(.74-.07*j)*(slim?1.12:1),lift=up===i,r=x.t.w/x.t.h;out[i]={x:W*(.5+side*((slim?.19:.215)+step*j)+swing*.05*(j+1)),y:H*(cy+.4)-h/2+H*.02*j+(lift?-H*.02:0),w:r>1?h*r:h,rz:0,ry:Math.max(-.75,Math.min(.75,side*-.3+.08*S(t*.5+k)+swing*.8)),z:-.6-j*.05,dim:lift?.05:.3+.1*j}});
 /* what is left lies at the sides of the floor */
 by.prop.forEach((i,k)=>{const side=k%2?1:-1,j=k>>1,lift=up===i;out[i]={x:W*(.5+side*(.4-.11*j)),y:H*(cy+.27+.05*j+.006*S(t*1.2+k)),w:M*.2*(lift?1.15:1),rz:side*.06,ry:side*-.35+.5*S(t*.8+k)+swing*1.4,z:.3+j*.01,dim:0}});
 return out}
const TINT={"":[1,.78,.38],predator:[1,.28,.24],master:[.7,.46,1],diamond:[.36,.7,1]},io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function make(canvas,{still=false,onFail,onTap}={}){
 const gl=canvas.getContext("webgl2",{alpha:false,antialias:true,powerPreference:"high-performance"});if(!gl)return null;
 const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.bindAttribLocation(p,0,"p");gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const q=gl.getActiveUniform(p,i).name;u[q]=gl.getUniformLocation(p,q)}return{p,u}};
 let A,B,P,M3=null;try{A=prog(VS,FS);B=prog(VS,BG);P=prog(PV,PF)}catch(e){console.warn("stage",e.message);return null}if(window.AC_3D&&window.AC_D3)try{M3=prog(VM,FM())}catch(e){console.warn("3d",e.message)}
 /* items that make their own move from the game are drawn with light and sparks (mesh.js, act.js) */
 let K3=null;const moves=!!(M3&&window.AC_ACT&&!still);
 const quad=gl.createVertexArray(),qb=gl.createBuffer();gl.bindVertexArray(quad);gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const MAXP=260,pa=new Float32Array(MAXP*8),pv=gl.createVertexArray(),pb=gl.createBuffer();gl.bindVertexArray(pv);gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,pa.byteLength,gl.DYNAMIC_DRAW);for(const[k,o]of[["a",0],["b",16]]){const l=gl.getAttribLocation(P.p,k);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,o)}
 gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);
 let W=2,H=2,dpr=1,raf=0,seen=true,dead=false,last=0,T=0,need=true;
 const tex=new Map(),lean=matchMedia("(max-width:1020px)").matches,NI=lean?76:104,NL=lean?80:124;
 function load(src,n3=0){let t=tex.get(src);if(t)return t;t={ok:false,w:1,h:1,ang:0,long:1,id:gl.createTexture()};tex.set(src,t);const im=new Image();im.decoding="async";im.onload=async()=>{try{await im.decode()}catch(e){}if(dead)return;t.w=im.naturalWidth;t.h=im.naturalHeight;Object.assign(t,axis(im));t.im=im;t.key=window.AC_3D?AC_3D.key(src):null;gl.bindTexture(gl.TEXTURE_2D,t.id);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);t.ok=true;kick();if(M3&&n3&&AC_3D.has(src))AC_3D.mesh(src,n3,im).then(m=>{if(m&&!dead){if(m.tex){t.gid=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t.gid);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m.tex);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}t.m=AC_3D.vao(gl,m);t.solid=m.solid;kick()}})};im.onerror=()=>{t.bad=true};im.src=src;return t}
 /* state */
 let held3=false,crest=0,hand=null,hov=null,up=null,tap=null;const its=new Map();let order=[],base=0,vel=0,spin=0,drag=null,par=[0,0],pt=[0,0],on=0,onT=0,tint=[1,.78,.38],tintT=[1,.78,.38],maps=[],ghost=null,legs=[],sparks=[],wave=0;
 const small=()=>W/dpr<700&&H/dpr<480;
 let fps=[0,0],cap=1.5;function size(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,cap);const w=Math.max(2,Math.round(r.width*d)),h=Math.max(2,Math.round(r.height*d));if(w!==W||h!==H||d!==dpr){W=canvas.width=w;H=canvas.height=h;dpr=d}}
 function spark(x,y,n,c,sp=1){for(let i=0;i<n&&sparks.length<MAXP-40;i++){const a=Math.random()*6.28,v=(.3+Math.random())*sp;sparks.push({x,y,vx:Math.cos(a)*v*60*dpr,vy:(Math.sin(a)*.6-.7)*v*70*dpr,l:0,d:.7+Math.random()*.9,s:(2+Math.random()*5)*dpr,c})}}
 function set(S){
  if(!maps.length||maps[maps.length-1].src!==S.map){maps.push({src:S.map,t:load(S.map),p:still||!maps.length?1:0});if(maps.length>3)maps.shift()}const keys=new Set(S.items.map(x=>x.key));for(const[k,x]of its)if(!keys.has(k)&&!x.out&&!x.ghost){if(still)its.delete(k);else{x.out=1e-4;if(x.act)x.act.stop()}}
  for(const x of S.items){const o=its.get(x.key);if(o&&o.ghost&&!o.out){o.ghost=false;o.wait=0;ghost=null;continue}if(!o||o.out){if(o&&o.act)o.act.gone();its.set(x.key,{...x,t:load(x.src,NI),p:still||S.first?1:0,hol:still||S.first?1:0,out:0,wait:o?0:.25})}else if(o.src!==x.src){o.src=x.src;if(o.act)o.act.gone();o.act=null;o.none=false;o.t=load(x.src,NI);o.kind=x.kind;o.p=still?1:0;o.hol=.6}}
  order=S.items.map(x=>x.key);{const f=order.indexOf(S.front);if(f>0)order.unshift(order.splice(f,1)[0])}for(const x of S.items){const o=its.get(x.key);if(o)o.cat=x.cat}
  /* a skin stands behind; what is held in front is something to hold */
  {const c=k=>its.get(k).cat;if(order.length>1&&c(order[0])==="skin"){const j=[...order].reverse().find(k=>c(k)==="melee")||[...order].reverse().find(k=>c(k)==="gun");if(j){order.splice(order.indexOf(j),1);order.unshift(j)}}}if(up&&!order.includes(up))up=null;
  onT=S.items.length||!S.empty?1:0;tintT=TINT[S.rank||""];
  const L=legs[legs.length-1];if(!L||L.src!==S.leg.src){if(still)legs=[];else if(L)L.out=L.out||1e-4;legs.push({...S.leg,t:load(S.leg.src,NL),p:0,hol:0,out:0});if(legs.length>3)legs.shift()}legs[legs.length-1].want=S.empty?0:1;if(still||S.first)legs[legs.length-1].p=S.empty?0:1;
  if(!still&&S.wave)wave=1;kick()}
 /* its own move: once when it comes to the front, over and over while you point at it */
 function act(x,once){if(!moves||!x||!x.t.m||x.none||x.ghost||x.out||x.p<1)return false;if(!x.act){x.act=AC_ACT.make(x.t.m.m,x.t.key,x.t.im);if(!x.act){x.none=true;return false}}x.act.single=!!once;x.act.play();x.idle=0;return true}
 const rid=k=>{const x=its.get(k);if(x&&x.act)x.act.free();its.delete(k)};
 /* an item the visitor points at: only its outline, until it is picked */
 function peek(x){if(still)return;up=null;if(ghost&&(!x||x.key!==ghost)){const o=its.get(ghost);if(o&&o.ghost)o.out=o.out||1e-4;ghost=null}if(!x)return;const o=its.get(x.key);if(o&&!o.ghost&&!o.out){up=x.key;return}if(o&&!o.out)return;its.set(x.key,{...x,t:load(x.src,NI),p:0,hol:0,out:0,wait:0,ghost:true});ghost=x.key;kick()}
 function draw(pr,t,x,y,w,h,ry,rz,o){const m=pr===A&&t.m&&!t.gid&&!o.k&&!(window.AC_ACT&&t.key&&AC_ACT.real(t.key))?t.m:null;if(m)pr=M3;gl.useProgram(pr.p);const u=pr.u;if(m){const z=Math.max(w,h);gl.uniform4f(u.uBox,x,y,z,z);gl.uniform3f(u.uRot,o.rx||0,ry,-rz);gl.uniform1f(u.uG,o.gloss??1)}else{gl.uniform4f(u.uBox,x,y,w,h);gl.uniform3f(u.uRot,rz,ry,.9)}gl.uniform2f(u.uRes,W,H);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t.id);gl.uniform1i(u.uT,0);gl.uniform1f(u.uTime,T%600);gl.uniform3fv(u.uTint,tint);
  if(pr===A||m){gl.uniform1f(u.uP,o.p);gl.uniform1f(u.uDim,o.dim||0);gl.uniform1f(u.uA,o.a);gl.uniform1f(u.uLit,o.lit||0);gl.uniform1f(u.uHol,o.hol??1);gl.uniform1i(u.uK,o.k||0);gl.uniform3f(u.uFog,.05,.07,.115);gl.uniform2f(u.uPx,1/Math.max(40,w),1/Math.max(40,h))}if(m){gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindVertexArray(m.a);const g=m.m,ty=g.big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,b=g.big?4:2;for(const k of Math.cos(ry)*Math.cos(o.rx||0)<0?["front","wall","back"]:["back","wall","front"]){const[f,n]=g[k];gl.drawElements(gl.TRIANGLES,n,ty,f*b)}gl.disable(gl.DEPTH_TEST);return}gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 let pdt=.016;function frame(now){raf=0;{const e=now-last;if(e<400&&cap>1){fps[0]++;fps[1]+=e;if(fps[0]>=40){if(fps[1]/fps[0]>32)cap=cap>1.2?1.15:1;fps=[0,0]}}}const dt=pdt=Math.min(.05,(now-last)/1000||.016);last=now;T+=dt;size();gl.viewport(0,0,W,H);
  const q=1-Math.exp(-dt*4);on+=(onT-on)*q;for(let i=0;i<3;i++)tint[i]+=(tintT[i]-tint[i])*q;par[0]+=(pt[0]-par[0])*q;par[1]+=(pt[1]-par[1])*q;spin+=dt*(.25+on*.35+wave*3);wave*=Math.exp(-dt*1.6);
  if(!drag){vel+=(-base*30-vel*5.2)*dt;base+=vel*dt}base=cl(base,-1.1,1.1);{const g=Math.min(1,order.length/7);crest+=((order.length?.22+.78*g:0)*on-crest)*(1-Math.exp(-dt*2.2))}
  gl.clearColor(.03,.04,.065,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  for(const m of maps)if(m.t.ok){m.p=Math.min(1,m.p+dt/1.1);gl.useProgram(B.p);gl.uniform2f(B.u.uTexR,m.t.w,m.t.h);gl.uniform2f(B.u.uPar,par[0],par[1]);gl.uniform1f(B.u.uOn,on);gl.uniform1f(B.u.uSpin,spin);gl.uniform1f(B.u.uCrest,crest);gl.uniform1f(B.u.uA,io(m.p));draw(B,m.t,W/2,H/2,W,H,0,0)}
  while(maps.length>1&&maps[maps.length-1].p>=1)maps.shift();
  const live=order.map(k=>its.get(k)).filter(x=>x&&!x.out),spots=form(live,W,H,{t:still?0:T,swing:base,up:live.indexOf(its.get(up)),slim:small()}),where=new Map(live.map((x,i)=>[x,spots[i]]));const L=[];for(const[k,x]of its){const i=order.indexOf(k);let P=i<0?x.ghost&&!x.out?{x:W*.5,y:H*(small()?.5:.55),z:1,w:Math.min(W*.5,H*.42)*1.12,ry:.35*Math.sin(T*.9),rz:0,dim:0}:x.at:where.get(x);if(!P)continue;if(x.at&&i>=0&&!still){const e=1-Math.exp(-dt*(x.t.ok&&x.p<1?30:5.2)),a=x.at,m=q=>a[q]+(P[q]-a[q])*e;x.at={...P,x:m("x"),y:m("y"),w:m("w"),ry:m("ry"),rx:(a.rx||0)+((P.rx||0)-(a.rx||0))*e,dim:m("dim"),z:m("z"),rz:a.rz+Math.atan2(Math.sin(P.rz-a.rz),Math.cos(P.rz-a.rz))*e}}else x.at=P;P=x.at;if(!still&&i===0&&x.t.solid&&hand!==k){if(x.p>=1&&!act(x,true)&&hand!==null&&!x.turn)x.turn=1e-4;hand=k;x.idle=0}
   if(moves){if(!x.act&&!x.none&&!x.ghost&&!x.out&&x.p>=1&&x.t.m&&x.t.key&&AC_ACT.burns(x.t.key)){x.act=AC_ACT.make(x.t.m.m,x.t.key,x.t.im);x.burn=!!x.act;if(!x.act)x.none=true}if(k===hov&&x.p>=1&&!(x.act&&x.act.on&&!x.act.single))act(x);if(i===0&&x.p>=1&&!x.out){if(!x.came&&x.t.m){x.came=true;act(x,true)}else if(lean&&(x.idle=(x.idle||0)+dt)>9&&!drag)act(x,true)}if(x.act&&x.act.live&&!x.act.step(dt))x.act.free()}if(x.turn){x.turn+=dt/1.5;if(x.turn>=1)x.turn=0}
   if(x.out){x.out+=dt*2.2;if(x.out>=1){rid(k);continue}}
   if(x.t.ok&&!x.out&&x.p<1){x.hol=Math.min(1,x.hol+dt*3.2);if(x.ghost);else if(x.wait>0)x.wait-=dt;else{if(!x.p&&x.t.solid)x.turn=1e-4;x.p=Math.min(1,x.p+dt/1.05);if(Math.random()<.75){const r=x.t.w/x.t.h,h=r>1?P.w/r:P.w;spark(P.x+(Math.random()-.5)*P.w*.6,P.y+h*(.5-x.p),1,tint,.5)}if(x.p>=1)spark(P.x,P.y,10,tint,.8)}}
   L.push([P,x])}
  L.sort((a,b)=>a[0].z-b[0].z);
  const item=([P,x])=>{if(!x.t.ok)return;if(x.pop)x.pop*=Math.exp(-pdt*7);if((x.act&&(x.act.live||x.burn)||x.t.gid&&!x.ghost)&&x.p>=1&&!x.out){K3=K3||AC_3D.kit(gl);if(K3){const live=x.act&&x.act.live,f=live?1-.75*x.act.w:1,L=P.w*(1+.07*(x.pop||0)),tw=x.turn?-6.2832*Math.pow(1-x.turn,3):0;gl.clear(gl.DEPTH_BUFFER_BIT);K3.draw({a:x.t.m.a,m:x.t.m.m,t:x.t.gid||x.t.id},{x:(P.x+par[0]*P.z*-10*dpr)/W*2-1,y:1-P.y/H*2,size:2*L/W,rx:(P.rx||0)*f,ry:P.ry*f+tw,rz:-P.rz,far:.9*L/H,gloss:1,w:W,h:H,act:x.act});gl.disable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE0);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);return}}const pk=1+.07*(x.pop||0);const r=x.t.w/x.t.h,w=r>1?P.w:P.w*r,h=r>1?P.w/r:P.w,o=x.out?1-io(x.out):1;draw(A,x.t,P.x+par[0]*P.z*-10*dpr,P.y,w*pk*(x.out?1+.06*x.out:1),h*pk,(x.ghost&&x.t.solid?T*1.5:P.ry)+(x.turn?-6.2832*Math.pow(1-x.turn,3):0),P.rz,{rx:P.rx||0,p:x.out?o:x.p>=1?1:io(x.p),hol:x.out?o:x.hol,a:1,dim:P.dim,lit:Math.sin(P.ry*1.6)*.9,k:x.kind})};
  L.filter(x=>x[0].z<-.12).forEach(item);
  legs=legs.filter(l=>l.out<1);for(const l of legs){if(l.t.bad&&l.fb){l.t=load(l.fb,NL);l.fb=null}if(!l.t.ok)continue;if(l.out)l.out=Math.min(1,l.out+dt*2.4);l.hol=Math.min(1,l.hol+dt*2.5);if(l.want>l.p)l.p=Math.min(1,l.p+dt/1.5);else if(l.want<l.p)l.p=Math.max(0,l.p-dt/.8);
   const s=small(),h=l.pres?H*(s?.94:.84):H*(s?1.2:1.04),w=h*l.t.w/l.t.h,y=l.pres?H*(s?.97:.9)-h/2:H*(s?.62:.55),a=l.out?1-io(l.out):1;draw(A,l.t,W/2+par[0]*5*dpr,y+Math.sin(T*.8)*H*.003,w,h*(1+.004*Math.sin(T*1.3)),l.t.m?par[0]*.2+base*.34+.05*Math.sin(T*.5):par[0]*.05,0,{rx:par[1]*.07,gloss:.55,p:l.p>=1?1:io(l.p),hol:l.hol*a,a,dim:0,lit:-1.4+((T*.12)%3.4),k:0})}
  L.filter(x=>x[0].z>=-.12).forEach(item);
  /* embers from the ring, sparks from the printer */
  if(!still){if(sparks.length<46+on*50&&Math.random()<.5){const a=Math.random()*6.28;sparks.push({x:W*.5+Math.cos(a)*W*.36,y:H*.8+Math.sin(a)*H*.1,vx:(Math.random()-.5)*10*dpr,vy:-(14+Math.random()*34)*dpr,l:0,d:2.2+Math.random()*2.4,s:(2+Math.random()*4)*dpr,c:tint,e:1})}
   let n=0;sparks=sparks.filter(s=>(s.l+=dt)<s.d);for(const s of sparks){if(!s.e)s.vy+=70*dpr*dt;s.x+=(s.vx+(s.e?Math.sin(T*1.4+s.d*9)*9*dpr:0))*dt;s.y+=s.vy*dt;const f=Math.sin(Math.PI*s.l/s.d)*(s.e?.5*on+.2:.9),o=n++*8;pa[o]=s.x;pa[o+1]=s.y;pa[o+2]=s.s*2.6;pa[o+3]=0;pa[o+4]=s.c[0];pa[o+5]=s.c[1];pa[o+6]=s.c[2];pa[o+7]=f;if(n>=MAXP)break}
   if(n){gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(P.p);gl.uniform2f(P.u.uRes,W,H);gl.bindVertexArray(pv);gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,pa.subarray(0,n*8));gl.drawArrays(gl.POINTS,0,n)}}
  api.frames++;if(!still&&seen&&!held3&&!document.hidden)raf=requestAnimationFrame(frame)}
 function kick(){if(dead||raf)return;last=performance.now();raf=requestAnimationFrame(frame)}
 new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)kick()}).observe(canvas);document.addEventListener("visibilitychange",()=>{if(!document.hidden)kick()});new ResizeObserver(()=>kick()).observe(canvas);
 canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();dead=true;onFail&&onFail()});
 /* which item is under this point, the front ones first */
 function hit(px,py){const x=px*dpr,y=py*dpr;let best=null,bz=-9;for(const k of order){const o=its.get(k);if(!o||!o.at||o.out)continue;const P=o.at,r=o.t.w/o.t.h,w=(r>1?P.w:P.w*r)*.5,h=(r>1?P.w/r:P.w)*.5,c=Math.cos(-P.rz),s=Math.sin(-P.rz),u=(x-P.x)*c-(y-P.y)*s,v=(x-P.x)*s+(y-P.y)*c;if(Math.abs(u)<w*.86&&Math.abs(v)<h*.86&&P.z>bz){best=k;bz=P.z}}const cx=Math.abs(x-W/2)/W,cy=y/H;return best&&bz<-.12&&cx<.11&&cy>.18?null:best}
 const host=canvas.parentElement;host.addEventListener("pointermove",e=>{const r=host.getBoundingClientRect();pt=[(e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1];if(drag){const d=(e.clientX-drag.x)/r.width;drag.far+=Math.abs(e.clientX-drag.x);if(drag.wait&&drag.far>7){act(drag.wait);const a=drag.wait.act;if(a&&a.fm&&a.grab(true)){drag.x3=a;drag.wait=null}}if(drag.x3){drag.x3.turn(d);if(drag.far>90&&!tipD){tipD=true;setTimeout(()=>tip.classList.remove("on"),500)}drag.x=e.clientX;drag.t=e.timeStamp;return}drag.v=drag.v*.6+(d*1.9/Math.max(.008,(e.timeStamp-drag.t)/1000))*.4;base+=d*1.9*(1-Math.min(.8,Math.abs(base)));drag.x=e.clientX;drag.t=e.timeStamp;if(still)kick()}else if(e.pointerType==="mouse"){const k=hit(e.clientX-r.left,e.clientY-r.top);if(k!==hov){const o=its.get(hov);if(o&&o.act)o.act.stop();hov=k}if(k!==up&&!ghost){up=k&&order.indexOf(k)>0?k:null}host.classList.toggle("can",!!k)}});
 host.addEventListener("pointerleave",()=>{pt=[0,0];{const o=its.get(hov);if(o&&o.act)o.act.stop();hov=null}if(!ghost)up=null;host.classList.remove("can")});host.addEventListener("pointerdown",e=>{if(e.button||e.target.closest("a,button"))return;drag={x:e.clientX,y:e.clientY,t:e.timeStamp,v:0,far:0};{/* a real model turns with your hand */const r=host.getBoundingClientRect(),k=hit(e.clientX-r.left,e.clientY-r.top),x=k&&its.get(k);if(x&&x.act&&x.act.live&&x.act.fm&&x.act.grab(true))drag.x3=x.act;else if(x&&x.t.key&&AC_ACT.real(x.t.key))drag.wait=x}host.setPointerCapture&&host.setPointerCapture(e.pointerId);host.classList.add("held")});
 /* says that it can be turned, until somebody has done it once */
 const tip=document.createElement("p");tip.className="turnme";tip.setAttribute("aria-hidden","true");tip.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12c0 2.2 3.8 4 8.5 4 1 0 2-.1 2.900-.2M20.500 12c0-2.200-3.800-4-8.500-4s-8.500 1.800-8.500 4M12.500 13.200l3 2.500-2.500 3"/></svg>In-game model, drag to turn';host.append(tip);let tipD=false;if(!still)setInterval(()=>{if(tipD||document.hidden)return;tip.classList.toggle("on",[...its.values()].some(o=>o.act&&o.act.live&&o.act.fm&&o.act.w>.6)||!!drag&&!!drag.x3)},400);
 const letgo=e=>{if(!drag)return;const d=drag;if(d.x3){d.x3.grab(false);if(e.pointerType!=="mouse")d.x3.single=true}vel=cl(d.v,-5,5);drag=null;host.classList.remove("held");if(e.type==="pointerup"&&d.far<7&&onTap){const r=host.getBoundingClientRect(),k=hit(d.x-r.left,d.y-r.top);if(k){up=null;onTap(k,order.indexOf(k));act(its.get(k),true)}}};host.addEventListener("pointerup",letgo);host.addEventListener("pointercancel",letgo);
 const api={hold(v){held3=v;if(!v)kick()},set,peek,at(k){const x=its.get(k);return x&&x.at?[x.at.x/dpr,x.at.y/dpr]:null},pop(k){const x=its.get(k);if(x&&!still)x.pop=Math.min(1,(x.pop||0)+.35)},wave(){if(!still){wave=1;kick()}},frames:0,state:()=>({n:its.size,order,p:[...its.values()].map(x=>x.p),leg:legs.map(l=>[l.src,l.p]),moving:[...its].filter(([,x])=>x.act&&x.act.live).map(([k])=>k)}),kick};return api}
return{make,form,axis}})();
