export const memoryActions=Object.freeze(['feed','pet','play','sleep','watch','walk','peek','stretch','groom','journal','finance','music','celebrate','hide']);
export const memoryLabels=Object.freeze({feed:'吃小鱼干',pet:'摸摸头',play:'一起玩',sleep:'休息',watch:'观察',walk:'散步',peek:'探索',stretch:'伸懒腰',groom:'洗脸',journal:'安静陪伴',finance:'安静陪伴',music:'听音乐',celebrate:'庆祝',hide:'躲猫猫'});
export const validMemoryId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
export function validMemoryEvent(x){return !!x&&validMemoryId(x.id)&&memoryActions.includes(x.action)}
export function memorySummary(rows){const counts={};for(const x of rows||[])if(memoryActions.includes(x.action))counts[x.action]=(counts[x.action]||0)+1;const favorite=['pet','play','feed','sleep'].sort((a,b)=>(counts[b]||0)-(counts[a]||0))[0];return {counts,favorite:counts[favorite]?favorite:null,total:Object.values(counts).reduce((a,b)=>a+b,0)}}

export function memorySummaryFromCounts(raw){const counts={};for(const action of memoryActions){const n=Number(raw?.[action]);if(Number.isSafeInteger(n)&&n>0)counts[action]=n}const favorite=['pet','play','feed','sleep'].sort((a,b)=>(counts[b]||0)-(counts[a]||0))[0];return {counts,favorite:counts[favorite]?favorite:null,total:Object.values(counts).reduce((a,b)=>a+b,0)}}
