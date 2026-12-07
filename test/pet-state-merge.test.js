import test from 'node:test';import assert from 'node:assert/strict';import {mergePetState} from '../lib/pet-state-merge.js';
const base={personality:'gentle',roomAuto:true,needs:{energy:70,curiosity:50,social:60}};
test('merges separate fields without overwriting remote edits',()=>{const local={...base,roomAuto:false},remote={...base,personality:'curious'};assert.deepEqual(mergePetState(base,local,remote),{config:{...remote,roomAuto:false},conflicts:[]})});
test('same field conflict uses remote and reports it',()=>{const local={...base,needs:{...base.needs,energy:40}},remote={...base,needs:{...base.needs,energy:90}};assert.deepEqual(mergePetState(base,local,remote),{config:remote,conflicts:['needs.energy']})});
