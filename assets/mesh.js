/* Real 3D from the original pictures: every item has a height map next to it (assets/d3), measured from its own render.
   Here the outline and the heights become a solid object with a front, sides and a back, lit live.
   Seen straight on it is exactly the original picture: the light only adds what changes when the object turns. */
window.AC_3D=(()=>{"use strict";
const M=()=>window.AC_D3||{},key=s=>{const m=/(art|build|legends|studio-art|skins)(?:-m)?\/([^/?]+?)\.webp/.exec(s||"");if(!m)return null;const k=m[1]+"__"+(m[1]==="legends"?m[2].replace(/-s$/,""):m[2]);return M()[k]?k:null};
const img=s=>new Promise((ok,no)=>{const i=new Image();i.decoding="async";i.onload=()=>ok(i);i.onerror=no;i.src=s});
/* outline and surface. im: the picture, dp: its height map, m: [kind, height, tilt x, tilt y], N: cells along the long side */
function build(im,dp,m,N){const r=im.naturalWidth/im.naturalHeight,pw=r>=1?1:r,ph=r>=1?1/r:1,s=1/N,nx=Math.ceil(pw*N)+3,ny=Math.ceil(ph*N)+3,solid="wgm".includes(m[0]),body="fl".includes(m[0]),amp=m[1];
 const c=document.createElement("canvas");c.width=nx*2;c.height=ny*2;const g=c.getContext("2d",{willReadFrequently:true});g.imageSmoothingQuality="high";
 /* node (i,j) lies at ((i-1)*s, (j-1)*s) of the picture; read at twice the density */
 const put=(x,q)=>{const H=x.naturalHeight,b=q===undefined?H:H/2;g.clearRect(0,0,nx*2,ny*2);g.drawImage(x,0,q?b:0,x.naturalWidth,b,2.5,2.5,pw*N*2,ph*N*2);return g.getImageData(0,0,nx*2,ny*2).data},A=new Float32Array(nx*ny);
 let d=put(im);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let v=0;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])v+=d[((Math.min(ny*2-1,j*2+b))*nx*2+Math.min(nx*2-1,i*2+a))*4+3];A[j*nx+i]=i&&j&&i<nx-1&&j<ny-1?v/1020:0}
 const read=q=>{const D=new Float32Array(nx*ny),d=put(dp,q);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let v=0,n=0;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const o=((Math.min(ny*2-1,j*2+b))*nx*2+Math.min(nx*2-1,i*2+a))*4;if(d[o+3]>200){v+=d[o];n++}}D[j*nx+i]=n?v/n/255:-1}
  for(let q=0;q<2;q++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(D[j*nx+i]<0){let v=0,n=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const e=D[(j+y)*nx+i+x];if(j+y>=0&&j+y<ny&&i+x>=0&&i+x<nx&&e>=0){v+=e;n++}}if(n)D[j*nx+i]=v/n}
  for(let i=0;i<D.length;i++)if(D[i]<0)D[i]=0;const E=D.slice();for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=j*nx+i;D[o]=E[o]*.4+(E[o-1]+E[o+1]+E[o-nx]+E[o+nx])*.15}return D};
 /* how far the front and the back stand out at every node */
 const D=read(body?0:undefined),K=body?read(1):null,F0=new Float32Array(nx*ny),B0=new Float32Array(nx*ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const o=j*nx+i,x=(i-1)*s,y=(j-1)*s,h=D[o]*amp;if(solid){const t=m[2]*(x-pw/2)+m[3]*(ph/2-y);F0[o]=t+h;B0[o]=t-h}else{F0[o]=h-amp*(body?.62:.42);B0[o]=body?F0[o]-K[o]*m[2]:-amp*.42-.012}}
 const cut=.16,P=[],U=[],Q=[],I=[],node=new Int32Array(nx*ny).fill(-1),ex=new Int32Array(nx*ny).fill(-1),ey=new Int32Array(nx*ny).fill(-1),B=[];
 const G=(Z,i,j)=>[(Z[j*nx+Math.min(nx-1,i+1)]-Z[j*nx+Math.max(0,i-1)])/(2*s),(Z[Math.min(ny-1,j+1)*nx+i]-Z[Math.max(0,j-1)*nx+i])/(2*s)];
 /* a vertex: place in the picture, front, back, their slopes */
 const add=(x,y,f,b,p,q)=>{P.push(x,y,f,b);Q.push(p[0],p[1],q[0],q[1]);return P.length/4-1},mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const V=(i,j)=>{const o=j*nx+i;if(node[o]<0)node[o]=add((i-1)*s,(j-1)*s,F0[o],B0[o],G(F0,i,j),G(B0,i,j));return node[o]};
 const E=(i,j,h)=>{const o=j*nx+i,L=h?ex:ey;if(L[o]<0){const p=o+(h?1:nx),t=Math.max(.04,Math.min(.96,(cut-A[o])/(A[p]-A[o]))),a=i+(h?1:0),b=j+(h?0:1);L[o]=add((i-1+(h?t:0))*s,(j-1+(h?0:t))*s,F0[o]+(F0[p]-F0[o])*t,B0[o]+(B0[p]-B0[o])*t,mix(G(F0,i,j),G(F0,a,b),t),mix(G(B0,i,j),G(B0,a,b),t))}return L[o]};
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=A[j*nx+i]>cut,b=A[j*nx+i+1]>cut,e=A[(j+1)*nx+i+1]>cut,f=A[(j+1)*nx+i]>cut,k=a|b<<1|e<<2|f<<3;if(!k)continue;
  /* walk round the cell, keeping corners that are inside and the places where the outline crosses */
  const T=[];const go=(p,q,c,x)=>{if(p)T.push([c(),0]);if(p!==q)T.push([x(),1])};go(a,b,()=>V(i,j),()=>E(i,j,1));go(b,e,()=>V(i+1,j),()=>E(i+1,j,0));go(e,f,()=>V(i+1,j+1),()=>E(i,j+1,1));go(f,a,()=>V(i,j+1),()=>E(i,j,0));
  for(let q=2;q<T.length;q++)I.push(T[0][0],T[q-1][0],T[q][0]);
  for(let q=0;q<T.length;q++){const n=T[(q+1)%T.length];if(T[q][1]&&n[1])B.push(T[q][0],n[0])}}
 const n=P.length/4,vs=[],id=[];/* x y z | nx ny nz | u v | side */
 const push=(x,y,z,a,b,c,u,v,k)=>{const l=Math.hypot(a,b,c)||1;vs.push(x-pw/2,ph/2-y,z,a/l,b/l,c/l,u/pw,v/ph,k);return vs.length/9-1};
 for(let i=0;i<n;i++){const x=P[i*4],y=P[i*4+1];push(x,y,P[i*4+2],-Q[i*4],Q[i*4+1],1,x,y,0)}
 const nb=vs.length/9;for(let i=0;i<n;i++){const x=P[i*4],y=P[i*4+1];push(x,y,P[i*4+3],Q[i*4+2],-Q[i*4+3],-1,x,y,1)}
 const back=id.length;for(let i=0;i<I.length;i+=3)id.push(nb+I[i],nb+I[i+2],nb+I[i+1]);const wall=id.length;
 /* the sides: the colour comes from just inside the outline */
 const inw=new Map();for(let i=0;i<B.length;i+=2){const a=B[i],b=B[i+1],dx=P[b*4]-P[a*4],dy=P[b*4+1]-P[a*4+1],l=Math.hypot(dx,dy)||1;for(const v of[a,b]){const o=inw.get(v)||[0,0];o[0]+=dy/l;o[1]-=dx/l;inw.set(v,o)}}
 const at=(x,y)=>{const i=Math.max(0,Math.min(nx-1,Math.round(x/s+1))),j=Math.max(0,Math.min(ny-1,Math.round(y/s+1)));return A[j*nx+i]},wv=new Map();
 const wp=v=>{let o=wv.get(v);if(o)return o;const x=P[v*4],y=P[v*4+1],q=inw.get(v),l=Math.hypot(q[0],q[1])||1;let a=q[0]/l,b=q[1]/l;if(at(x+a*s*1.6,y+b*s*1.6)>at(x-a*s*1.6,y-b*s*1.6)){a=-a;b=-b}const e=s*.55,X=x-a*e,Y=y-b*e,u=x-a*s*1.5,t=y-b*s*1.5;o=[push(X,Y,P[v*4+2],a,-b,.35,u,t,.5),push(X,Y,P[v*4+3],a,-b,-.35,u,t,.5)];wv.set(v,o);return o};
 for(let i=0;i<B.length;i+=2){const a=wp(B[i]),b=wp(B[i+1]);id.push(a[0],b[0],a[1],b[0],b[1],a[1])}
 const front=id.length;for(const v of I)id.push(v);
 const big=vs.length/9>65535;return{v:new Float32Array(vs),i:big?new Uint32Array(id):new Uint16Array(id),big,back:[back,wall-back],wall:[wall,front-wall],front:[front,id.length-front],pw,ph,solid,kind:m[0],tris:id.length/3}}
