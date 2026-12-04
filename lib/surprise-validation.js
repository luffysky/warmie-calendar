import {validDay} from './entry-validation.js';
export function validateSurprise(user,data,now=Date.now()){
 if(!data||!['owner','guest'].includes(user)||!['letter','capsule','celebration'].includes(data.kind)||data.kind==='celebration'&&user!=='owner')return null;
 const {title,body,unlock}=data;
 if(typeof title!=='string'||!title.trim()||title.length>160||typeof body!=='string'||!body.trim()||body.length>10000)return null;
 if(typeof unlock!=='string'||!/^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/.test(unlock)||!validDay(unlock.slice(0,10)))return null;
 const stamp=Date.parse(unlock+':00+08:00');if(!Number.isFinite(stamp)||stamp<=now)return null;
 return {kind:data.kind,title:title.trim(),body:body.trim(),unlockAt:new Date(stamp).toISOString()};
}
