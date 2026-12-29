/* puts a picture on the graphics chip. An iPhone sometimes hands over an empty picture, and an empty texture is drawn as a black card.
   So a new texture is see-through from the start, every picture is looked at first, and an empty one is asked for again. Resolves to true once it is really there */
window.AC_TEX=(()=>{let c=null;const own=matchMedia("(hover:none) and (pointer:coarse)").matches||/^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent),wait=t=>new Promise(r=>setTimeout(r,t));
const blank=(gl,id)=>{gl.bindTexture(gl.TEXTURE_2D,id);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)};
function pixels(im){const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height;if(!W||!H)return null;const k=Math.min(1,2048/Math.max(W,H)),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k));c=c||document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d",{willReadFrequently:true});if(!g)return null;g.clearRect(0,0,w,h);g.drawImage(im,0,0,w,h);const d=g.getImageData(0,0,w,h).data;c.width=c.height=1;let n=0;for(let i=3;i<d.length;i+=68)if(d[i]>8&&++n>12)return{w,h,d};return null}
async function put(gl,id,im,pre=true){for(let i=0;i<7;i++){if(gl.isContextLost())return false;try{const p=own?pixels(im):null;if(!own||p){let e=0;while(gl.getError()&&e++<8);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,id);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);
   if(p)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,p.w,p.h,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(p.d.buffer,p.d.byteOffset,p.d.byteLength));else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
   if(!gl.getError()){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.getError()?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return true}blank(gl,id)}}catch(e){}
  await wait(90*(i+1));if(i>0&&im.src){const n=new Image();n.src=im.src;try{await n.decode();im=n}catch(e){}}}return false}
return{put,blank}})();
/* How the page moves on a computer: the wheel glides, heavy light effects rest while you scroll, and a slow computer gets the light version by itself. */
(()=>{"use strict";
const W=window,D=document,R=Math,mq=q=>matchMedia(q).matches,PH=mq("(max-width:760px),(hover:none) and (pointer:coarse)"),calm=mq("(prefers-reduced-motion:reduce)");
W.AC_BUSY=false;W.AC_SLOW=false;if(PH)return;
/* everything that draws light looks at AC_BUSY before it starts */
let bt=0;addEventListener("scroll",()=>{W.AC_BUSY=true;clearTimeout(bt);bt=setTimeout(()=>{W.AC_BUSY=false},110)},{passive:true});
/* a mouse wheel moves in steps of 100 pixels: glide there. A touchpad already glides, so it is left alone */
if(!calm){let to=0,y=0,raf=0,last=0,set=-1;
 const inner=e=>{for(const n of e.composedPath()){if(n===D.body||n===D.documentElement||n===D)return false;if(n.nodeType===1&&n.scrollHeight>n.clientHeight+2&&/auto|scroll/.test(getComputedStyle(n).overflowY))return true}return false};
 const go=t=>{raf=0;if(R.abs(scrollY-set)>3){return}const dt=R.min(.05,(t-last)/1000||.016);last=t;y+=(to-y)*(1-R.exp(-dt*10.5));if(R.abs(to-y)<.6)y=to;D.documentElement.scrollTo({top:y,behavior:"instant"});set=scrollY;if(y!==to)raf=requestAnimationFrame(go)};
 addEventListener("wheel",e=>{if(e.ctrlKey||e.shiftKey||e.defaultPrevented||W.AC_SLOW||R.abs(e.deltaX)>R.abs(e.deltaY))return;const step=e.wheelDeltaY;if(!step||R.abs(step)%120||e.deltaMode===0&&R.abs(e.deltaY)<48)return;if(D.body.classList.contains("modal-open")||D.querySelector("dialog[open]")||inner(e))return;
  e.preventDefault();const max=D.documentElement.scrollHeight-innerHeight,d=e.deltaMode===1?e.deltaY*34:e.deltaMode===2?e.deltaY*innerHeight:e.deltaY;if(!raf){y=scrollY;to=y;set=scrollY;last=performance.now()}to=R.max(0,R.min(max,to+d*1.1));if(!raf)raf=requestAnimationFrame(go)},{passive:false});
 for(const k of["keydown","pointerdown"])addEventListener(k,()=>{if(raf){cancelAnimationFrame(raf);raf=0}},{passive:true})}
/* the real speed of this computer, measured while the page is open and nobody scrolls */
if(!calm){let n=0,bad=0,l=0,t0=0;const look=t=>{const d=t-l;l=t;if(!t0)t0=t;if(!D.hidden&&d<400&&t-t0>3500){n++;if(d>27)bad++;if(n>=110){if(bad>66){W.AC_SLOW=true;D.documentElement.classList.add("lite");return}n=bad=0;if(t-t0>40000)return}}requestAnimationFrame(look)};addEventListener("load",()=>setTimeout(()=>requestAnimationFrame(look),2500))}
/* the menu comes back when you scroll up */
const h=D.querySelector(".ac-header");if(h){let was=scrollY,up=0;addEventListener("scroll",()=>{const y=scrollY,d=y-was;was=y;up=d<0?up-d:0;const top=y<innerHeight*.9;if(top)h.classList.remove("back");else if(d>2)h.classList.remove("back");else if(up>70)h.classList.add("back")},{passive:true})}
})();