/* which way the object's long side points (heavy end first, y down), and how much longer it is than wide */
function lie(v){let n=0,X=0,Y=0,a=0,b=0,q=0;for(let i=0;i<v.length;i+=27){X+=v[i];Y-=v[i+1];n++}X/=n;Y/=n;for(let i=0;i<v.length;i+=27){const x=v[i]-X,y=-v[i+1]-Y;a+=x*x;b+=y*y;q+=x*y}let ang=.5*Math.atan2(2*q,a-b);const D=Math.hypot(a-b,2*q),c=Math.cos(ang),d=Math.sin(ang);let lo=9,hi=-9;for(let i=0;i<v.length;i+=27){const t=(v[i]-X)*c+(-v[i+1]-Y)*d;lo=Math.min(lo,t);hi=Math.max(hi,t)}if(hi>-lo)ang+=Math.PI;return{ang,long:Math.sqrt((a+b+D)/Math.max(1e-6,a+b-D))}}
const jobs=new Map();let line=Promise.resolve();
/* one object at a time, between frames */
function mesh(src,N=90,im=null){const k=key(src);if(!k)return Promise.resolve(null);const j=k+"@"+N;if(jobs.has(j))return jobs.get(j);const p=Promise.all([im||img(src),img(`./assets/d3/${k}.webp?v=360`)]).then(([a,b])=>line=line.then(()=>new Promise(ok=>(window.requestIdleCallback||(f=>setTimeout(f,8)))(()=>{let r=null;try{r=build(a,b,M()[k],N)}catch(e){console.warn("3d",k,e.message)}ok(r)},{timeout:200})))).catch(()=>null);jobs.set(j,p);return p}
function vao(gl,m){const a=gl.createVertexArray();gl.bindVertexArray(a);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,m.v,gl.STATIC_DRAW);[[1,3,0],[2,3,12],[3,2,24],[4,1,32],[5,3,12]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,36,o)});const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.i,gl.STATIC_DRAW);gl.bindVertexArray(null);return{a,m,free(){gl.deleteVertexArray(a);gl.deleteBuffer(b);gl.deleteBuffer(e)}}}
/* the light: at rest the picture stays as it is; a turned surface gains or loses light against how it stood in the picture */
const LIGHT=`
vec3 lit3(vec3 c,float a,vec3 n0,vec3 n1,float side,vec3 tint,float gloss){
 vec3 K=normalize(vec3(-.45,.72,.62)),R=normalize(vec3(.8,.15,.35)),Hk=normalize(K+vec3(0,0,1)),Hr=normalize(R+vec3(0,0,1));
 float d0=.62+.5*max(dot(n0,K),0.),d1=.62+.5*max(dot(n1,K),0.);float k=clamp(d1/d0,.55,1.5);if(side>.9)k*=.86;
 float mx=max(c.r,max(c.g,c.b))/max(a,.01),mn=min(c.r,min(c.g,c.b))/max(a,.01),metal=clamp(.35+mx*.9-(mx-mn)*.25,0.,1.2);
 float s1=pow(max(dot(n1,Hk),0.),42.),s0=pow(max(dot(n0,Hk),0.),42.),r1=pow(max(dot(n1,Hr),0.),18.),r0=pow(max(dot(n0,Hr),0.),18.);
 float fr=pow(1.-abs(n1.z),3.)-pow(1.-abs(n0.z),3.);
 vec3 o=c*k;o+=a*metal*gloss*(max(s1-s0*.8,0.)*vec3(1.,.95,.86)*.85+max(r1-r0*.8,0.)*tint*.42+max(fr,0.)*mix(tint,vec3(.7,.82,1.),.4)*.5);return o;}`;
