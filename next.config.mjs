import {baselineCsp,candidateCsp} from './lib/security-policy.js';
const securityHeaders = [
  { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Preserve the Origin on same-origin form POSTs; never send referrers cross-origin.
  { key: 'Referrer-Policy', value: 'same-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Cache-Control', value: 'private, no-store' },
  { key: 'Content-Security-Policy', value: baselineCsp },
  ...(process.env.NODE_ENV==='production' ? [{key:'Content-Security-Policy-Report-Only',value: candidateCsp}] : []),
];
export default {
  poweredByHeader: false,
  // Preserve the native driver module instance for Node transport configuration.
  serverExternalPackages: ['@neondatabase/serverless'],
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};
