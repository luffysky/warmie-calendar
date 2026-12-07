// One browser animation clock shared by imperative canvas renderers.
const jobs=new Map();let frame=0,installed=false;
function stop(){if(frame)cancelAnimationFrame(frame);frame=0}
function wake(){if(!frame&&jobs.size&&!document.hidden)frame=requestAnimationFrame(tick)}
function visibility(){if(document.hidden)stop();else{for(const j of jobs.values())j.last=0;wake()}}
function tick(t){frame=0;if(document.hidden)return;for(const [id,j] of [...jobs]){if(!jobs.has(id)||j.visible&&!j.visible()){j.last=0;continue}const fps=Math.max(1,Math.min(60,j.fps()));if(j.last&&t-j.last<1000/fps-1)continue;j.last=t;try{j.draw(t)}catch{jobs.delete(id);j.error?.()}}wake()}
export function scheduleAnimation(draw,{fps=()=>30,visible=()=>true,error}={}){const id=Symbol();jobs.set(id,{draw,fps,visible,error,last:0});if(!installed){document.addEventListener('visibilitychange',visibility);installed=true}wake();return()=>{jobs.delete(id);if(!jobs.size){stop();document.removeEventListener('visibilitychange',visibility);installed=false}}}