/* energy: only the coloured, bright parts of the original picture light up, in their own colour. uE: strength, density, time, kind */
const ENERGY=`
uniform vec4 uE,uAx;uniform vec3 uC,uK,uW;uniform vec2 uPw;
float eh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float en(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(eh(i),eh(i+vec2(1,0)),f.x),mix(eh(i+vec2(0,1)),eh(i+vec2(1,1)),f.x),f.y);}
float eb(vec2 p){return en(p)*.62+en(p*2.13+7.1)*.38;}
vec3 energy(vec3 c,float a){if(uE.x+uW.z<=.002)return vec3(0);vec3 k=c/max(a,.01);float mx=max(k.r,max(k.g,k.b)),mn=min(k.r,min(k.g,k.b)),ch=mx-mn;
 float m=smoothstep(uK.x,uK.x+.2,ch)*smoothstep(uK.y,uK.y+.25,mx);if(uK.z>0.){vec3 q=(k-mn)/max(ch,.001),t=uC-min(uC.r,min(uC.g,uC.b));m*=smoothstep(uK.z,min(1.,uK.z+.12),dot(normalize(q+.001),normalize(t+.001)));}
 vec2 p=(uv-.5)*uPw;float s=dot(p,uAx.xy),q=(s-uAx.z)/max(.001,uAx.w-uAx.z),T=uE.z,f;int ty=int(uE.w+.5);
 if(ty==1){f=smoothstep(.34,.78,eb(vec2(p.x*10.,p.y*8.+T*1.5)+eb(p*7.-T*.4)*.8))*1.7+.12;}
 else if(ty==2){f=.34+pow(eb(p*15.+vec2(T*.35,-T*.2)),3.)*4.2;}
 else if(ty==3){float n=eb(p*8.+vec2(T*1.5,-T*.9));f=pow(1.-abs(n*2.-1.),12.)*2.6+.26;}
 else if(ty==4){f=.5+.5*sin(p.x*15.+1.8*sin(p.y*12.+T*1.6)+T*2.3);f=.18+f*f*1.35;}
 else if(ty==5){float b=floor(p.y*36.);f=.28+1.2*smoothstep(.5,.6,fract(p.x*7.+eh(vec2(b,3.))*4.-T*.9));}
 else{f=.3+pow(.5+.5*sin(s*uE.y-T*5.),4.)*1.5;}
 float w=exp(-pow((q-uW.x)/max(.01,uW.y),2.))*uW.z;return mix(k/max(mx,.01),vec3(1),.08+.12*min(1.,w))*m*(f*uE.x+w*.72)*a;}`;
