export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function roamTarget(from,random=Math.random){const x=clamp(from.x+(random()<.5?-1:1)*(.25+random()*.45),0,1);return {x:Math.abs(x-from.x)<.15?(from.x<.5?1:0):x}}
export function travelMs(from,to,width){return clamp(Math.abs(to.x-from.x)*Math.max(0,width)/.12,600,6500)}
export function dragTarget(x,width,size=96){return {x:clamp((x-size/2-12)/Math.max(1,width-size-24),0,1)}}
