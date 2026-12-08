import {NextResponse} from 'next/server';import {randomBytes} from 'node:crypto';import {sessionFromToken,COOKIE} from './lib/auth';import {protectedAdminPath,canAccessAdmin,hiddenHtml} from './lib/admin-access';import {noncePolicies,enforceScriptCsp} from './lib/security-policy';
function nextPage(req){const headers=new Headers(req.headers);headers.delete('x-timebox-nonce');headers.delete('content-security-policy');headers.delete('content-security-policy-report-only');const path=req.nextUrl.pathname;const page=!path.startsWith('/api/')&&!path.startsWith('/_next/')&&(req.headers.get('accept')||'').includes('text/html')&&!/\.[a-z0-9]+$/i.test(path);
if(!page||process.env.NODE_ENV!=='production')return NextResponse.next({request:{headers}});
const nonce=randomBytes(16).toString('base64'),policy=noncePolicies(nonce);
headers.set('x-timebox-nonce',nonce);
// Next's renderer extracts the nonce from the incoming CSP header.
headers.set('content-security-policy',policy.report);
const res=NextResponse.next({request:{headers}});
res.headers.set('Content-Security-Policy-Report-Only',policy.report);
if(enforceScriptCsp(process.env))res.headers.set('Content-Security-Policy',policy.scriptOnly);
return res}
export async function proxy(req){const path=req.nextUrl.pathname;if(protectedAdminPath(path)){let user=null;try{const a=await sessionFromToken(req.cookies.get(COOKIE)?.value);if(a&&!a.must_change)user=a.user_id}catch{}if(!canAccessAdmin(path,user,process.env))return new Response(hiddenHtml,{status:404,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'}})}return nextPage(req)}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico).*)']};
