import {rigs} from './character-rig.js';
export function defaultRig(kind){const rig=rigs[kind];if(!rig)return null;return {parts:Object.fromEntries(rig.parts.map(([id,label,px,py],order)=>[id,{px,py,x:0,y:0,width:1,order,rotation:0,strength:1}]))}}
const ranges={px:[0,1],py:[0,1],x:[-.8,.8],y:[-.8,.8],width:[.25,2],order:[0,11],rotation:[-Math.PI,Math.PI],strength:[0,2]};
export function validateRig(kind,config){const base=defaultRig(kind);if(!base||!config?.parts||typeof config.parts!=='object'||Array.isArray(config.parts)||Object.keys(config.parts).some(k=>!Object.hasOwn(base.parts,k)))return null;for(const [id,p] of Object.entries(base.parts)){const v=config.parts[id];if(!v||typeof v!=='object'||Array.isArray(v))return null;for(const [k,[min,max]] of Object.entries(ranges)){const n=v[k];if(!Number.isFinite(n)||n<min||n>max||k==='order'&&!Number.isInteger(n))return null;p[k]=n}}return base}
export function applyRig(kind,layers,config){const c=validateRig(kind,config)||defaultRig(kind);if(!c)return layers;return layers.map(x=>({...x,...c.parts[x.part]})).sort((a,b)=>a.order-b.order)}

// Local file import is a draft only; the existing version-checked API still validates saves.
export function parseRigImport(kind,text){if(typeof text!=='string'||text.length>18000)return null;try{return validateRig(kind,JSON.parse(text))}catch{return null}}
