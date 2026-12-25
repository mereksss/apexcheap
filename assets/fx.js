/* Living worlds and reactive item energy. One small WebGL2 engine, used by the opening screen, the cards and the account page.
   The item pictures themselves are never redrawn: the engine only adds light on top of them. */
window.FX=(()=>{
"use strict";
const WORLD={bangalore:"smoke",horizon:"gravity",shards:"magma",wraith:"rift",raptor:"hex",ash:"portal",valkyrie:"dive",bloodhound:"predator",octane:"toxic",caustic:"toxic",crypto:"volt",wattson:"volt",revenant:"rift",loba:"dawn",seer:"gravity",fuse:"magma",rampart:"smoke",mirage:"dawn",gibraltar:"smoke",lifeline:"volt",pathfinder:"dive",buster:"reactor"};
const BY_ID={"wraith-hope-dawn":"dawn","bloodhound-winter":"frost","revenant-death-grip":"predator","octane-prototype":"reactor","bangalore-emerald-edge":"toxic"};
/* two energy colours, page hue, and how the text is laid out */
const LOOK={smoke:[[1,.62,.16],[1,.9,.5],98,"a"],gravity:[[.42,.5,1],[1,.72,.35],285,"b"],magma:[[1,.34,.05],[1,.78,.3],40,"a"],rift:[[.25,.55,1],[.75,.9,1],262,"c"],hex:[[1,.16,.2],[1,.6,.5],18,"b"],reactor:[[.3,.5,1],[1,.55,.2],258,"a"],portal:[[.1,.95,.9],[.8,1,.95],195,"c"],dawn:[[1,.55,.25],[1,.85,.6],45,"a"],predator:[[1,.22,.08],[1,.7,.25],25,"b"],dive:[[1,.42,.3],[1,.85,.65],15,"c"],toxic:[[.35,1,.25],[.85,1,.4],140,"a"],volt:[[.35,.75,1],[1,.92,.5],225,"b"],frost:[[.45,.85,1],[.9,1,1],225,"c"]};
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
const SRC={
smoke:`vec3 w(vec2 p,vec2 q){float t=uT;float d=fbm(p*1.5+vec2(t*.05,-t*.07)+1.5*fbm(p*2.1-vec2(t*.04,t*.03)));float d2=fbm(p*3.1+vec2(-t*.08,-t*.12)+d*2.);
 vec3 c=mix(vec3(.05,.06,.035),vec3(.2,.21,.09),q.y);float l=exp(-dot(p,p)*(1.7-.5*uC));c+=vec3(1.,.55,.16)*l*(.18+1.15*d*d);c=mix(c,vec3(.42,.42,.25)*(.35+l),smoothstep(.38,.8,d)*.72);c+=vec3(1.,.42,.1)*pow(d2,3.)*l*1.6;
 for(int i=0;i<6;i++){float f=float(i),k=fract(t*(.07+.012*f)+f*.37);vec2 a=vec2(-1.3+f*.52+.3*sin(f*4.),1.15),dr=normalize(vec2(.34,-1.));vec2 r=p-a;float al=dot(r,dr),hd=k*3.2;float ds=abs(r.x*dr.y-r.y*dr.x);float tr=smoothstep(hd-.9,hd,al)*step(al,hd);c+=vec3(1.,.6,.22)*tr*tr*(.0035/(ds+.0022))*.6;c+=vec3(1.,.85,.5)*.0009/(dot(p-(a+dr*hd),p-(a+dr*hd))+.0006);}
 return c+vec3(1.,.6,.2)*bits(p,3.,.09,vec2(.12,-.4))*.5;}`,
gravity:`vec3 w(vec2 p,vec2 q){float t=uT,r=length(p);vec2 ln=p*(1.-.16/(r*r+.06));float st=pow(h1(floor(ln*120.)),90.)*(.5+.5*sin(t+h1(floor(ln*120.))*40.));vec3 c=vec3(.028,.018,.07)+vec3(.17,.09,.36)*pow(fbm(ln*1.7+t*.02),2.)*1.8+st;
 vec2 d=rt(-.38)*p;d.y*=3.1;float rd=length(d);vec2 pr=rt(t*.55/(rd*rd+.25)+rd*2.)*d;float n=fbm(pr*3.4)*.75+fbm(pr*9.)*.4;float ds=smoothstep(.46,.6,rd)*exp(-(rd-.55)*2.1)*(.12+2.4*n*n);vec3 dc=mix(vec3(1.,.8,.48),vec3(.5,.26,1.),smoothstep(.55,1.5,rd));
 float up=smoothstep(.09,0.,abs(r-.5+.03*n))*(.35+n);vec3 hole=c*smoothstep(.36,.5,r)+vec3(1.,.72,.42)*up*.55+vec3(.7,.75,1.)*.006/(abs(r-.43)+.007);
 c=mix(hole,hole*.35,smoothstep(0.,.25,ds)*.4)+dc*ds*(1.1+.8*uC);float j=exp(-abs((rt(-.38)*p).x)*26.)*exp(-abs((rt(-.38)*p).y)*1.1);return c+vec3(.35,.42,1.)*j*(.12+.7*uC)*(.6+.6*ns(vec2(p.y*5.-t*3.,1.)));}`,
magma:`vec3 w(vec2 p,vec2 q){float t=uT;vec2 s=p;s.y=s.y*1.15;vec2 g=s*2.1+vec2(0.,t*.018)+.55*vec2(fbm(s*2.4),fbm(s*2.4+8.));vec3 v=vor(g);float e=v.y-v.x;float fl=.35+.9*fbm(s*2.2-vec2(t*.05,t*.12));float hot=exp(-e*(13.-5.*uC))*fl;vec3 v2=vor(g*2.7+3.);float e2=exp(-(v2.y-v2.x)*20.)*fl*.45;
 float rk=fbm(s*7.)*.6+.4*v.z;vec3 c=vec3(.085,.04,.045)*(.45+1.1*rk);c+=vec3(1.,.2,.02)*(hot*1.25+e2)+vec3(1.,.72,.26)*pow(hot,3.)*1.3;c+=vec3(1.,.3,.06)*exp(-dot(p,p)*2.)*(.22+.25*uC);
 c+=vec3(1.,.55,.18)*bits(p+vec2(.06*sin(p.y*5.+t),0.),2.6,.1,vec2(.08,-.75))*(.8+uC);return c*(1.-.35*smoothstep(.2,1.,q.y));}`,
rift:`vec3 w(vec2 p,vec2 q){float t=uT;vec2 a=vec2(fbm(p*1.3+t*.06),fbm(p*1.3+4.2-t*.05));vec2 b=vec2(fbm(p*1.6+2.6*a+t*.09),fbm(p*1.6+2.6*a+9.1));float f=fbm(p*1.5+3.*b);float rg=pow(1.-abs(2.*f-1.),7.);vec3 c=mix(vec3(.012,.02,.07),vec3(.05,.13,.42),smoothstep(.2,.8,f));c+=vec3(.16,.42,1.)*rg*(.75+.8*uC)+vec3(.45,.3,1.)*pow(b.x,4.)*1.2;
 vec2 r=rt(.42)*p;float x=r.x-.17*(fbm(vec2(r.y*2.2-t*.35,t*.12))-.5)*2.;float wd=(.05+.09*uC)*exp(-r.y*r.y*1.5);float ed=abs(abs(x)-wd);c=mix(c,mix(vec3(.02,.05,.2),vec3(.35,.75,1.6),pow(fbm(vec2(r.y*3.-t*.9,x*9.)),2.)*2.2),smoothstep(wd,wd*.4,abs(x)));c+=vec3(.35,.65,1.)*(.007/(ed+.006))*exp(-r.y*r.y*.9);
 return c+vec3(.6,.8,1.)*bits(r,3.2,.07,vec2(.5,.1))*.6;}`,
hex:`vec3 w(vec2 p,vec2 q){float t=uT,hz=-.16;vec3 c;float up=p.y-hz;if(up<0.){float z=.34/(-up+.035);vec2 g=vec2(p.x*z*1.7,z*1.7+t*.28);const vec2 s=vec2(1.,1.732);vec4 hc=floor(vec4(g,g-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(g-hc.xy*s,g-(hc.zw+.5)*s);vec2 u=dot(h.xy,h.xy)<dot(h.zw,h.zw)?h.xy:h.zw;vec2 id=dot(h.xy,h.xy)<dot(h.zw,h.zw)?hc.xy:hc.zw+9.;vec2 a=abs(u);float hx=max(dot(a,s*.5),a.x);float ln=smoothstep(.4,.49,hx);float rr=length(vec2(p.x*z,z-2.6));float wv=pow(.5+.5*cos(rr*2.1-t*1.7),18.);float fade=exp(-z*.12);
  c=vec3(.05,.008,.016)+vec3(.9,.07,.1)*ln*(.22+1.6*wv)*fade+vec3(.75,.05,.08)*step(.8,h1(id))*(.1+.75*wv+.4*uC)*fade;}
 else{c=mix(vec3(.4,.03,.05),vec3(.045,.008,.02),smoothstep(0.,.75,up));for(int i=0;i<4;i++){float f=float(i);vec2 r=rt(-.62)*(p-vec2(-.05+.3*f,.35));float cv=r.x+.18*r.y*r.y;c+=vec3(1.,.12,.14)*(.0055/(abs(cv-.02*sin(t*.5+f))+.007))*smoothstep(1.05,.1,abs(r.y))*(.5+.75*uC);}c+=vec3(.6,.05,.07)*pow(fbm(p*2.+vec2(t*.05,0.)),2.);}
 c+=vec3(1.,.2,.18)*.012/(abs(up)+.018)*exp(-p.x*p.x*.5);return c+vec3(1.,.35,.3)*bits(p,3.,.07,vec2(.1,-.28))*.55;}`,
reactor:`vec3 w(vec2 p,vec2 q){float t=uT;vec2 r=rt(.26)*p;vec3 c=vec3(.016,.022,.06)+vec3(.05,.08,.24)*exp(-r.y*r.y*2.);for(int i=0;i<9;i++){float f=float(i);float y=(f-4.)*.15+.2*(fbm(vec2(r.x*.8-t*(.35+.05*f),f*3.7))-.5)*(1.+f*.1);float a=.0042/(abs(r.y-y)+.0032);float pk=.25+1.5*pow(ns(vec2(r.x*2.4-t*(1.4+.2*f),f*9.)),3.);c+=mix(vec3(.2,.4,1.),vec3(1.,.45,.12),step(5.5,mod(f*4.,9.)))*a*pk*(.65+.9*uC);}
 float pl=abs(fract(r.x*1.15-t*.12)-.5);c+=vec3(.1,.18,.5)*smoothstep(.47,.5,pl)*exp(-r.y*r.y*3.)*1.2;float m=fbm(r*vec2(1.5,5.)-vec2(t*.8,0.));return c+vec3(.12,.25,.85)*m*m*exp(-r.y*r.y*4.)*1.2+vec3(1.,.7,.4)*bits(r,2.8,.06,vec2(-1.3,0.))*.5;}`,
portal:`vec3 w(vec2 p,vec2 q){float t=uT,r=length(p);vec2 s=rt(1.7/(r+.35)-t*.16)*p;float n=fbm(s*2.6)+.5*fbm(s*6.);float R=.6+.05*uC+.06*(fbm(normalize(p+1e-4)*2.4+t*.35)-.5);vec3 bg=mix(vec3(.008,.035,.05),vec3(.02,.13,.15),q.y)+vec3(.03,.2,.22)*pow(fbm(p*1.6+vec2(t*.04,-t*.02)),2.);vec3 in_=vec3(.0,.09,.1)+vec3(.05,.72,.7)*pow(n*.72,3.)*1.6+vec3(.75,1.,.95)*pow(max(0.,1.-r*1.6),3.)*.35;vec3 c=mix(bg,in_,smoothstep(R+.012,R-.02,r));
 float e=abs(r-R);c+=vec3(.12,.95,.9)*(.011/(e+.007))*(.55+.8*fbm(s*7.));for(int i=0;i<3;i++){float f=float(i);float k=r-(R+.14+.11*f);vec2 u=rt(t*(.12+.07*f)*(mod(f,2.)*2.-1.))*p;float ag=atan(u.y,u.x);c+=vec3(.12,.7,.68)*smoothstep(.005,0.,abs(k))*step(.35,fract(ag*(1.6+f)/6.2831*4.))*.55;}
 return c+vec3(.75,1.,.97)*bits(p,3.6,.08,vec2(.14,.34))*.5;}`,
dawn:`vec3 w(vec2 p,vec2 q){float t=uT;vec2 u=q;float a=uR.x/uR.y;if(a<1.777)u.x=(q.x-.5)*a/1.777+.62;else u.y=(q.y-.5)*1.777/a+.56;u.x+=.0025*sin(u.y*18.+t*.7);float cl=smoothstep(.36,.6,u.y);u+=cl*.006*vec2(fbm(u*7.+t*.12)-.5,0.);vec3 c=texture(uTex,vec2(u.x,1.-u.y)).rgb;c=pow(c,vec3(1.35));c=mix(c,c*vec3(1.35,.86,.62)+vec3(.09,.02,0.),.7);
 vec2 sn=vec2(.91,.7);vec2 d=(u-sn)*vec2(1.777,1.);float an=atan(d.y,d.x);float ry=pow(.5+.5*ns(vec2(an*9.,t*.11)),2.)*pow(.5+.5*ns(vec2(an*21.,-t*.16)),1.5);c+=vec3(1.,.55,.22)*ry*exp(-length(d)*1.5)*(1.1+uC);c+=vec3(1.,.7,.35)*.03/(length(d)+.05);return c*1.15+vec3(1.,.75,.6)*bits(p,3.4,.09,vec2(.22,.16))*.5;}`,
predator:`vec3 w(vec2 p,vec2 q){float t=uT;vec2 u=vec2(p.x*1.7,p.y*1.15-t*.42);float n=fbm(u*1.5+1.3*fbm(u*2.1+vec2(0.,-t*.3)));float hg=q.y*1.25+.16-.13*uC;float f=clamp((n*1.25-hg)*1.9+.12,0.,1.);float th=fbm(u*3.3+n*2.);vec3 c=vec3(.045,.008,.012)+vec3(.1,.012,.012)*(1.-q.y);c+=vec3(.85,.05,.02)*f*(.55+.7*th)+vec3(1.,.4,.07)*pow(f,2.6)*(.35+1.1*th*th)+vec3(1.,.8,.4)*pow(f*th*1.55,6.)*.8;
 c+=vec3(.9,.1,.04)*exp(-dot(p,p)*2.1)*(.2+.3*uC);return c+vec3(1.,.5,.15)*bits(p+vec2(.05*sin(p.y*6.+t),0.),2.7,.1,vec2(.06,-.95))*(.8+uC);}`,
dive:`vec3 w(vec2 p,vec2 q){float t=uT;vec2 o=p-vec2(.05,.12);float r=length(o)+1e-3;vec2 d=o/r;float z=log(r)*1.9-t*.42;float a=ns(vec2(d.x*3.+d.y*5.1,z*1.6)+4.);float n=fbm(vec2(d.x*2.6,z)+vec2(d.y*3.1,0.))*.8+.45*fbm(vec2(d.y*6.+2.,z*2.2+d.x*4.));vec3 sky=mix(vec3(1.,.62,.36),vec3(.36,.07,.13),smoothstep(0.,1.15,r));vec3 c=sky*(.55+.25*uC);c=mix(c,vec3(1.,.86,.76)*mix(.95,.42,smoothstep(.2,1.3,r)),smoothstep(.55,.95,n)*smoothstep(.06,.45,r)*.8);
 float ln=pow(ns(vec2((d.x*7.+d.y*11.)*5.,z*.7+t*.9)),14.)*smoothstep(.25,1.,r);c+=vec3(1.,.8,.65)*ln*(1.2+2.*uC);c+=vec3(1.,.72,.42)*exp(-r*r*7.)*.7;return c*.82;}`,
toxic:`vec3 w(vec2 p,vec2 q){float t=uT;float d=fbm(p*1.4+vec2(t*.04,-t*.09)+1.7*fbm(p*2.-t*.05));vec3 c=mix(vec3(.012,.05,.025),vec3(.05,.3,.06),d*d*1.7);c+=vec3(.42,1.,.18)*pow(d,5.)*2.1*(1.+uC);c+=vec3(.25,.9,.2)*exp(-dot(p,p)*2.4)*.22;for(int i=0;i<11;i++){float f=float(i);float k=fract(t*(.035+.012*h1(vec2(f,2.)))+h1(vec2(f,7.)));vec2 b=vec2((h1(vec2(f,1.))-.5)*3.1+.07*sin(t+f*2.),-1.+k*2.2);float R=.035+.085*h1(vec2(f,3.));float l=length(p-b);c+=vec3(.5,1.,.3)*(smoothstep(.012,0.,abs(l-R))*.5+smoothstep(R,0.,l)*.13+smoothstep(R*.32,0.,length(p-b-R*vec2(-.35,.4)))*.6)*sin(k*3.14);}return c;}`,
volt:`vec3 w(vec2 p,vec2 q){float t=uT;vec3 c=vec3(.012,.03,.08)+vec3(.05,.16,.4)*pow(fbm(p*1.6+t*.04),2.)*1.6;vec2 g=abs(fract(p*5.)-.5);c+=vec3(.06,.2,.45)*smoothstep(.485,.5,max(g.x,g.y))*.5*exp(-dot(p,p)*.6);for(int i=0;i<5;i++){float f=float(i);vec2 r=rt(f*.63+.25)*p;float k=(fbm(vec2(r.x*2.6+f*11.,t*.55+f))-.5)*.5+(fbm(vec2(r.x*9.+f*5.,t*1.1))-.5)*.13;float e=abs(r.y-k*smoothstep(1.35,.1,abs(r.x)));float v=.35+.65*ns(vec2(t*.6,f*7.));c+=mix(vec3(.3,.65,1.),vec3(1.,.88,.5),mod(f,2.))*(.0036/(e+.0028))*smoothstep(1.4,.35,abs(r.x))*v*(.6+uC);}return c+vec3(.6,.85,1.)*bits(p,3.6,.06,vec2(.3,-.3))*.5;}`,
frost:`vec3 w(vec2 p,vec2 q){float t=uT;vec3 v=vor(p*2.2+.4*fbm(p*2.));vec3 v2=vor(p*5.5+4.);float e=v.y-v.x;vec3 c=mix(vec3(.03,.09,.2),vec3(.2,.48,.72),v.z*.6+.3*q.y)*(.5+.5*v2.z);c+=vec3(.65,.92,1.)*(exp(-e*26.)*.75+exp(-(v2.y-v2.x)*34.)*.22)*(.7+.6*sin(t*.5+v.z*7.)*.4+uC*.6);c+=vec3(.5,.8,1.)*exp(-dot(p,p)*2.)*.25;return c+vec3(.95)*bits(p,3.2,.1,vec2(.12,.42))*.75;}`};
const VS=`#version 300 es
in vec3 a;in vec2 u;out vec2 v;void main(){v=u;gl_Position=vec4(a.xy,0.,a.z);}`;
const WMAIN=`in vec2 v;void main(){vec2 q=v;vec2 p=(q*uR-uA)/uR.y*1.55;vec3 c=w(p,q);c*=1.+.55*uC*uC*exp(-dot(p,p)*1.4);c=1.-exp(-max(c,0.)*1.28);c+=(h1(q*uR+uT)-.5)/170.;float g=dot(q-.5,vec2(.92*uS,.42));float n=.09*(ns(vec2(q.y*9.,uM*4.))-.5);float a=smoothstep(uM*1.5-.74,uM*1.5-.86,g+n);float ed=smoothstep(.05,0.,abs(g+n-(uM*1.5-.8)))*step(uM,.999);c+=vec3(.9,.85,.8)*ed*.35;O=vec4(c*a,a);}`;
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
 function warm(k){if(prog[k])return;const p=gl.createProgram(),sh=[];for(const[t,x]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,k==="item"?IFS:HEAD+SRC[k]+WMAIN]]){const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);gl.attachShader(p,o);sh.push(o)}
  gl.bindAttribLocation(p,0,"a");gl.bindAttribLocation(p,1,"u");gl.linkProgram(p);prog[k]={p,sh,u:null}}
 /* null until the graphics card has finished, so nothing ever waits for it */
 function make(k){warm(k);const g=prog[k];if(g.u)return g;if(g.bad||gl.isContextLost()||par&&!gl.getProgramParameter(g.p,par.COMPLETION_STATUS_KHR))return null;
  if(!gl.getProgramParameter(g.p,gl.LINK_STATUS)){g.bad=true;console.error("fx "+k+": "+g.sh.map(o=>gl.getShaderInfoLog(o)).join(" "));return null}
  g.u={};for(const n of["uR","uA","uP","uT","uC","uM","uS","uTex","uK","uL","uAx","uSz","uId"])g.u[n]=gl.getUniformLocation(g.p,n);return g}
 function picture(src,pad){const k=src+pad;let o=tex.get(k);if(o)return o;o={t:null,w:1,h:1,pad};tex.set(k,o);const im=new Image();im.onload=()=>{const S=768/Math.max(im.naturalWidth,im.naturalHeight),w=Math.round(im.naturalWidth*S),h=Math.round(im.naturalHeight*S),c=document.createElement("canvas"),P=Math.round(Math.max(w,h)*pad);c.width=w+2*P;c.height=h+2*P;c.getContext("2d").drawImage(im,P,P,w,h);
   o.t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o.t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);o.w=c.width;o.h=c.height;o.fx=c.width/w;o.fy=c.height/h;dirty&&dirty()};im.src=src;return o}
 let dirty=null;
 function quad(v){gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 return{gl,warm,ready:k=>!!make(k),set onload(f){dirty=f},preload:s=>picture(s,.24),
  clear(w,h,solid){gl.viewport(0,0,w,h);gl.clearColor(0,0,0,solid?1:0);gl.clear(gl.COLOR_BUFFER_BIT)},
  world(k,o){const g=make(k);if(!g)return false;const{p,u}=g;gl.useProgram(p);gl.uniform2f(u.uR,o.w,o.h);gl.uniform2f(u.uA,o.cx*o.w,(1-o.cy)*o.h);gl.uniform1f(u.uT,o.t);gl.uniform1f(u.uC,o.c||0);gl.uniform1f(u.uM,o.m==null?1:o.m);gl.uniform1f(u.uS,o.s||1);
   if(k==="dawn"){const x=picture("./assets/olympus.webp",0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,x.t||blank);gl.uniform1i(u.uTex,0)}quad([-1,-1,1,0,0,1,-1,1,1,0,-1,1,1,0,1,1,1,1,1,1]);return true},
  /* pts: function(sx,sy) giving [x,y,w] in clip space for picture-relative corners -.5....5 */
  item(src,pts,o){const x=picture(src,.24);if(!x.t)return false;const g=make("item");if(!g)return false;const{p,u}=g;gl.useProgram(p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,x.t);gl.uniform1i(u.uTex,0);gl.uniform1f(u.uT,o.t);gl.uniform1f(u.uC,o.c);gl.uniform1f(u.uId,o.id||0);gl.uniform3fv(u.uK,o.k);gl.uniform3fv(u.uL,o.l);const M=Math.max(x.w,x.h),r=(o.ang==null?-60:o.ang)*Math.PI/180;gl.uniform2f(u.uSz,x.w/M*1.48,x.h/M*1.48);gl.uniform2f(u.uAx,Math.cos(r),Math.sin(r));
   const a=x.fx/2,b=x.fy/2,v=[];for(const[sx,sy,tu,tv]of[[-a,-b,0,0],[a,-b,1,0],[-a,b,0,1],[a,b,1,1]])v.push(...pts(sx,sy),tu,tv);quad(v);return true}}}
