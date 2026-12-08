import pg from 'pg';
import assert from 'node:assert/strict';
import {readdir,readFile} from 'node:fs/promises';
import {randomBytes,randomUUID,scryptSync} from 'node:crypto';
import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {resolve} from 'node:path';
import {initialNeeds} from '../lib/pet-brain.js';
const origin='http://127.0.0.1:3418';
if(process.env.TIMEBOX_QA!=='1'||process.env.VERCEL==='1'||!process.env.QA_POSTGRES_PASSWORD)throw Error('Isolated CI database required');
const pool=new pg.Pool({host:'127.0.0.1',port:5432,user:'postgres',password:process.env.QA_POSTGRES_PASSWORD,database:'timebox_qa'});
let child,passed=0,failed=0;
const pass=()=>randomBytes(24).toString('hex');
const hash=p=>{const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(p,salt,64).toString('hex')};
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const tomorrow=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(Date.now()+86400000));
const passwords={owner:pass(),guest:pass()};
const cookies={};
async function request(path,{user,method='GET',body,raw,source=origin,form=false}={}){const headers={};if(user)headers.Cookie=cookies[user];if(method!=='GET'){headers.Origin=source;headers['Content-Type']=form?'application/x-www-form-urlencoded':'application/json'}const r=await fetch(origin+'/api/'+path,{method,headers,redirect:'manual',signal:AbortSignal.timeout(15000),...(method==='GET'||method==='DELETE'&&body===undefined&&raw===undefined?{}:{body:raw??(form?new URLSearchParams(body).toString():JSON.stringify(body??{}))})});const text=await r.text();let json;try{json=JSON.parse(text)}catch{}return {status:r.status,json,cookie:r.headers.get('set-cookie'),location:r.headers.get('location'),cache:r.headers.get('cache-control')}}
function status(r,n){assert.equal(r.status,n,JSON.stringify({expected:n,actual:r.status,code:r.json?.code}));return r.json}
async function check(label,fn){try{await fn();passed++;console.log('PASS '+label)}catch(e){failed++;console.log('FAIL '+label+': '+e.message)}}
async function login(user,password=passwords[user]){const r=await request('login',{method:'POST',form:true,body:{username:'qa-'+user,password}});status(r,303);assert.equal(new URL(r.location,origin).pathname,'/');assert.match(r.cookie||'',/^calendar_session=[a-f0-9]{64};/);assert.match(r.cookie,/HttpOnly/i);assert.match(r.cookie,/SameSite=Strict/i);cookies[user]=r.cookie.split(';')[0]}
const get=(path,user='owner')=>request(path,{user});
const write=(path,method,body,user='owner',extra={})=>request(path,{user,method,body,...extra});
let goal,letter,epoch=0,mem=randomUUID(),revision=0;
try{
const tables=await pool.query("SELECT count(*)::int AS n FROM pg_tables WHERE schemaname='public' AND tablename LIKE 'calendar_%'");assert.equal(tables.rows[0].n,0,'Refusing nonempty QA database');
for(const name of (await readdir('db')).filter(x=>/^\d+_.*\.sql$/.test(x)).sort()){await pool.query(await readFile('db/'+name,'utf8'));console.log('MIGRATION '+name)}
for(const u of ['owner','guest'])await pool.query('INSERT INTO public.calendar_accounts(user_id,username,password_hash,must_change) VALUES($1,$2,$3,false)',[u,'qa-'+u,hash(passwords[u])]);
const env={PATH:process.env.PATH,HOME:process.env.HOME,NODE_ENV:'production',TIMEBOX_QA:'1',QA_POSTGRES_PASSWORD:process.env.QA_POSTGRES_PASSWORD,APP_ORIGIN:origin,DATABASE_URL:'postgresql://qa:qa@qa-neon.invalid/timebox_qa',CELEBRATION_START_DATE:tomorrow,NODE_OPTIONS:'--import='+resolve('scripts/qa-db-preload.mjs')};
child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3418'],{env,stdio:['ignore','inherit','inherit']});let ready=false;for(let i=0;i<60;i++){if(child.exitCode!==null)throw Error('QA Next exited');try{if((await request('entries')).status===401){ready=true;break}}catch{}await delay(500)}assert.ok(ready,'QA Next not ready');
await check('owner login and cookie security',()=>login('owner'));
await check('guest login and cookie security',()=>login('guest'));
if(!cookies.owner||!cookies.guest)throw Error('Cannot run authenticated checks without both sessions');
await check('owner creates savings goal',async()=>{goal=status(await write('entries','POST',{day:today,kind:'goal',payload:{title:'QA goal',amountFen:1000}}),201).entry.id;assert.ok(goal)});
await check('owner reads own record',async()=>assert.ok(status(await get('entries?day='+today),200).entries.some(x=>x.id===goal)));
await check('guest cannot read owner record',async()=>assert.ok(!status(await get('entries?day='+today,'guest'),200).entries.some(x=>x.id===goal)));
await check('guest cannot modify owner record',async()=>status(await write('entries','PATCH',{id:goal,payload:{title:'QA changed',amountFen:1000}},'guest'),404));
await check('guest cannot delete owner record',async()=>status(await write('entries?id='+goal,'DELETE',undefined,'guest'),404));
await check('authenticated CSRF rejected',async()=>status(await write('entries','POST',{day:today,kind:'todo',payload:{title:'QA'}},'owner',{source:'https://invalid.example'}),403));
await check('invalid date rejected',async()=>status(await get('entries?day=2026-02-30'),400));
await check('malformed JSON rejected',async()=>status(await write('entries','POST',undefined,'owner',{raw:'{'}),400));
await check('oversized JSON rejected',async()=>status(await write('entries','POST',{text:'a'.repeat(25000)}),413));
await check('parallel duplicate contribution applied once',async()=>{const body={id:goal,requestId:randomUUID(),amountFen:400};const results=await Promise.all([write('entries/contribution','POST',body),write('entries/contribution','POST',body)]);const js=results.map(x=>status(x,200));assert.equal(js.filter(x=>x.duplicate).length,1);assert.equal(status(await get('entries?day='+today),200).entries.find(x=>x.id===goal).payload.savedFen,400)});
await check('guest cannot contribute to owner goal',async()=>status(await write('entries/contribution','POST',{id:goal,requestId:randomUUID(),amountFen:100},'guest'),409));
await check('guest creates independent record',async()=>{const id=status(await write('entries','POST',{day:today,kind:'todo',payload:{title:'QA guest'}},'guest'),201).entry.id;assert.ok(!status(await get('entries?day='+today),200).entries.some(x=>x.id===id))});
await check('owner sends future letter',async()=>{letter=status(await write('surprises','POST',{kind:'letter',title:'QA letter',body:'Synthetic text',unlock:tomorrow+'T12:00',paper:'rose'}),201).id});
await check('guest inbox hides future letter',async()=>assert.ok(!status(await get('surprises','guest'),200).inbox.some(x=>x.id===letter)));
await check('guest cannot open future letter',async()=>status(await write('surprises','PATCH',{action:'open',id:letter},'guest'),409));
await check('owner can withdraw letter to draft',async()=>{status(await write('surprises','PATCH',{action:'cancel',id:letter}),200);assert.ok(status(await get('letter-drafts'),200).items.some(x=>x.title==='QA letter'))});
await check('guest denied character rig admin',async()=>status(await get('character-rig','guest'),403));
await check('guest denied quote admin',async()=>status(await get('daily-quote?manage=1','guest'),403));
await check('guest denied scene admin',async()=>status(await get('scene-planner','guest'),403));
await check('owner initializes pet state',async()=>{revision=status(await write('pet-state','PUT',{revision:0,config:{personality:'gentle',needs:initialNeeds(),roomAuto:true}}),200).revision;assert.equal(revision,1)});
await check('guest has independent pet state',async()=>assert.equal(status(await get('pet-state','guest'),200).revision,0));
await check('concurrent pet state conflict',async()=>{const config={personality:'curious',needs:initialNeeds(),roomAuto:true};const results=await Promise.all([write('pet-state','PUT',{revision,config}),write('pet-state','PUT',{revision,config})]);assert.deepEqual(results.map(x=>x.status).sort(),[200,409]);assert.equal(status(await get('pet-state'),200).revision,2)});
await check('memory initial read',async()=>{epoch=status(await get('pet-memory'),200).epoch});
await check('duplicate memory event remains one record',async()=>{const body={epoch,events:[{id:mem,action:'pet'}]};for(const r of await Promise.all([write('pet-memory','POST',body),write('pet-memory','POST',body)]))status(r,200);assert.equal(status(await get('pet-memory'),200).summary.total,1)});
await check('guest memory isolated',async()=>assert.equal(status(await get('pet-memory','guest'),200).summary.total,0));
await check('memory reset and stale epoch rejection',async()=>{const body={epoch,reset:true,requestId:randomUUID()};const r=status(await write('pet-memory','DELETE',body),200);assert.equal(r.epoch,epoch+1);status(await write('pet-memory','POST',{epoch,events:[{id:randomUUID(),action:'play'}]}),409);assert.equal(status(await get('pet-memory'),200).summary.total,0)});
await check('authenticated life insights goal pagination',async()=>{const r=status(await get('life-insights?kind=goal'),200);assert.ok(r.items.some(x=>x.id===goal));assert.equal(r.next,null)});
await check('logout revokes session',async()=>{status(await write('logout','POST',{}),303);status(await get('entries?day='+today),401)});
console.log('Authenticated HTTP: '+passed+' passed, '+failed+' failed');if(failed)process.exitCode=1;
}finally{child?.kill();await pool.end()}
