import test from 'node:test';import assert from 'node:assert/strict';import {boundedJson,BodyTooLarge,BodyInvalid} from '../lib/request-body.js';
const req=body=>new Request('https://example.test',{method:'POST',body});
test('JSON object with multibyte text is accepted',async()=>assert.deepEqual(await boundedJson(req('{"body":"暖宝"}'),64),{body:'暖宝'}));
test('invalid JSON and non-object payloads are rejected',async()=>{for(const x of ['null','[]','1','{'])await assert.rejects(()=>boundedJson(req(x),64),BodyInvalid)});
test('actual bytes are bounded even without content length',async()=>{await assert.rejects(()=>boundedJson(req('{"x":"暖宝"}'),10),BodyTooLarge)});