const pick=it=>it?(/predator badge/i.test(it.label||"")?"predator":BY_ID[it.id]||WORLD[it.group]||(/magma|molten|forge|brimstone|fenrir|volcan|overheat|rampage/i.test(it.label||"")?"magma":/frost|winter/i.test(it.label||"")?"frost":/venom|toxic|poison|slither|biolum|lightning-bug/i.test(it.label||"")?"toxic":"reactor")):"predator";
/* one shared engine feeds every small view: cards, category tiles, account page */
const views=new Set();let sh=null,shc=null,rq=0,turn_=0,quality=1;
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const eye=new IntersectionObserver(es=>{for(const e of es){const v=e.target.__fx;if(v)v.on=e.isIntersecting}kick()},{rootMargin:"60px"});
function view(host,o){const v={host,c:0,want:0,on:false,seed:views.size*7.7+3,...o};v.cv=document.createElement("canvas");v.cv.className="fx-world";host.prepend(v.cv);if(o.items){v.fx=document.createElement("canvas");v.fx.className="fx-energy";(o.over||host).append(v.fx)}host.__fx=v;views.add(v);eye.observe(host);return v}
function drop(v){if(!v)return;views.delete(v);eye.unobserve(v.host);v.cv.remove();v.fx&&v.fx.remove()}
function tidy(){views.forEach(v=>v.host.isConnected||drop(v))}
function sizeOf(v){if(!v.w||v.stale){v.w=v.host.clientWidth;v.h=v.host.clientHeight;v.stale=false}return v.w>0}
function render(v,now){if(!sizeOf(v))return false;const t=now/1000+v.seed,k=Math.min(1,(v.max||430)*quality/Math.max(v.w,v.h)),w=Math.max(8,Math.round(v.w*k)),h=Math.max(8,Math.round(v.h*k));
 if(shc.width<w||shc.height<h){shc.width=Math.max(shc.width,w);shc.height=Math.max(shc.height,h)}
 const cut=(cv,w,h)=>{if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}cv.getContext("2d").drawImage(shc,0,shc.height-h,w,h,0,0,w,h)};
 sh.clear(w,h);if(!sh.world(v.world,{w,h,cx:v.cx||.5,cy:v.cy||.46,t,c:v.c}))return false;cut(v.cv,w,h);if(!v.shown){v.shown=true;v.cv.classList.add("in")}
 if(v.fx){const s=Math.min(1,760*quality/Math.max(v.w,v.h)),W=Math.round(v.w*s),H=Math.round(v.h*s);if(shc.width<W||shc.height<H){shc.width=Math.max(shc.width,W);shc.height=Math.max(shc.height,H)}sh.clear(W,H,true);if(v.c>.02){const L=LOOK[v.world];(v.items()||[]).forEach((it,i)=>{const r=it.deg*Math.PI/180,C=Math.cos(r),S=Math.sin(r);sh.item(it.src,(a,b)=>{const x=a*it.w,y=b*it.h;return[(it.x+x*C-y*S)/v.w*2-1,1-(it.y+x*S+y*C)/v.h*2,1]},{t,c:v.c,k:L[0],l:L[1],ang:it.ang,id:i*3.1})})}cut(v.fx,W,H)}return true}
