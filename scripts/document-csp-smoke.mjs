// Read-only production check. Never sends cookies, credentials, or mutations.
import assert from 'node:assert/strict';
const origin=process.argv[2]||'https://timebox.snowrealm.pet';
if(!['https://timebox.snowrealm.pet','https://warmie-calendar.vercel.app'].includes(origin))throw Error('Unrecognized production origin');
async function check(accept){
 const response=await fetch(origin+'/login',{headers:{Accept:accept},redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(15000)});
 assert.equal(response.status,200,'Login document status');
 const csp=response.headers.get('content-security-policy')||'';
 const report=response.headers.get('content-security-policy-report-only')||'';
 const cache=response.headers.get('cache-control')||'';
 assert.ok(/private/i.test(cache)&&/no-store/i.test(cache),'Private document cache policy');
 assert.ok(csp.includes("frame-ancestors 'none'")&&csp.includes("object-src 'none'"),'Baseline directives');
 const nonce=csp.match(/'nonce-([A-Za-z0-9+/]{22}==)'/)?.[1];
 assert.ok(nonce&&csp.includes("'strict-dynamic'"),'Enforced script nonce missing');
 assert.ok(!csp.includes('connect-src')&&!csp.includes('media-src'),'Unexpected media/connect enforcement');
 assert.ok(report.includes('connect-src')&&report.includes('media-src'),'Candidate report-only resource policy missing');
 const html=await response.text();
 const inline=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(x=>!/(?:^|\s)src\s*=/i.test(x[1])&&x[2].trim());
 assert.ok(inline.length>0,'No inline scripts to validate');
 assert.ok(inline.every(x=>x[1].match(/(?:^|\s)nonce\s*=\s*["']([^"']+)["']/i)?.[1]===nonce),'Document nonce mismatch');
 return nonce
}
const first=await check('text/html'),second=await check('*/*');assert.ok(first!==second,'Document nonce reused');
console.log('PASS production document CSP, nonce consistency, nonce freshness, and private cache headers');
