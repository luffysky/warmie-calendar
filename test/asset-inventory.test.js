import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assetInventory} from '../lib/asset-inventory.js';
import {sceneGroups} from '../lib/scene-keys.js';
import {rigKeys} from '../lib/character-rig.js';
import {wardrobeKeys} from '../lib/wardrobe.js';
import {furnitureKeys} from '../lib/pet-room.js';
import {birthdayStages} from '../lib/birthday-stages.js';
test('asset manifest mirrors every unique scene-planner slot without invented theme keys',()=>{
 const m=assetInventory();
 const keys=sceneGroups.flatMap(g=>g.items.map(x=>x.key));
 assert.deepEqual(m.entries.map(x=>x.key),keys);
 assert.equal(new Set(keys).size,keys.length);
 assert.equal(m.totalSlots,106);
 assert.equal(m.characterSlots,45);
 assert.equal(m.sceneSlots,61);
});
test('rigs, wardrobe and furniture retain upload kinds and metadata',()=>{
 const rows=new Map(assetInventory().entries.map(x=>[x.key,x]));
 for(const key of [...rigKeys,...wardrobeKeys,...furnitureKeys]){assert.equal(rows.get(key).kind,'character');assert.deepEqual(rows.get(key).optionalKinds,[])}
 assert.equal(rows.get('pet-cat').role,'fallback');assert.equal(rows.get('warmie-doll').role,'fallback');assert.deepEqual(rows.get('pet-cat-rig-tail').pivot,[.73,.69]);assert.deepEqual(rows.get('room-furniture-bed').footprint,[2,2]);
 for(const key of ['celebration',...birthdayStages.map(x=>x.key)])assert.equal(rows.get(key).restrictedUntilBirthday,true);
 assert.equal(rows.get('default').restrictedUntilBirthday,false);
 assert.deepEqual(rows.get('default').optionalKinds,['video','music']);
});