let lt=0,slow=0;
function loop(now){rq=0;const dt=Math.min(.05,(now-lt)/1000||.016);slow+=((now-lt>30?1:0)-slow)*.05;lt=now;if(slow>.6&&quality>.45){quality*=.8;slow=0}
 const over=document.body.classList.contains("modal-open"),live=[...views].filter(v=>v.on&&(!over||v.modal));if(document.hidden||!live.length)return;const busy=live.filter(v=>v.c>.03||v.want>0||v.always),idle=live.filter(v=>!busy.includes(v));
 busy.forEach(v=>{v.c+=(v.want-v.c)*Math.min(1,dt*(v.want>v.c?2.6:3.4));render(v,now)});for(let i=0;i<Math.min(2,idle.length);i++)render(idle[turn_++%idle.length],now);
 rq=requestAnimationFrame(loop)}
function kick(){if(calm){views.forEach(v=>{if(v.on&&start()&&!v.done){v.c=v.want;v.done=render(v,9e3);if(!v.done)setTimeout(kick,160)}});return}if(!rq&&start()){lt=performance.now();rq=requestAnimationFrame(loop)}}
function start(){if(sh)return true;if(!views.size)return false;shc=document.createElement("canvas");shc.width=520;shc.height=400;sh=engine(shc);if(sh)sh.onload=()=>calm&&(views.forEach(v=>v.done=false),kick());return!!sh}
document.addEventListener("visibilitychange",()=>document.hidden||kick());addEventListener("resize",()=>{views.forEach(v=>{v.stale=true;v.done=false});kick()});
return{engine,LOOK,pick,view,drop,tidy,kick,calm,ok:(()=>{try{return!!document.createElement("canvas").getContext("webgl2")}catch(e){return false}})()};
})();
