/* front page: heirlooms and Legends in real 3D, in the sections that are close to the screen, once the page itself has loaded */
(()=>{"use strict";const near=(el,f)=>el&&new IntersectionObserver((e,o)=>{if(e[e.length-1].isIntersecting){o.disconnect();f()}},{rootMargin:"420px 0px"}).observe(el);
 const go=()=>{if(!window.AC_TURN||!window.AC_D3)return;const L=matchMedia("(max-width:1020px)").matches,PH=matchMedia("(max-width:760px),(hover:none) and (pointer:coarse)").matches,b=document.getElementById("mains"),c=document.getElementById("inspect");
 near(b,()=>AC_TURN.live(b,PH?".mn-thing:not(.back)>img":L?".mn-thing>img":".mn-thing>img,.mn-legs>img",{lead:i=>!i.parentElement.classList.contains("back")}));
 near(c,()=>AC_TURN.live(c,".sp-it>img",{big:.5,keep:true}))};
 const wait=()=>(window.requestIdleCallback||(f=>setTimeout(f,400)))(go,{timeout:2500});document.readyState==="complete"?wait():addEventListener("load",wait)})();
