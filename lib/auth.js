import 'server-only';
import {neon} from '@neondatabase/serverless';
import {randomBytes,createHash,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {cookies} from 'next/headers';
const derive=promisify(scrypt);
export const COOKIE='calendar_session';
const digest=t=>createHash('sha256').update(t).digest('hex');
export function database(){if(!process.env.DATABASE_URL) throw new Error('Database not configured');return neon(process.env.DATABASE_URL)}
function accounts(){const e=process.env;return [{id:'owner',name:e.OWNER_USERNAME,hash:e.OWNER_PASSWORD_HASH},{id:'guest',name:e.GUEST_USERNAME,hash:e.GUEST_PASSWORD_HASH}]}
function configured(a){return a.every(x=>x.name&&/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(x.hash||''))&&a[0].name!==a[1].name&&a[0].hash!==a[1].hash}
export async function signIn(name,password){
 const a=accounts();if(!configured(a)||!process.env.APP_ORIGIN)return null;
 const match=a.find(x=>x.name===name);if(typeof password!=='string'||password.length>256||!match)return null;
 const sql=database();
 const [limit]=await sql`INSERT INTO calendar_login_limits(account,attempts,window_start) VALUES (${match.id},1,now()) ON CONFLICT(account) DO UPDATE SET attempts=CASE WHEN calendar_login_limits.window_start<now()-interval '15 minutes' THEN 1 ELSE calendar_login_limits.attempts+1 END,window_start=CASE WHEN calendar_login_limits.window_start<now()-interval '15 minutes' THEN now() ELSE calendar_login_limits.window_start END RETURNING attempts`;
 if(limit.attempts>8)return null;
 const [salt,hash]=match.hash.split(':');const actual=await derive(password,salt,64);if(!timingSafeEqual(actual,Buffer.from(hash,'hex')))return null;
 const token=randomBytes(32).toString('hex');await sql`INSERT INTO calendar_sessions VALUES (${digest(token)},${match.id},now()+interval '7 days')`;
 await sql`DELETE FROM calendar_login_limits WHERE account=${match.id}`;return token;
}
export async function currentUser(){try{if(!configured(accounts()))return null;const token=(await cookies()).get(COOKIE)?.value;if(!token||! /^[a-f0-9]{64}$/.test(token))return null;const [row]=await database()`SELECT user_id FROM calendar_sessions WHERE token_hash=${digest(token)} AND expires_at>now()`;return row?.user_id||null}catch{return null}}
export async function revoke(token){if(token)await database()`DELETE FROM calendar_sessions WHERE token_hash=${digest(token)}`}
export function validOrigin(req){return !!process.env.APP_ORIGIN&&req.headers.get('origin')===new URL(process.env.APP_ORIGIN).origin}
export function cookieOptions(){return {httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:604800}}
