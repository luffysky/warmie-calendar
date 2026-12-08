import test from 'node:test';import assert from 'node:assert/strict';import {appendBatch} from '../lib/pet-memory-queue.js';
const op=(method='POST',epoch=0,afterReset=null)=>({method,epoch,afterReset});
test('consecutive writes batch without crossing edit, reset or epoch boundaries',()=>{assert.equal(appendBatch([op(),op(),op('PATCH'),op()],0).length,2);assert.equal(appendBatch([op(),op('POST',1)],0).length,1);assert.equal(appendBatch([op(),op('POST',0,'reset')],0).length,1);assert.deepEqual(appendBatch([op('DELETE')],0),[])});
test('batch never exceeds API limit',()=>assert.equal(appendBatch(Array.from({length:40},()=>op()),0).length,30));
