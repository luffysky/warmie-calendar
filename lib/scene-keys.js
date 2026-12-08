import {furnitureGroup} from './pet-room.js';import {wardrobeGroups} from './wardrobe.js';import {rigGroups} from './character-rig.js';
import {validDay} from './entry-validation.js';
import {isBirthdayMedia} from './media-access.js';
import {birthdayStages} from './birthday-stages.js';
export const months=Array.from({length:12},(_,i)=>({key:'month-'+String(i+1).padStart(2,'0'),label:(i+1)+'月'}));
export const terms='立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒'.split(' ');
export const festivals='元旦 春节 元宵节 清明节 劳动节 端午节 七夕节 中秋节 国庆节 重阳节 圣诞节 除夕'.split(' ');
export const sceneGroups=[...rigGroups,...wardrobeGroups,furnitureGroup,{label:'基础场景',items:[{key:'default',label:'日常陪伴'},{key:'celebration',label:'生日限定'}]},{label:'生日分幕',items:birthdayStages.map(({key,label})=>({key,label}))},{label:'月份',items:months},{label:'二十四节气',items:terms.map(x=>({key:x,label:x}))},{label:'节日',items:festivals.map(x=>({key:x,label:x}))},{label:'四季',items:[{key:'spring',label:'春季'},{key:'summer',label:'夏季'},{key:'autumn',label:'秋季'},{key:'winter',label:'冬季'}]}];
export const alias={'七夕':'七夕节','圣诞':'圣诞节','清明':'清明节','元宵':'元宵节','中秋':'中秋节','端午':'端午节'};
export function sceneKeys(day,info,theme,celebrate=false){return [...new Set([...(celebrate?['celebration']:[]),day,...(info.festivals||[]).flatMap(x=>[x,alias[x]]),info.term,info.name,'month-'+day.slice(5,7),theme.type,theme.season,'default'].filter(Boolean))]}
export function celebrationUnlockAllowed(theme,day,start){return !isBirthdayMedia(theme)||validDay(start)&&validDay(day)&&day>=start}
