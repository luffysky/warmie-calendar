import test from 'node:test';import assert from 'node:assert/strict';import {boundedText,parseJsonObject,BodyInvalid,BodyTooLarge} from '../lib/request-body.js';
const req=x=>new Request('https://example.test',{method:'POST',body:x});
test('existing character limits still allow Chinese content',async()=>{assert.equal(await boundedText(req('暖宝'),2),'暖宝');await assert.rejects(()=>boundedText(req('暖宝喵'),2),BodyTooLarge)});
test('bounded parser rejects primitive and array payloads',()=>{for(const x of ['null','[]','1','{'])assert.throws(()=>parseJsonObject(x),BodyInvalid);assert.deepEqual(parseJsonObject('{"x":1}'),{x:1})});
