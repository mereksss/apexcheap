/* reads a video link: YouTube of any kind, a video file, or anything else */
window.MOVES=(()=>{
"use strict";
/* YouTube link of any kind, a video file, or anything else */
function video(url){
 const s=String(url||"").trim();if(!s)return null;
 const m=s.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|live\/|embed\/|v\/))([\w-]{11})/i)||s.match(/^([\w-]{11})$/);
 if(m){const t=s.match(/[?&#](?:t|start)=(?:(\d+)h)?(?:(\d+)m)?(\d+)?s?/i),at=t?Number(t[1]||0)*3600+Number(t[2]||0)*60+Number(t[3]||0):0;return{yt:m[1],at,url:`https://www.youtube.com/watch?v=${m[1]}${at?`&t=${at}s`:""}`}}
 if(!/^https:\/\//i.test(s))return null;return/\.(mp4|webm)(\?|$)/i.test(s)?{file:s,url:s}:{url:s};
}
return{video};
})();
