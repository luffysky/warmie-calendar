// Per-mounted-consumer refresh control. No shared or persistent response cache.
export function createRefreshCoordinator(load,{minInterval=1500,now=Date.now}={}){
 let active=true,flight=null,queued=false,last=-Infinity;
 function refresh({force=false}={}){
  if(!active)return Promise.resolve();
  if(flight){if(force)queued=true;return flight}
  if(!force&&now()-last<minInterval)return Promise.resolve();
  last=now();
  flight=Promise.resolve().then(()=>active?load():undefined).catch(()=>{}).finally(()=>{
   flight=null;
   if(active&&queued){queued=false;return refresh({force:true})}
  });
  return flight
 }
 return {refresh,stop(){active=false;queued=false}}
}
export function clockDelay(now,seconds){const unit=seconds?1000:60000;return unit-((now%unit+unit)%unit)+15}
