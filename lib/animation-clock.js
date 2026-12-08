// Shared browser animation clock. Opt-in jobs notify when intersection visibility changes.
export function createAnimationClock({request,cancel,hidden}){
 const jobs=new Map();let frame=null;
 function eligible(j){return !j.idleWhenInvisible||!j.visible||j.visible()}
 function stop(){if(frame!==null)cancel(frame);frame=null}
 function wake(){if(hidden()||![...jobs.values()].some(eligible)){stop();return}if(frame===null)frame=request(tick)}
 function visibility(){for(const j of jobs.values())if(hidden()||!eligible(j))j.last=null;wake()}
 function tick(t){frame=null;if(hidden())return;for(const [id,j] of jobs){if(!jobs.has(id)||j.visible&&!j.visible()){j.last=null;continue}const fps=Math.max(1,Math.min(60,j.fps()));if(j.last!==null&&t-j.last<1000/fps-1)continue;j.last=t;try{j.draw(t)}catch{jobs.delete(id);j.error?.()}}wake()}
 return {add(draw,{fps=()=>30,visible=()=>true,error,idleWhenInvisible=false}={}){const id=Symbol();jobs.set(id,{draw,fps,visible,error,idleWhenInvisible,last:null});wake();return()=>{jobs.delete(id);wake()}},visibility,size:()=>jobs.size}
}
let clock,installed=false;
function getClock(){return clock??=createAnimationClock({request:fn=>requestAnimationFrame(fn),cancel:id=>cancelAnimationFrame(id),hidden:()=>document.hidden})}
function visibility(){clock?.visibility()}
export function notifyAnimationVisibility(){visibility()}
export function scheduleAnimation(draw,options){const c=getClock();if(!installed){document.addEventListener('visibilitychange',visibility);installed=true}const remove=c.add(draw,options);return()=>{remove();if(!c.size()&&installed){document.removeEventListener('visibilitychange',visibility);installed=false}}}
