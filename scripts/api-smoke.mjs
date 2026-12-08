import {routes,routePath} from '../lib/api-smoke-manifest.js';
import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
const local=process.argv.includes('--local');
const origin=local?'http://127.0.0.1:3417':process.argv[2]||'https://timebox.snowrealm.pet';
if(!local&&origin!=='https://timebox.snowrealm.pet'&&origin!=='https://warmie-calendar.vercel.app')throw Error('Only verified production origins are accepted in read-only mode');
let child;
const codeFor={401:'AUTH_REQUIRED',403:'FORBIDDEN',404:'NOT_FOUND',410:'GONE'};
const binary=new Set(['letter-font','media/[id]']);
let passed=0,failed=0;
async function check(name,method,expected){try{const headers=method==='GET'?{}:{'Content-Type':'application/json',Origin:'https://invalid.example'};const r=await fetch(origin+routePath(name),{method,headers,...(method==='GET'?{}:{body:'{}'}),redirect:'manual',signal:AbortSignal.timeout(15000)});const status=r.status;const cache=r.headers.get('cache-control')||'';const csp=r.headers.get('content-security-policy')||'';let ok=status===expected&&/private/.test(cache)&&/no-store/.test(cache)&&csp.includes("frame-ancestors 'none'")&&csp.includes("object-src 'none'");if(method==='GET'&&codeFor[expected]&&!binary.has(name)){const j=await r.json();ok=ok&&j.code===codeFor[expected]&&typeof j.error==='string'}else await r.arrayBuffer();if(ok)passed++;else failed++;console.log((ok?'PASS ':'FAIL ')+method+' '+routePath(name)+' '+status+' expected '+expected)}catch(e){failed++;console.log('FAIL '+method+' '+routePath(name)+' '+e.name)}}
try{if(local){const env={...process.env,APP_ORIGIN:origin};for(const k of ['DATABASE_URL','DATABASE_RUNTIME_URL','CRON_SECRET','R2_ACCESS_KEY_ID','R2_SECRET_ACCESS_KEY','AI_GATEWAY_API_KEY','VERCEL_OIDC_TOKEN'])delete env[k];child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3417'],{env,stdio:['ignore','ignore','inherit']});let ready=false;for(let i=0;i<60;i++){if(child.exitCode!==null)throw Error('Local Next server exited');try{const r=await fetch(origin+'/api/pet-memory',{redirect:'manual',signal:AbortSignal.timeout(1500)});await r.arrayBuffer();if(r.status===401){ready=true;break}}catch{}await delay(500)}if(!ready)throw Error('Local Next server not ready')}
for(const [name,status] of routes)await check(name,'GET',status);
if(local)for(const [name,,methods] of routes)for(const method of methods)await check(name,method,name==='media'&&method==='POST'?410:403);
console.log('HTTP smoke: '+passed+' passed, '+failed+' failed');if(failed)process.exitCode=1;
}finally{child?.kill()}
