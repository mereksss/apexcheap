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
/* shards and coins are modelled in full: a file with the shape and one with its colours */
const gems=new Map();function gem(n){if(!gems.has(n))gems.set(n,Promise.all([fetch(`./assets/d3/gem-${n}.bin?v=380`).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}),img(`./assets/d3/gem-${n}.webp?v=380`)]).then(([b,tex])=>{const[h,nv,ni]=new Uint32Array(b,0,3),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,12,h)));let o=12+h;const p=new Int16Array(b,o,nv*3);o+=nv*6;const t=new Uint16Array(b.slice(o,o+nv*4));o+=nv*4;const i=new Uint16Array(b.slice(o,o+ni*2));o+=ni*2;const n1=new Int8Array(b,o,nv*3);o+=nv*3;const pt=new Uint8Array(b,o,nv),v=new Float32Array(nv*9);for(let q=0;q<nv;q++){for(let c=0;c<3;c++){v[q*9+c]=p[q*3+c]*.75/32767;v[q*9+3+c]=n1[q*3+c]/127}v[q*9+6]=t[q*2]/65535;v[q*9+7]=t[q*2+1]/65535}return{v,i,big:false,back:[0,0],wall:[0,0],front:[0,ni],pw:H.pw,ph:H.ph,solid:true,kind:"w",tris:ni/3,part:pt,piv:H.piv,gem:{gem:1,coin:2,exo:3}[n],tex}}).catch(e=>{console.warn("model",n,e.message);return null}));return gems.get(n)}
function mesh(src,N=90,im=null){const k=key(src);if(!k)return Promise.resolve(null);if(M()[k][4])return gem(M()[k][4]);const j=k+"@"+N;if(jobs.has(j))return jobs.get(j);const p=Promise.all([im||img(src),img(`./assets/d3/${k}.webp?v=380`)]).then(([a,b])=>line=line.then(()=>new Promise(ok=>(window.requestIdleCallback||(f=>setTimeout(f,8)))(()=>{let r=null;try{r=build(a,b,M()[k],N)}catch(e){console.warn("3d",k,e.message)}ok(r)},{timeout:200})))).catch(()=>null);jobs.set(j,p);return p}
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
layout(location=1)in vec3 p;layout(location=2)in vec3 n;layout(location=3)in vec2 t;layout(location=4)in float k;layout(location=5)in vec3 nr;uniform vec4 uM;uniform vec3 uR;uniform float uF;out vec2 uv;out vec3 n0,n1,wp;out float sd;
mat3 rot(vec3 r){float a=cos(r.x),b=sin(r.x),c=cos(r.y),d=sin(r.y),e=cos(r.z),f=sin(r.z);return mat3(1,0,0,0,a,b,0,-b,a)*mat3(c,0,-d,0,1,0,d,0,c)*mat3(e,f,0,-f,e,0,0,0,1);}
void main(){uv=t;n0=nr;sd=k;wp=p;mat3 R=rot(uR);n1=R*n;vec3 q=R*p*uM.z;float w=1.-q.z*uF;gl_Position=vec4((q.xy*vec2(1.,uM.w)+uM.xy*w),-q.z*.4*w,w);}`;
const FS=`#version 300 es
precision highp float;in vec2 uv;in vec3 n0,n1,wp;in float sd;out vec4 o;uniform sampler2D uT;uniform vec3 uTint;uniform float uG,uOnly;uniform int uMat;uniform vec2 uL;uniform vec4 uRa;uniform vec4 uRb;${LIGHT}${ENERGY}
/* the studio the metal and the crystal mirror: a soft window top left, a tall strip on the right, warm floor */
float bx(vec2 p,vec2 c,vec2 s,float f){vec2 d=abs(p-c)-s;return smoothstep(f,-f,max(d.x,d.y));}
vec3 env(vec3 r){vec2 p=r.xy/(1.15+r.z);vec3 e=mix(vec3(.055,.04,.045),vec3(.34,.33,.37),smoothstep(-.5,.9,r.y));e+=vec3(.42,.24,.12)*smoothstep(-.15,-.95,r.y);e+=vec3(.90,.86,.80)*smoothstep(-.25,.95,r.z)*(.66+.34*clamp((r.y-r.x*.5)*1.6+.4,0.,1.));e+=vec3(3.1,2.85,2.5)*bx(p,vec2(-.36,.42),vec2(.24,.13),.07);e+=vec3(1.5,1.7,2.1)*bx(p,vec2(.62,.08),vec2(.055,.5),.05);e+=vec3(1.5,1.2,.9)*bx(p,vec2(.05,.86),vec2(.5,.05),.05);e*=1.-.5*bx(p,vec2(0.,-.10),vec2(3.,.045),.05);return e;}
void stuff(){vec3 a=texture(uT,uv).rgb,n=normalize(n1);if(n.z<0.&&uMat!=1)n.z=-n.z*.2;vec3 r=reflect(vec3(0,0,-1),n),c,g=vec3(0);float f=pow(1.-clamp(n.z,0.,1.),4.),T=uE.z;
 if(uMat==2){float m=smoothstep(.12,.45,max(a.r,a.g));a=pow(a,vec3(1.6));vec3 v=env(r);c=mix(a*.5+v*(.035+.5*f),a*(.12+v*1.05)+v*v*.02,m);float y=wp.x*.8+wp.y*.6;c+=m*a*exp(-pow((y-uL.x)/.07,2.))*uL.y*2.2;g=max(c-.92,0.)*.55;}
 else if(uMat==3){float d=.5+.5*dot(n,normalize(vec3(-.4,.7,.6)));vec3 v=env(r);vec3 q=env(normalize(vec3(n.xy*.7+wp.xy*vec2(1.5,1.1)+vec2(.10,.05),.75)));c=a*a*(.20+.42*d)+a*q*.46+v*(.09+.8*f)*vec3(.85,1.,.6);float y=wp.x*.8+wp.y*.6;c+=(a*.8+.2)*exp(-pow((y-uL.x)/.08,2.))*uL.y;g=a*(.10+.24*uE.x)+max(c-.95,0.)*.5;}
 else{float d=.5+.5*dot(n,normalize(vec3(-.45,.6,.66))),l=smoothstep(.62,1.35,a.r*.55+a.g*1.15),b=eb(wp.xy*5.+vec2(0.,-T*.55)),k=.62+.55*b*b+uE.x*(.35+.9*smoothstep(.45,.75,b));vec3 v=env(r);c=a*mix(.42+.72*d,1.,l);c=mix(c*c*1.15,c,l*.7+.25);c+=v*(.028+.55*f)*vec3(1.,.72,.66)+pow(max(dot(n,normalize(vec3(-.4,.55,.8))),0.),40.)*vec3(.55,.36,.28);float w=exp(-pow((wp.y-uL.x)/.09,2.))*uL.y;c+=a*vec3(1.,.75,.5)*(l*.55*(k-.6)+w*.7);g=a*l*(.30*k+w*.5)+vec3(.30,.03,.01)*(.06+.12*uE.x);}
 o=uOnly>.5?vec4(g,1.):vec4(c,1.);}
