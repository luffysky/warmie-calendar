// Three-way merge: remote wins only on fields changed by both devices.
export function mergePetState(base,local,remote){
 const conflicts=[];const pick=(key,b,l,r)=>{if(Object.is(l,b))return r;if(Object.is(r,b)||Object.is(l,r))return l;conflicts.push(key);return r};
 return {config:{personality:pick('personality',base.personality,local.personality,remote.personality),needs:Object.fromEntries(['energy','curiosity','social'].map(k=>[k,pick('needs.'+k,base.needs[k],local.needs[k],remote.needs[k])])),roomAuto:pick('roomAuto',base.roomAuto,local.roomAuto,remote.roomAuto)},conflicts};
}
