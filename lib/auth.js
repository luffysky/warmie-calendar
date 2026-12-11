import 'server-only';
import {neon} from '@neondatabase/serverless';
import {randomBytes,createHash,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {cookies} from 'next/headers';
import {loginSourceKey} from './auth-limits.js';
const derive=promisify(scrypt);
export const COOKIE='calendar_session';
const digest=t=>createHash('sha256').update(t).digest('hex');
export function database(){if(!process.env.DATABASE_URL)throw new Error('Database not configured');return neon(process.env.DATABASE_URL)}
async function verify(value,hash){if(typeof value!=='string'||value.length>256||! /^[a-f0-9]{32}:[a-f0-9]{128}$/.test(hash||''))return false;const [salt,h]=hash.split(':');return timingSafeEqual(await derive(value,salt,64),Buffer.from(h,'hex'))}
async function hashPassword(p){const salt=randomBytes(16).toString('hex');return salt+':'+(await derive(p,salt,64)).toString('hex')}
async function takeAttempt(sql,key,max){const [row]=await sql`INSERT INTO public.calendar_login_limits(account,attempts,window_start) VALUES (${key},1,now()) ON CONFLICT(account) DO UPDATE SET attempts=CASE WHEN calendar_login_limits.window_start<=now()-interval '15 minutes' THEN 1 ELSE LEAST(calendar_login_limits.attempts,1000000)+1 END,window_start=CASE WHEN calendar_login_limits.window_start<=now()-interval '15 minutes' THEN now() ELSE calendar_login_limits.window_start END RETURNING attempts`;return Number(row.attempts)<=max}
export async function signIn(name,password,setupCode,req){
 if(typeof name!=='string'||name.length>128||typeof password!=='string'||password.length>256||!process.env.APP_ORIGIN)return null;
 const sql=database();
 const source=loginSourceKey(req?.headers,process.env.VERCEL==='1');
 if(!await takeAttempt(sql,source,30))return null;
 const [a]=await sql`SELECT user_id,username,password_hash,setup_hash,must_change FROM public.calendar_accounts WHERE username=${name}`;
 if(!a)return null;
 if(!await takeAttempt(sql,a.user_id,8)||!await verify(password,a.password_hash)||a.must_change&&!await verify(setupCode,a.setup_hash))return null;
 const token=randomBytes(32).toString('hex');
 const rows=await sql`INSERT INTO calendar_sessions(token_hash,user_id,expires_at) SELECT ${digest(token)},user_id,now()+interval '7 days' FROM public.calendar_accounts WHERE user_id=${a.user_id} AND password_hash=${a.password_hash} RETURNING user_id`;
 if(!rows.length)return null;
 await sql`DELETE FROM calendar_login_limits WHERE account=${a.user_id}`;
 return {token,mustChange:a.must_change};
}
export async function sessionFromToken(token){try{if(!token||! /^[a-f0-9]{64}$/.test(token))return null;const [row]=await database()`SELECT a.user_id,a.username,a.must_change FROM calendar_sessions s JOIN public.calendar_accounts a ON a.user_id=s.user_id WHERE s.token_hash=${digest(token)} AND s.expires_at>now()`;return row||null}catch{return null}}
export async function sessionAccount(){return sessionFromToken((await cookies()).get(COOKIE)?.value)}
export async function currentUser(){const a=await sessionAccount();return a&&!a.must_change?a.user_id:null}
export async function changePassword(oldPassword,newPassword){
 const token=(await cookies()).get(COOKIE)?.value;if(!token||! /^[a-f0-9]{64}$/.test(token))return false;
 if(typeof newPassword!=='string'||newPassword.length<12||newPassword.length>128||!newPassword.trim()||newPassword===oldPassword)return false;
 const sql=database();const [a]=await sql`SELECT a.user_id,a.username,a.password_hash FROM public.calendar_accounts a JOIN calendar_sessions s ON s.user_id=a.user_id WHERE s.token_hash=${digest(token)} AND s.expires_at>now()`;
 if(!a||newPassword.toLowerCase()===a.username.toLowerCase()||!await takeAttempt(sql,'password:'+a.user_id,6)||!await verify(oldPassword,a.password_hash))return false;
 const next=await hashPassword(newPassword);
 const rows=await sql`WITH changed AS (UPDATE public.calendar_accounts SET password_hash=${next},setup_hash=NULL,must_change=false,updated_at=now() WHERE user_id=${a.user_id} AND password_hash=${a.password_hash} AND EXISTS(SELECT 1 FROM calendar_sessions WHERE token_hash=${digest(token)} AND user_id=${a.user_id} AND expires_at>now()) RETURNING user_id), revoked AS (DELETE FROM calendar_sessions WHERE user_id IN(SELECT user_id FROM changed)) SELECT user_id FROM changed`;
 if(rows.length===1){await sql`DELETE FROM public.calendar_login_limits WHERE account=${'password:'+a.user_id}`;return true}return false;
}
export async function revoke(token){if(token)await database()`DELETE FROM calendar_sessions WHERE token_hash=${digest(token)}`}
export function validOrigin(req){try{const origin=req.headers.get('origin');const allowed=[new URL(process.env.APP_ORIGIN).origin,'https://warmie-calendar.vercel.app'];return allowed.includes(origin)&&new URL(req.url).origin===origin}catch{return false}}
export function cookieOptions(){return {httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:604800}}
