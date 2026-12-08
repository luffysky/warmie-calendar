import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRefreshCoordinator,clockDelay} from '../lib/refresh-coordinator.js';
test('minute and second clocks align to wall clock boundary',()=>{assert.equal(clockDelay(61000,false),59015);assert.equal(clockDelay(61000,true),1015);assert.equal(clockDelay(59999,false),16)});
test('focus bursts share one request; media invalidation queues one followup',async()=>{let now=0,calls=0,done;const q=createRefreshCoordinator(()=>{calls++;return calls===1?new Promise(r=>{done=r}):Promise.resolve()},{now:()=>now});const p=q.refresh();await Promise.resolve();q.refresh();q.refresh({force:true});q.refresh({force:true});assert.equal(calls,1);done();await p;assert.equal(calls,2);await q.refresh();assert.equal(calls,2);now=1500;await q.refresh();assert.equal(calls,3);q.stop();await q.refresh({force:true});assert.equal(calls,3)});
test('stopping discards queued invalidation',async()=>{let done,calls=0;const q=createRefreshCoordinator(()=>{calls++;return new Promise(r=>{done=r})});const p=q.refresh();await Promise.resolve();q.refresh({force:true});q.stop();done();await p;assert.equal(calls,1)});
