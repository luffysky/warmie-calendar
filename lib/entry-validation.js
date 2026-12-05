import {entryExtras} from './life-metadata.js';
export const kinds=['event','todo','journal','mood','habit','expense','income','goal'];
export function validDay(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<'1900-01-01'||s>'2100-12-31')return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s}
export const validId=s=>typeof s==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(s);
export function validatePayload(kind,p){if(!kinds.includes(kind)||!p||typeof p!=='object'||Array.isArray(p))return null;
 if(typeof p.title!=='string'||!p.title.trim()||p.title.length>160)return null;
 const note=p.note??'';if(typeof note!=='string'||note.length>10000)return null;
 const out={title:p.title.trim(),note};
 if(['expense','income','goal'].includes(kind)){if(!Number.isSafeInteger(p.amountFen)||p.amountFen<=0||p.amountFen>100000000000)return null;out.amountFen=p.amountFen}
 if(['todo','habit','goal'].includes(kind))out.done=p.done===true;
 if(kind==='goal'){const saved=p.savedFen??(out.done?out.amountFen:0);if(!Number.isSafeInteger(saved)||saved<0||saved>100000000000)return null;out.savedFen=saved;out.done=saved>=out.amountFen;}
 if(kind==='todo'||kind==='event'){const remind=p.remindAt??'';if(typeof remind!=='string'||(remind&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(remind)))return null;if(remind)out.remindAt=remind;}
 if(kind==='mood'){if(!['happy','calm','tired','sad','angry'].includes(p.mood))return null;out.mood=p.mood}
 if(kind==='event'){const time=p.time??'';if(typeof time!=='string'||(time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)))return null;out.time=time}
 const extras=entryExtras(kind,p);return extras?{...out,...extras}:null;
}
