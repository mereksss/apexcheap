/* How each item is handled when it is inspected, after its animation in the game: rings spin on a finger, axes are tossed and caught,
   the fan snaps open, the butterfly knife flips its handles, guns are turned to both sides and kick. u runs 0 to 1. */
window.MOVES=(()=>{
"use strict";
const S=Math.sin,P=Math.PI,cl=x=>Math.max(0,Math.min(1,x)),io=x=>x<.5?8*x*x*x*x:1-Math.pow(-2*x+2,4)/2,eo=x=>1-Math.pow(1-x,3),bump=(u,a,b)=>u<=a||u>=b?0:S((u-a)/(b-a)*P),seg=(u,a,b)=>cl((u-a)/(b-a));
/* wind up, turn, settle */
const turn=(u,n,back=16,end=.74)=>-back*S(cl(u/.18)*P)*(1-seg(u,.18,.2))+360*n*io(seg(u,.12,end))+7*S(seg(u,end,1)*P*2)*(1-seg(u,end,1));
/* while it spins, the finger it spins on comes to the middle, so the whole circle stays in view */
const mid=(u,a=.04,b=.94)=>{const x=seg(u,a,a+.2),y=1-seg(u,b-.24,b);return x*x*(3-2*x)*y*y*(3-2*y)};
const ring=(p,n=2,dir=-1)=>({p,d:2.3,f:u=>({rz:dir*turn(u,n),mid:.8*mid(u),sc:1-.3*mid(u)})});
const toss=(dir=1,n=1,p=[.5,.5])=>({p,d:1.9,f:u=>({rz:dir*turn(u,n,12,.7),dy:.05*bump(u,0,.18)-.13*bump(u,.14,.7)+.035*bump(u,.7,.88),ry:16*bump(u,.1,.75),sc:1-.13*bump(u,.1,.76)})});
const twirl=(dir=1,n=1,p=[.5,.5])=>({p,d:2.1,f:u=>({rz:dir*turn(u,n),ry:28*S(seg(u,.1,.8)*P*2),rx:-14*bump(u,.1,.8),dx:.03*S(seg(u,.1,.8)*P*2),sc:1-.14*bump(u,.05,.85)})});
const swing=dir=>({p:[.5,.82],d:2,f:u=>({rz:dir*(-26*bump(u,0,.4)+38*bump(u,.34,.7)-7*bump(u,.68,.9)),dy:.05*bump(u,.4,.62),sc:1+.05*bump(u,.3,.7)})});
const hover={p:[.5,.5],d:2.6,f:u=>({dy:-.06*bump(u,0,1),ry:46*S(u*P*2),rz:-4*S(u*P*2),sc:1+.05*bump(u,0,1)})};
const FLIP={
 "wraith-kunai":ring([.87,.13]),"wraith-hope-dawn":ring([.88,.12]),"raptor-claw":ring([.88,.83],2,1),
 "bloodhound-ravens-bite":toss(-1),"bloodhound-winter":toss(-1),"rampart-wrench":toss(1),"buster-sword":swing(-1),"gibraltar-club":toss(-1),
 "valkyrie-suzaku":twirl(1,2,[.5,.5]),"revenant-scythe":twirl(-1,1,[.6,.45]),"revenant-death-grip":twirl(-1,1,[.6,.45]),"crypto-biwon":twirl(1,1,[.78,.78]),"crypto-durumi":twirl(1,1,[.78,.78]),"lifeline-sticks":twirl(1,2,[.45,.42]),
 "bangalore-cold":twirl(-1,1),"bangalore-emerald-edge":twirl(-1,1),"caustic-hammer":swing(-1),
 "ash-link":{p:[.55,.04],d:2.2,f:u=>({rz:turn(u,2,24,.78),dx:.04*S(seg(u,.1,.8)*P*4),mid:.85*mid(u),sc:1-.36*mid(u)})},
 "fuse-razor":{p:[.4,.6],d:2,f:u=>({rz:-14*bump(u,0,.35)+5*S(seg(u,.3,.95)*P*8)*(1-seg(u,.3,.95)),ry:20*bump(u,.05,.8),sc:1+.05*bump(u,.2,.8)})},
 "horizon-gravity":hover,"mirage-statue":hover,"shards-heirloom":hover,
 "seer-showstoppers":{p:[.5,.5],d:2.2,f:u=>({rz:720*io(seg(u,.04,.92)),sc:1-.08*bump(u,0,.25)+.08*bump(u,.3,.9)})},
 "pathfinder-boxing":{p:[.5,.6],d:1.9,f:u=>({sc:1-.07*bump(u,0,.16)+.2*bump(u,.13,.36)-.05*bump(u,.36,.48)+.24*bump(u,.46,.72),rz:-7*bump(u,.1,.4)+9*bump(u,.42,.76),dx:-.03*bump(u,.12,.4)+.03*bump(u,.44,.76),dy:-.03*bump(u,.1,.76)})},
 "wattson-reader":{p:[.6,.6],d:2,f:u=>({ry:-32*bump(u,0,.55)+24*bump(u,.45,.95),rz:4*S(seg(u,.2,.8)*P*10)*(1-seg(u,.2,.8)),rx:8*bump(u,0,1)})},
 /* folds shut, then snaps open around its hinge */
 "loba-fan":{p:[.535,.8],d:2,still:1,f:u=>({fan:u<.4?1-io(seg(u,0,.36)):eo(seg(u,.5,.72)),rz:-24*io(seg(u,0,.4))+30*eo(seg(u,.48,.72))-6*io(seg(u,.74,1)),dy:.02*bump(u,.3,.7)})},
 /* blade, left handle, right handle: each turns on its own pin */
 "octane-knife":{p:[.33,.46],d:2.5,still:1,
  parts:[["0 0,20% 0,45% 32%,47% 38%,43% 42%,45% 50%,49% 57%,57% 70%,51% 71%,43% 60%,36% 57%,31% 48%,28% 43%,16% 42%,16% 36%,0 11%",[.33,.44]],["19% 41.5%,31% 41.5%,33% 47%,34.5% 53%,39% 58%,43% 62%,45% 70%,57% 88%,57% 93%,42% 93.5%,32% 100%,23% 100%,23% 96%,33% 90%,27% 68%,22% 50%",[.255,.445]],["35% 41%,39% 38.5%,51% 40%,100% 79%,100% 87.5%,83% 87.5%,40% 47.5%,35.5% 44%",[.405,.423]]],
  f:u=>({rz:-20*bump(u,0,.3)+360*io(seg(u,.34,.72))+6*S(seg(u,.78,1)*P*2)*(1-seg(u,.78,1)),dy:.02*bump(u,.1,.9),sc:1-.17*bump(u,.02,.95),part:[0,360*io(seg(u,.36,.8)),-360*io(seg(u,.06,.5))]})}};
FLIP["pathfinder-belva"]=FLIP["pathfinder-boxing"];FLIP["octane-prototype"]=ring([.3,.42],2);
/* any gun: look at one side, then the other, then it kicks */
const gun={p:[.62,.55],d:2.5,f:u=>({ry:-38*bump(u,.02,.46)+30*bump(u,.4,.76),rz:-9*bump(u,.02,.46)+8*bump(u,.4,.76)-7*bump(u,.8,.96),rx:10*bump(u,.02,.76),dx:.03*bump(u,.8,.96),sc:1+.06*bump(u,.05,.76)})};
const legend={p:[.5,.9],d:2.4,f:u=>({ry:22*S(u*P*2),sc:1+.03*bump(u,0,1)})};
/* real clips of the same item in the game, by the players who filmed them */
const CLIP={"raptor-claw":"eX9v6NnokDU","octane-knife":"zmZNOyhpfB4","octane-prototype":"9PF5irQoEgI","ash-link":"INUd5s7cnI8","bloodhound-ravens-bite":"LTThqrtTZOw","bloodhound-winter":"gHqkJcPRYD8","horizon-gravity":"7udypGR-xGw","valkyrie-suzaku":"61pcqf4CDm4","lifeline-sticks":"t6VbgO0In0k","pathfinder-boxing":"VixMN00cGtg","revenant-scythe":"MF1_OE0NsRE","rampart-wrench":"NmLPNagQPGY","wattson-reader":"FEoyexObA1Q","loba-fan":"XJ8NSqUZCng","seer-showstoppers":"AsKh6fwbmXM","wraith-hope-dawn":"sxCqjs_Rhz0","wraith-kunai":"CAPifZWRTNM","bangalore-cold":"Keora8UpAoQ","fuse-razor":"OZVtMQA8wN0"};
/* YouTube link of any kind, a video file, or anything else */
function video(url){
 const s=String(url||"").trim();if(!s)return null;
 const m=s.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|live\/|embed\/|v\/))([\w-]{11})/i)||s.match(/^([\w-]{11})$/);
 if(m){const t=s.match(/[?&#](?:t|start)=(?:(\d+)h)?(?:(\d+)m)?(\d+)?s?/i),at=t?Number(t[1]||0)*3600+Number(t[2]||0)*60+Number(t[3]||0):0;return{yt:m[1],at,url:`https://www.youtube.com/watch?v=${m[1]}${at?`&t=${at}s`:""}`}}
 if(!/^https:\/\//i.test(s))return null;return/\.(mp4|webm)(\?|$)/i.test(s)?{file:s,url:s}:{url:s};
}
return{of:it=>it.sort==="P"||/^apex-/.test(it.id)?legend:FLIP[it.id]||gun,clip:it=>CLIP[it.id]||"",video};
})();
