export const birthdayStages=[
 {key:'celebration-intro',label:'生日序幕',title:'今天，有一点特别。',body:'把忙碌暂时放在门外，来看看这个为你准备的小世界。',action:'开启今天的惊喜'},
 {key:'celebration-gift',label:'惊喜礼物',title:'有一份礼物，等你打开。',body:'小猫已经等不及啦，快看看今天藏着什么惊喜。',action:'打开礼物'},
 {key:'celebration-cake',label:'生日蛋糕',title:'生日快乐！',body:'为今天点亮一盏小小的烛光。',action:'准备许愿'},
 {key:'celebration-wish',label:'闭眼许愿',title:'许一个自己的愿望。',body:'愿望不必告诉任何人。准备好了，就吹灭蜡烛吧。',action:'吹灭蜡烛'},
 {key:'celebration-candles',label:'烛光熄灭',title:'愿望已经出发了。',body:'把这一刻的小小温暖，留给未来的自己。',action:'迎接新的时光'},
 {key:'celebration-party',label:'生日派对',title:'新的一岁，快乐优先。',body:'愿你认真生活，也能放心休息。愿每个平凡的日子，都藏着一点小惊喜。',action:'看看最后的惊喜'},
 {key:'celebration-letter',label:'专属来信',title:'还有一封信，留给今天的你。',body:'有些话，想在这个特别的日子慢慢告诉你。',action:'打开来信'}
];
export const validBirthdayStage=id=>birthdayStages.some(x=>x.key===id);
export const isCelebrationKey=id=>id==='celebration'||validBirthdayStage(id);
export function stagedKeys(keys,stage,allowed){return allowed&&validBirthdayStage(stage)?[stage,...keys]:keys}