/* a small stage for one object: used by the inspect view and by the cards */
const VS=`#version 300 es
layout(location=1)in vec3 p;layout(location=2)in vec3 n;layout(location=3)in vec2 t;layout(location=4)in float k;layout(location=5)in vec3 nr;uniform vec4 uM;uniform vec3 uR;uniform float uF;out vec2 uv;out vec3 n0,n1;out float sd;
mat3 rot(vec3 r){float a=cos(r.x),b=sin(r.x),c=cos(r.y),d=sin(r.y),e=cos(r.z),f=sin(r.z);return mat3(1,0,0,0,a,b,0,-b,a)*mat3(c,0,-d,0,1,0,d,0,c)*mat3(e,f,0,-f,e,0,0,0,1);}
void main(){uv=t;n0=nr;sd=k;mat3 R=rot(uR);n1=R*n;vec3 q=R*p*uM.z;float w=1.-q.z*uF;gl_Position=vec4((q.xy*vec2(1.,uM.w)+uM.xy*w),-q.z*.4*w,w);}`;
const FS=`#version 300 es
precision highp float;in vec2 uv;in vec3 n0,n1;in float sd;out vec4 o;uniform sampler2D uT;uniform vec3 uTint;uniform float uG,uOnly;${LIGHT}${ENERGY}
void main(){bool wall=sd>.25&&sd<.75;vec4 c=wall?texture(uT,uv,3.2):texture(uT,uv);if(wall){if(c.a<.2)discard;c=vec4(c.rgb/c.a,1.);}if(c.a<.04)discard;vec3 a=normalize(n0),b=normalize(n1);
float l=dot(texture(uT,uv,2.5).rgb,vec3(.3,.6,.1));vec2 g=vec2(dFdx(l),dFdy(l))*.9;if(!wall)b=normalize(b-vec3(g,0.));vec3 e=energy(c.rgb,c.a);if(uOnly>.5){o=vec4(e*.9,c.a);return;}o=vec4(lit3(c.rgb,c.a,wall?vec3(0,0,1):a,b,wall?.5:sd,uTint,uG)+e*.95,c.a);}`;
/* light that spills over the edge, and everything that flies: sparks, embers, arcs, gas */
const VQ=`#version 300 es
out vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=p;gl_Position=vec4(p*2.-1.,0,1);}`,FQ=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uT;uniform vec2 uS,uP;uniform float uA;void main(){vec3 c=vec3(0);vec2 q=v*uS;for(int i=0;i<4;i++){float l=float(i)+1.,k=exp2(l)*.62;for(int j=0;j<4;j++){vec2 d=vec2(j<2?-1.:1.,(j&1)==0?-1.:1.)*k*uP;c+=textureLod(uT,clamp(q+d,vec2(0),uS),l).rgb*(.07+.035*float(i));}}c*=uA;o=vec4(c,max(c.r,max(c.g,c.b))*.45);}`,
VP=`#version 300 es
layout(location=1)in vec3 p;layout(location=2)in vec4 c;layout(location=3)in vec2 s;uniform vec4 uM;uniform vec3 uR;uniform float uF,uX;out vec4 vc;out float vk;
mat3 rot(vec3 r){float a=cos(r.x),b=sin(r.x),c=cos(r.y),d=sin(r.y),e=cos(r.z),f=sin(r.z);return mat3(1,0,0,0,a,b,0,-b,a)*mat3(c,0,-d,0,1,0,d,0,c)*mat3(e,f,0,-f,e,0,0,0,1);}
void main(){vec3 q=rot(uR)*p*uM.z;float w=1.-q.z*uF;gl_Position=vec4((q.xy*vec2(1.,uM.w)+uM.xy*w),-q.z*.4*w,w);gl_PointSize=max(1.,s.x*uM.z*uX/w);vc=c;vk=s.y;}`,FP=`#version 300 es
precision highp float;in vec4 vc;in float vk;out vec4 o;void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);if(r>1.)discard;if(vk>.5){float f=pow(1.-r,1.6)*vc.a;o=vec4(vc.rgb*f,f);}else{float f=(pow(1.-r,3.)+pow(1.-r,14.)*1.4)*vc.a;o=vec4(vc.rgb*f+vec3(pow(1.-r,20.)*.5*vc.a),f*.4);}}`;
/* everything needed to draw objects with one graphics context */
function kit(gl){const mk=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
 let A,Q=null,S=null,fb=null;try{A=mk(VS,FS)}catch(e){console.warn("3d",e.message);return null}
 function buf(w,h){if(!fb){const f=gl.createFramebuffer(),t=gl.createTexture(),d=gl.createRenderbuffer();fb={f,t,d,w:0,h:0}}if(fb.w<w||fb.h<h){fb.w=Math.max(fb.w,w);fb.h=Math.max(fb.h,h);gl.bindTexture(gl.TEXTURE_2D,fb.t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,fb.w,fb.h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.bindRenderbuffer(gl.RENDERBUFFER,fb.d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,fb.w,fb.h);gl.bindFramebuffer(gl.FRAMEBUFFER,fb.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,fb.t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,fb.d)}return fb}
 /* size: the long side of the picture against half the width of the viewport */
 function draw(o,{x=0,y=0,size=1.6,rx=0,ry=0,rz=0,tint=[1,.78,.38],gloss=1,far=.3,w:W,h:H,act=null,flip=0}={}){if(!o)return;const u=A.u,F=far/size,g=act&&act.live?act.sync(gl):null,m=g||o,D=m.m||o.m,E=g?act.P:null;gl.viewport(0,0,W,H);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(A.p);gl.uniform4f(u.uM,x,y,size,W/H);gl.uniform3f(u.uR,rx,ry,rz);gl.uniform1f(u.uF,F);gl.uniform3fv(u.uTint,tint);gl.uniform1f(u.uG,gloss);gl.uniform1f(u.uOnly,0);gl.uniform2f(u.uPw,o.m.pw,o.m.ph);
  const hot=E&&(E.e>.01||E.w2>.01);if(hot){gl.uniform4f(u.uE,E.e,E.fr,act.T,act.kind);gl.uniform3f(u.uW,E.w0,E.w1,E.w2);gl.uniform4fv(u.uAx,act.ax);gl.uniform3fv(u.uC,act.col);gl.uniform3fv(u.uK,act.key)}else{gl.uniform4f(u.uE,0,1,0,0);gl.uniform3f(u.uW,-9,1,0)}
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,o.t);gl.uniform1i(u.uT,0);gl.bindVertexArray(m.a);const ty=D.big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,b=D.big?4:2;let c=Math.cos(ry)*Math.cos(rx);if(g&&!act.def.parts)c*=act.face;const run=L=>{for(const q of L){const[f,n]=D[q];if(n)gl.drawElements(gl.TRIANGLES,n,ty,f*b)}};run(c<0?["front","wall","back"]:["back","wall","front"]);
  if(hot){try{Q=Q||mk(VQ,FQ)}catch(e){Q=null}if(Q){const old=gl.getParameter(gl.FRAMEBUFFER_BINDING),bw=Math.max(8,Math.round(W/3)),bh=Math.max(8,Math.round(H/3)),B=buf(bw,bh);gl.bindFramebuffer(gl.FRAMEBUFFER,B.f);gl.viewport(0,0,bw,bh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);gl.bindTexture(gl.TEXTURE_2D,o.t);gl.uniform1f(u.uOnly,1);run(["back","front"]);gl.enable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,old);gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.useProgram(Q.p);gl.bindTexture(gl.TEXTURE_2D,B.t);gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(Q.u.uT,0);gl.uniform2f(Q.u.uS,bw/B.w,bh/B.h);gl.uniform2f(Q.u.uP,1/B.w,1/B.h);gl.uniform1f(Q.u.uA,1.15);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3)}}
  if(g&&act.np){try{S=S||{...mk(VP,FP),b:gl.createBuffer(),a:gl.createVertexArray()}}catch(e){S=null}if(S){gl.useProgram(S.p);gl.uniform4f(S.u.uM,x,y,size,W/H);gl.uniform3f(S.u.uR,rx,ry,rz);gl.uniform1f(S.u.uF,F);gl.uniform1f(S.u.uX,W/2);gl.bindVertexArray(S.a);gl.bindBuffer(gl.ARRAY_BUFFER,S.b);gl.bufferData(gl.ARRAY_BUFFER,act.pts.subarray(0,act.np*9),gl.DYNAMIC_DRAW);[[1,3,0],[2,4,12],[3,2,28]].forEach(([l,n,f])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,36,f)});gl.enable(gl.DEPTH_TEST);gl.depthMask(false);gl.drawArrays(gl.POINTS,0,act.np);gl.depthMask(true)}}gl.bindVertexArray(null)}
 return{draw}}
function view(canvas,{px=1,keep=14}={}){const gl=canvas.getContext("webgl2",{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:px===0});if(!gl)return null;const K=kit(gl);if(!K)return null;
 const an=gl.getExtension("EXT_texture_filter_anisotropic"),got=new Map();
 /* the picture and its object, ready to draw; keeps the last few */
 async function load(src,N){const k=src+"@"+N;if(got.has(k)){const o=got.get(k);got.delete(k);got.set(k,o);return o}const im=await img(src),m=await mesh(src,N,im);if(!m)return null;if(got.has(k))return got.get(k);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);
  const o={...vao(gl,m),t,im,key:key(src),ax:lie(m.v)};got.set(k,o);if(got.size>keep){const[f,x]=got.entries().next().value;got.delete(f);x.free();gl.deleteTexture(x.t)}return o}
 function draw(o,q={}){const W=q.w||canvas.width,H=q.h||canvas.height;gl.viewport(0,0,W,H);if(!q.keep){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}K.draw(o,{...q,w:W,h:H})}
 return{gl,load,draw,canvas}}
return{view,kit,lie,key,mesh,vao,build,LIGHT,has:s=>!!key(s),spin:s=>{const k=key(s);return!!k&&"wgm".includes(M()[k][0])}}})();
