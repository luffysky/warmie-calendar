export const pushKinds=['recurring','subscription','bill','repayment','goal','anniversary'];
export const defaultPreferences={kinds:[],time:'09:00'};
const clock=/^([01][0-9]|2[0-3]):[0-5][0-9]$/;
export function validatePreferences(p){if(!p||!Array.isArray(p.kinds)||p.kinds.length>pushKinds.length||p.kinds.some(k=>!pushKinds.includes(k))||new Set(p.kinds).size!==p.kinds.length||typeof p.time!=='string'||!clock.test(p.time))return null;return {kinds:p.kinds,time:p.time}}
export function duePush(items,config,day,now){const p=validatePreferences(config);if(!p||!clock.test(now))return [];const mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));return items.filter(x=>x.day===day&&p.kinds.includes(x.kind)).map(x=>({...x,sendAt:x.time||p.time})).filter(x=>clock.test(x.sendAt)&&mins(now)-mins(x.sendAt)>=0&&mins(now)-mins(x.sendAt)<=30)}
