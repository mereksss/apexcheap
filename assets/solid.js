/* front page: heirlooms and Legends in real 3D, once the page itself has loaded */
(()=>{"use strict";const go=()=>{if(!window.AC_TURN||!window.AC_D3)return;const L=matchMedia("(max-width:1020px)").matches,a=document.getElementById("stage"),b=document.getElementById("mains"),c=document.getElementById("inspect");
 if(a)AC_TURN.live(a,L?".lp-item":".lp-item,.lp-fan,.lp.on .lp-leg",{lead:i=>!i.classList.contains("lp-fan"),big:.3});
 if(b)AC_TURN.live(b,L?".mn-thing>img":".mn-thing>img,.mn-legs>img",{lead:i=>!i.parentElement.classList.contains("back")});
 if(c)AC_TURN.live(c,".sp-it>img",{big:.5,keep:true})};
 const wait=()=>(window.requestIdleCallback||(f=>setTimeout(f,400)))(go,{timeout:2500});document.readyState==="complete"?wait():addEventListener("load",wait)})();