/* a drum that rolls: uRa its axis from a to b (in lengths of the item), uRb half its width, number of drums, turns, tint */
vec2 roll(vec2 t,out float sh){sh=1.;vec2 p=(t-.5)*uPw,a=uRa.xy,d=uRa.zw-a;float L=length(d);d/=L;vec2 n=vec2(-d.y,d.x),q=p-a;float s=dot(q,d)/L,h=dot(q,n)/uRb.x;if(s<0.||s>1.||abs(h)>1.)return t;float k=uRb.y>1.5?floor(s*uRb.y):0.,T=uRb.z-k*.16*step(1.5,uRb.y),e=uRb.y>1.5?(T<=0.?0.:T>=1.?1.:1.-pow(1.-T,3.)):uRb.z,m=uRb.y>1.5?e*3.:e;if(uRb.y>1.5&&(T<=0.||T>=1.))return t;float x=mod(h+1.+m*2.,2.)-1.;sh=.62+.55*sqrt(max(0.,1.-h*h));return(a+d*s*L+n*x*uRb.x)/uPw+.5;}
void main(){if(uMat>0){stuff();return;}bool wall=sd>.25&&sd<.75;float rs=1.;vec2 tv=uRb.x>0.&&!wall?roll(uv,rs):uv;vec4 c=wall?texture(uT,uv,3.2):textureGrad(uT,tv,dFdx(uv),dFdy(uv));c.rgb*=rs;if(wall){if(c.a<.2)discard;c=vec4(c.rgb/c.a,1.);}if(c.a<.04)discard;vec3 a=normalize(n0),b=normalize(n1);
float l=dot(texture(uT,uv,2.5).rgb,vec3(.3,.6,.1));vec2 g=vec2(dFdx(l),dFdy(l))*.9;if(!wall)b=normalize(b-vec3(g,0.));vec3 e=energy(c.rgb,c.a);if(uOnly>.5){o=vec4(e*.9,c.a);return;}vec3 h=lit3(c.rgb,c.a,wall?vec3(0,0,1):a,b,wall?.5:sd,uTint,uG);if(uL.y>.002){float y=dot(wp.xy,uAx.xy*vec2(1.,-1.)),q=(y+b.x*.07-b.y*.05-uL.x);h+=(h*1.5+c.rgb*.35+.06*c.a)*(exp(-q*q/.0032)+.35*exp(-q*q/.02))*uL.y;}o=vec4(h+e*.95,c.a);}`;
/* light that spills over the edge, and everything that flies: sparks, embers, arcs, gas */
const FE=`#version 300 es
precision highp float;uniform vec2 uS;out vec4 o;void main(){vec2 p=gl_FragCoord.xy/uS,e=min(p,1.-p);o=vec4(smoothstep(0.,.055,min(e.x,e.y)));}`,VQ=`#version 300 es
out vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=p;gl_Position=vec4(p*2.-1.,0,1);}`,FQ=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uT;uniform vec2 uS,uP;uniform float uA;void main(){vec3 c=vec3(0);vec2 q=v*uS;for(int i=0;i<4;i++){float l=float(i)+1.,k=exp2(l)*.62;for(int j=0;j<4;j++){vec2 d=vec2(j<2?-1.:1.,(j&1)==0?-1.:1.)*k*uP;c+=textureLod(uT,clamp(q+d,vec2(0),uS),l).rgb*(.07+.035*float(i));}}c*=uA;o=vec4(c,max(c.r,max(c.g,c.b))*.45);}`,
VP=`#version 300 es
layout(location=1)in vec3 p;layout(location=2)in vec3 q;layout(location=3)in vec4 c;layout(location=4)in vec4 s;uniform vec4 uM;uniform vec3 uR;uniform float uF;out vec4 vc;out vec4 vl;out float vk;
mat3 rot(vec3 r){float a=cos(r.x),b=sin(r.x),c=cos(r.y),d=sin(r.y),e=cos(r.z),f=sin(r.z);return mat3(1,0,0,0,a,b,0,-b,a)*mat3(c,0,-d,0,1,0,d,0,c)*mat3(e,f,0,-f,e,0,0,0,1);}
vec4 pj(vec3 a){vec3 q=rot(uR)*a*uM.z;float w=1.-q.z*uF;return vec4(q.xy/w+vec2(uM.x,uM.y/uM.w),-q.z*.4,w);}
void main(){vec4 a=pj(p),b=pj(q);vec2 d=b.xy-a.xy;float L=length(d);vec2 u=L>1e-5?d/L:vec2(1,0),n=vec2(-u.y,u.x);float r=s.x*uM.z/a.w,cap=s.w>1.5&&s.w<2.5?0.:1.;vec2 g=a.xy+u*(s.y<0.?-r*cap:L+r*cap)+n*s.z*r;vl=vec4(s.y<0.?-r*cap:L+r*cap,s.z*r,L,max(r,1e-5));gl_Position=vec4(g.x*a.w,g.y*uM.w*a.w,a.z*a.w,a.w);vc=c;vk=s.w;}`,FP=`#version 300 es
precision highp float;in vec4 vc;in vec4 vl;in float vk;out vec4 o;void main(){float x=vk>1.5&&vk<2.5?0.:vl.x-clamp(vl.x,0.,vl.z),d=length(vec2(x,vl.y))/vl.w;if(d>1.)discard;float r=d*d;if(vk>2.5){float f=pow(1.-r,2.)*vc.a;o=vec4(vc.rgb*f,f*.25);return;}if(vk>.5&&vk<1.5){float f=pow(1.-r,1.6)*vc.a;o=vec4(vc.rgb*f,f);}else{float t=vk>1.5||vl.z<vl.w*.4?1.:mix(.12,1.,smoothstep(0.,vl.z,vl.x)),k=1.-d,f=(k*k*k*.55+exp(-r*42.))*vc.a*t;o=vec4(vc.rgb*f+vec3(exp(-r*70.)*.75*vc.a*t),f*.35);}}`,
/* the light a fast edge leaves behind */
VR=`#version 300 es
layout(location=1)in vec3 p;layout(location=2)in vec2 t;uniform vec4 uM;uniform vec3 uR;uniform float uF;out vec2 v;
mat3 rot(vec3 r){float a=cos(r.x),b=sin(r.x),c=cos(r.y),d=sin(r.y),e=cos(r.z),f=sin(r.z);return mat3(1,0,0,0,a,b,0,-b,a)*mat3(c,0,-d,0,1,0,d,0,c)*mat3(e,f,0,-f,e,0,0,0,1);}
void main(){vec3 q=rot(uR)*p*uM.z;float w=1.-q.z*uF;gl_Position=vec4((q.xy*vec2(1.,uM.w)+uM.xy*w),-q.z*.4*w,w);v=t;}`,FR=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec3 uC;void main(){float e=smoothstep(1.,.965,v.x),a=(pow(v.x,1.6)*.40+pow(v.x,10.)*.45)*e*v.y;o=vec4(mix(uC,vec3(1),pow(v.x,14.)*.5)*a,a*.25);}`;
/* energy that burns along an edge, and the cloud that turns round a core. The texture holds how far every place is from the edge */
const VA=`#version 300 es
layout(location=1)in vec3 p;layout(location=2)in vec4 t;uniform vec4 uM;uniform vec3 uR;uniform float uF;out vec2 uv,q;
mat3 rot(vec3 r){float a=cos(r.x),b=sin(r.x),c=cos(r.y),d=sin(r.y),e=cos(r.z),f=sin(r.z);return mat3(1,0,0,0,a,b,0,-b,a)*mat3(c,0,-d,0,1,0,d,0,c)*mat3(e,f,0,-f,e,0,0,0,1);}
void main(){vec3 a=rot(uR)*p*uM.z;float w=1.-a.z*uF;gl_Position=vec4((a.xy*vec2(1.,uM.w)+uM.xy*w),0.,w);uv=t.xy;q=t.zw;}`,FA=`#version 300 es
precision highp float;in vec2 uv,q;out vec4 o;uniform sampler2D uT;uniform vec3 uC;uniform vec4 uA,uD;uniform float uTm;
float eh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float en(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(eh(i),eh(i+vec2(1,0)),f.x),mix(eh(i+vec2(0,1)),eh(i+vec2(1,1)),f.x),f.y);}
float eb(vec2 p){return en(p)*.6+en(p*2.17+7.1)*.4;}
void main(){vec3 hot=mix(uC,vec3(1),.74),c;float al;
 if(uD.w>0.){vec2 d=q-uD.xy;float r=length(d)/uD.w;if(r>1.)discard;float a=uTm*.9+(1.-r)*3.4,cs=cos(a),sn=sin(a);vec2 e=mat2(cs,sn,-sn,cs)*d/uD.w;float n=eb(e*3.4+vec2(uTm*.25,0.)),m=eb(e*7.-uTm*.4);float k=smoothstep(1.,.45,r+.42*(n-.5))*smoothstep(.10,.42,r);float fil=pow(1.-abs(m*2.-1.),7.);c=uC*k*(.25+1.1*n)+hot*k*fil*.85;c*=uA.w;al=max(c.r,max(c.g,c.b))*.45;o=vec4(c,al);return;}
 vec4 m=texture(uT,uv);float sg=(m.r-.5)*.26,O=max(sg,0.),I=max(-sg,0.),z=m.g*uA.w;if(z<.004||O>uA.x*2.2+.02)discard;
 float s=dot(q,uD.xy),t=dot(q,vec2(-uD.y,uD.x));float n=eb(vec2(t*20.+eb(q*8.+uTm*.3)*1.8,s*8.-uTm*1.5)),n2=eb(q*30.-uD.xy*uTm*1.9),b=pow(.5+.5*sin(s*19.-uTm*4.6+n*3.4),7.);
 float h=uA.x*(.10+1.9*n*n),fl=O>0.?smoothstep(h,h*.1,O)*(.25+1.05*n2):0.,ne=exp(-O/.0045)*(sg>0.?1.:exp(-I/.0055)),ha=exp(-O/max(.004,uA.x*.8))*step(0.,sg)*.28,fi=sg<=0.?(.20+.7*n*n+.95*b)*uA.y:0.;
 c=uC*(fl*step(.002,uA.x)+ha+fi)+hot*(ne*uA.z*(.55+.7*n+.6*b)+fi*b*.25);c*=z;al=max(c.r,max(c.g,c.b))*.42;o=vec4(c,al);}`;
/* everything needed to draw objects with one graphics context */
function kit(gl){const mk=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
 let A,Q=null,S=null,Rb=null,Au=null,fb=null;try{A=mk(VS,FS)}catch(e){console.warn("3d",e.message);return null}
 function buf(w,h){if(!fb){const f=gl.createFramebuffer(),t=gl.createTexture(),d=gl.createRenderbuffer();fb={f,t,d,w:0,h:0}}if(fb.w<w||fb.h<h){fb.w=Math.max(fb.w,w);fb.h=Math.max(fb.h,h);gl.bindTexture(gl.TEXTURE_2D,fb.t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,fb.w,fb.h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.bindRenderbuffer(gl.RENDERBUFFER,fb.d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,fb.w,fb.h);gl.bindFramebuffer(gl.FRAMEBUFFER,fb.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,fb.t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,fb.d)}return fb}
 /* size: the long side of the picture against half the width of the viewport */
 function draw(o,{x=0,y=0,size=1.6,rx=0,ry=0,rz=0,tint=[.9,.95,1],gloss=1,far=.3,w:W,h:H,act=null,flip=0,room=.93}={}){if(!o)return;if(act&&act.live&&act.fit&&W>1)[x,y,size]=act.fit(x,y,size,W/H,room);const u=A.u,F=far/size,g=act&&act.live?act.sync(gl):null,m=g||o,D=m.m||o.m,E=g?act.P:null;gl.viewport(0,0,W,H);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(A.p);gl.uniform4f(u.uM,x,y,size,W/H);gl.uniform3f(u.uR,rx,ry,rz);gl.uniform1f(u.uF,F);gl.uniform3fv(u.uTint,tint);gl.uniform1f(u.uG,gloss);gl.uniform1f(u.uOnly,0);gl.uniform2f(u.uPw,o.m.pw,o.m.ph);
  const G=o.m.gem||0,sh=E?act.shine():null;gl.uniform1i(u.uMat,G);gl.uniform2f(u.uL,sh?sh[0]:0,sh?sh[1]:0);{const R=act&&act.live&&act.reel;if(R){gl.uniform4f(u.uRa,R[0],R[1],R[2],R[3]);gl.uniform4f(u.uRb,R[4],R[5],act.P.reel||0,0)}else gl.uniform4f(u.uRb,0,0,0,0)}if(sh||G)gl.uniform4fv(u.uAx,act?act.ax:[1,0,-.5,.5]);const hot=G||E&&(E.e>.01||E.w2>.01);if(hot&&!E){gl.uniform4f(u.uE,0,1,performance.now()/1000%600,0)}else if(hot){gl.uniform4f(u.uE,E.e,E.fr,act.T,act.kind);gl.uniform3f(u.uW,E.w0,E.w1,E.w2);gl.uniform4fv(u.uAx,act.ax);gl.uniform3fv(u.uC,act.col);gl.uniform3fv(u.uK,act.key)}else{gl.uniform4f(u.uE,0,1,0,0);gl.uniform3f(u.uW,-9,1,0)}
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,o.t);gl.uniform1i(u.uT,0);gl.bindVertexArray(m.a);const ty=D.big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,b=D.big?4:2;let c=Math.cos(ry)*Math.cos(rx);if(g&&!act.def.parts)c*=act.face;const run=L=>{for(const q of L){const[f,n]=D[q];if(n)gl.drawElements(gl.TRIANGLES,n,ty,f*b)}};run(c<0?["front","wall","back"]:["back","wall","front"]);
  if(hot){try{Q=Q||mk(VQ,FQ)}catch(e){Q=null}if(Q){const old=gl.getParameter(gl.FRAMEBUFFER_BINDING),bw=Math.max(8,Math.round(W/3)),bh=Math.max(8,Math.round(H/3)),B=buf(bw,bh);gl.bindFramebuffer(gl.FRAMEBUFFER,B.f);gl.viewport(0,0,bw,bh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);gl.bindTexture(gl.TEXTURE_2D,o.t);gl.uniform1f(u.uOnly,1);run(["back","front"]);gl.enable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,old);gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.useProgram(Q.p);gl.bindTexture(gl.TEXTURE_2D,B.t);gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(Q.u.uT,0);gl.uniform2f(Q.u.uS,bw/B.w,bh/B.h);gl.uniform2f(Q.u.uP,1/B.w,1/B.h);gl.uniform1f(Q.u.uA,1.15);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3)}}
  if(act&&act.layers&&act.layers.length){try{if(!Au){Au={...mk(VA,FA),b:gl.createBuffer(),a:gl.createVertexArray()}}}catch(e){Au=null;console.warn("3d",e.message)}if(Au){gl.useProgram(Au.p);const w=Au.u;gl.uniform4f(w.uM,x,y,size,W/H);gl.uniform3f(w.uR,rx,ry,rz);gl.uniform1f(w.uF,F);gl.uniform1f(w.uTm,performance.now()/1000%900);gl.uniform1i(w.uT,0);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(Au.a);gl.bindBuffer(gl.ARRAY_BUFFER,Au.b);for(const L of act.layers){const k=act.aura(gl,L);if(!k)continue;gl.bindTexture(gl.TEXTURE_2D,L.tex||o.t);gl.uniform3fv(w.uC,L.col);gl.uniform4f(w.uA,L.h||0,L.fill||0,L.neon??1,k);gl.uniform4f(w.uD,L.c?L.c[0]:act.dir[0],L.c?L.c[1]:act.dir[1],0,L.r||0);gl.bufferData(gl.ARRAY_BUFFER,L.V,gl.DYNAMIC_DRAW);[[1,3,0],[2,4,12]].forEach(([l,n,f])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,28,f)});gl.drawArrays(gl.TRIANGLES,0,L.V.length/7)}gl.enable(gl.DEPTH_TEST)}}
  if(g&&act.rn>1){try{Rb=Rb||{...mk(VR,FR),b:gl.createBuffer(),a:gl.createVertexArray()}}catch(e){Rb=null;console.warn("3d",e.message)}if(Rb){gl.useProgram(Rb.p);gl.uniform4f(Rb.u.uM,x,y,size,W/H);gl.uniform3f(Rb.u.uR,rx,ry,rz);gl.uniform1f(Rb.u.uF,F);gl.uniform3fv(Rb.u.uC,act.glow);gl.bindVertexArray(Rb.a);gl.bindBuffer(gl.ARRAY_BUFFER,Rb.b);gl.bufferData(gl.ARRAY_BUFFER,act.rib.subarray(0,act.rn*5),gl.DYNAMIC_DRAW);[[1,3,0],[2,2,12]].forEach(([l,n,f])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,20,f)});gl.enable(gl.DEPTH_TEST);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,act.rn);gl.depthMask(true)}}
  if(g&&act.np){try{if(!S){S={...mk(VP,FP),b:gl.createBuffer(),e:gl.createBuffer(),a:gl.createVertexArray()};const q=new Uint16Array(1600*6);for(let i=0;i<1600;i++)q.set([0,1,2,2,1,3].map(k=>i*4+k),i*6);gl.bindVertexArray(S.a);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,S.e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,q,gl.STATIC_DRAW)}}catch(e){S=null;console.warn("3d",e.message)}if(S){gl.useProgram(S.p);gl.uniform4f(S.u.uM,x,y,size,W/H);gl.uniform3f(S.u.uR,rx,ry,rz);gl.uniform1f(S.u.uF,F);gl.bindVertexArray(S.a);gl.bindBuffer(gl.ARRAY_BUFFER,S.b);gl.bufferData(gl.ARRAY_BUFFER,act.pts.subarray(0,act.np*56),gl.DYNAMIC_DRAW);[[1,3,0],[2,3,12],[3,4,24],[4,4,40]].forEach(([l,n,f])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,56,f)});gl.enable(gl.DEPTH_TEST);gl.depthMask(false);gl.drawElements(gl.TRIANGLES,act.np*6,gl.UNSIGNED_SHORT,0);gl.depthMask(true)}}gl.bindVertexArray(null)}
 return{draw,mk}}
function view(canvas,{px=1,keep=14}={}){const gl=canvas.getContext("webgl2",{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:px===0});if(!gl)return null;const K=kit(gl);if(!K)return null;
 const an=gl.getExtension("EXT_texture_filter_anisotropic"),got=new Map();let Ed=null;
 /* the picture and its object, ready to draw; keeps the last few */
 async function load(src,N){const k=src+"@"+N;if(got.has(k)){const o=got.get(k);got.delete(k);got.set(k,o);return o}const im=await img(src),m=await mesh(src,N,im);if(!m)return null;if(got.has(k))return got.get(k);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m.tex||im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);
  const o={...vao(gl,m),t,im,key:key(src),ax:lie(m.v)};got.set(k,o);if(got.size>keep){const[f,x]=got.entries().next().value;got.delete(f);x.free();gl.deleteTexture(x.t)}return o}
 function draw(o,q={}){const W=q.w||canvas.width,H=q.h||canvas.height;gl.viewport(0,0,W,H);if(!q.keep){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}K.draw(o,{...q,w:W,h:H});if(q.act&&q.act.live){/* sparks and light fade out before the edge of the window */if(!Ed){Ed=K.mk(VQ,FE)}gl.useProgram(Ed.p);gl.uniform2f(Ed.u.uS,W,H);gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.SRC_ALPHA);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}}
 return{gl,load,draw,canvas}}
return{view,kit,lie,key,mesh,vao,build,LIGHT,has:s=>!!key(s),spin:s=>{const k=key(s);return!!k&&"wgm".includes(M()[k][0])}}})();
