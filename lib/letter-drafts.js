import {validateSurprise} from './surprise-validation.js';
export const papers=['rose','violet','gold','cream'];
export function draftFields(user,p){if(!p||!['letter','capsule','celebration'].includes(p.kind)||p.kind==='celebration'&&user!=='owner'||!papers.includes(p.paper)||typeof p.title!=='string'||p.title.length>160||typeof p.body!=='string'||p.body.length>10000||typeof p.unlock!=='string'||p.unlock.length>16)return null;return {kind:p.kind,title:p.title,body:p.body,unlock:p.unlock,paper:p.paper}}
export function sealedFields(user,p,now=Date.now()){const d=draftFields(user,p);const v=d&&validateSurprise(user,d,now);return v?{...v,paper:d.paper}:null}
export const validRevision=x=>Number.isSafeInteger(x)&&x>=0&&x<2147483647;
