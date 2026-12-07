import test from 'node:test';import assert from 'node:assert/strict';import {projectMemory,sortOps} from '../lib/pet-memory-queue.js';
const item={id:'a',action:'pet',created_at:'2026-12-08T00:00:00Z'};const op=(time,method,payload)=>({opId:String(time),time,method,payload});
test('offline edits and deletes apply in order',()=>{assert.deepEqual(projectMemory([],[op(3,'DELETE',{id:'a'}),op(1,'POST',item),op(2,'PATCH',{id:'a',action:'play'})]),[]);assert.equal(projectMemory([item],[op(1,'PATCH',{id:'a',action:'play'})])[0].action,'play')});
test('reset keeps later events only',()=>{assert.deepEqual(projectMemory([item],[op(1,'DELETE',{reset:true}),op(2,'POST',{...item,id:'b'})]).map(x=>x.id),['b'])});
test('sorting is stable across tabs',()=>{assert.deepEqual(sortOps([{time:1,opId:'b'},{time:1,opId:'a'}]).map(x=>x.opId),['a','b'])});
