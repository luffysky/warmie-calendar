// CI-only transport adapter. Never loaded by the application in production.
import pg from 'pg';
import {neon,neonConfig} from '@neondatabase/serverless';
import {createRequire} from 'node:module';
import {appendFileSync} from 'node:fs';
const sentinel='postgresql://qa:qa@qa-neon.invalid/timebox_qa';
if(process.env.TIMEBOX_QA!=='1'||process.env.DATABASE_URL!==sentinel||process.env.VERCEL==='1')throw Error('QA transport requires isolated loopback configuration');
const pool=new pg.Pool({host:'127.0.0.1',port:5432,user:'postgres',password:process.env.QA_POSTGRES_PASSWORD,database:'timebox_qa',max:8});
const original=globalThis.fetch;
const rawTypes={getTypeParser:()=>v=>v};
async function qaFetch(input,init){const headers=new Headers(init?.headers??input?.headers);const connection=headers.get('Neon-Connection-String');if(!connection)return original(input,init);if(new URL(connection).hostname!=='qa-neon.invalid'||new URL(connection).pathname!=='/timebox_qa')throw Error('Non-QA database connection denied');let client;try{const body=JSON.parse(init.body),batch=Array.isArray(body.queries),queries=batch?body.queries:[body];client=await pool.connect();await client.query('BEGIN');const results=[];for(const q of queries){const r=await client.query({text:q.query,values:q.params,rowMode:'array',types:rawTypes});if(process.env.QA_SQL_COUNT_FILE){const category=/^SELECT a\.user_id,a\.username,a\.must_change FROM calendar_sessions s JOIN/i.test(q.query)?'session':/^SELECT config FROM public\.calendar_layouts WHERE/i.test(q.query)?'layout':null;if(category)appendFileSync(process.env.QA_SQL_COUNT_FILE,category+'\n')}results.push({rows:r.rows,fields:r.fields,rowCount:r.rowCount,command:r.command,rowAsArray:true})}await client.query('COMMIT');return Response.json(batch?{results}:results[0])}catch(e){if(client)await client.query('ROLLBACK').catch(()=>{});console.error('QA SQL failure',e.code||e.name,e.message);return Response.json({message:e.message,code:e.code||'XX000'},{status:400})}finally{client?.release()}}
// Explicitly install the driver's documented HTTP transport hook for both module formats.
const cjs=createRequire(import.meta.url)('@neondatabase/serverless');
for(const config of [neonConfig,cjs.neonConfig]){config.fetchEndpoint='http://127.0.0.1:3418/qa-sql';config.fetchFunction=qaFetch}
globalThis.fetch=qaFetch;
const [probe]=await neon(sentinel)`SELECT 1::integer AS ok`;
if(probe?.ok!==1)throw Error('QA driver transport self-test failed');
console.log('QA PostgreSQL transport self-test PASS');
