import {sceneGroups} from './scene-keys.js';
import {rigs} from './character-rig.js';
import {wardrobeCatalog} from './wardrobe.js';
import {furniture} from './pet-room.js';
import {isCelebrationKey} from './birthday-stages.js';

// Declarative slot manifest for production planning only. No media requests or writes.
export function assetInventory(){
 const rigDetails=new Map(Object.entries(rigs).flatMap(([character,r])=>[[r.prefix,{character,role:'fallback'}],...r.parts.map(([part,label,x,y],index)=>[r.prefix+'-rig-'+part,{character,role:'layer',part,pivot:[x,y],layer:index}])]));
 const wardrobeDetails=new Map(wardrobeCatalog.map(({key,kind,slot})=>[key,{character:kind,slot,role:'wardrobe'}]));
 const furnitureDetails=new Map(furniture.map(({id,w,h,action})=>['room-furniture-'+id,{role:'furniture',footprint:[w,h],action}]));
 const entries=sceneGroups.flatMap(g=>g.items.map(({key,label})=>{
  const details=rigDetails.get(key)||wardrobeDetails.get(key)||furnitureDetails.get(key)||{role:'scene'};
  return {key,label,group:g.label,kind:g.character?'character':'scene',optionalKinds:g.character?[]:['video','music'],restrictedUntilBirthday:isCelebrationKey(key),suggestedFilename:key+'.png',...details}
 }));
 return {schemaVersion:1,totalSlots:entries.length,characterSlots:entries.filter(x=>x.kind==='character').length,sceneSlots:entries.filter(x=>x.kind==='scene').length,groups:sceneGroups.map(g=>({label:g.label,count:g.items.length})),entries}
}
