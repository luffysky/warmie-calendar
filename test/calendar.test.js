import test from 'node:test';import assert from 'node:assert/strict';import {today,parse,key,monthDays,weekDays,shiftMonth,holiday,dayInfo} from '../lib/calendar.js';
test('Beijing date at UTC boundary',()=>assert.equal(today(new Date('2026-12-10T16:00:00Z')),'2026-12-11'));
test('month clamp and Monday week',()=>{assert.equal(key(shiftMonth(parse('2027-01-31'),1)),'2027-02-28');assert.equal(key(weekDays(parse('2027-01-01'))[0]),'2026-12-28');assert.equal(monthDays(2027,2).length,42)});
test('2027 holiday and make-up workdays',()=>{assert.equal(holiday('2027-02-05').status,'休');assert.equal(holiday('2027-02-14').status,'班');assert.equal(holiday('2028-01-01').status,'')});
test('lunar new year and almanac',()=>{const i=dayInfo(parse('2027-02-06'));assert.equal(i.lunar,'正月初一');assert.ok(Array.isArray(i.yi));assert.ok(Array.isArray(i.ji))});
