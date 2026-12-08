// Enforce directives that do not require changes to Next hydration or R2 delivery.
export const baselineCsp=["base-uri 'self'","object-src 'none'","frame-ancestors 'none'","form-action 'self'"].join('; ');
// Browser-console-only observation until nonce and media compatibility tests pass.
export const candidateCsp=["default-src 'self'","script-src 'self'","style-src 'self' 'unsafe-inline'","img-src 'self' data: blob: https://*.r2.cloudflarestorage.com","media-src 'self' blob: https://*.r2.cloudflarestorage.com","connect-src 'self' https://*.r2.cloudflarestorage.com","font-src 'self' data:","worker-src 'self' blob:",baselineCsp].join('; ');

export function noncePolicies(nonce){if(typeof nonce!=='string'||!/^[A-Za-z0-9+/]{22}==$/.test(nonce))throw Error('Invalid CSP nonce');const scripts="script-src 'self' 'nonce-"+nonce+"' 'strict-dynamic'";return {scriptOnly:baselineCsp+'; '+scripts,report:candidateCsp.replace("script-src 'self'",scripts)}}

// Default-on after successful Chromium and WebKit acceptance. Explicit false is the rollback switch.
export function enforceScriptCsp(env){return env.NODE_ENV==='production'&&env.CSP_ENFORCE_NONCE!=='false'}
