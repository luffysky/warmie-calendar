import test from 'node:test';import assert from 'node:assert/strict';import {memorySummaryFromCounts} from '../lib/pet-memory.js';
test('lifetime counts are not limited to recent rows',()=>{assert.deepEqual(memorySummaryFromCounts({pet:340,play:210,feed:5}),{counts:{feed:5,pet:340,play:210},favorite:'pet',total:555})});
test('invalid counts and actions are ignored',()=>{assert.deepEqual(memorySummaryFromCounts({pet:-2,play:1.5,feed:'3',sleep:0,unknown:999}),{counts:{feed:3},favorite:'feed',total:3})});
