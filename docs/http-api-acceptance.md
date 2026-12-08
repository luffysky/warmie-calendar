# HTTP API acceptance record (2026-12-08)

Production commit 207417a, canonical origin https://timebox.snowrealm.pet. All 42 anonymous GET routes were exercised over HTTP: 34 x 401, 2 x 403, 1 x 404, 5 x 405; all returned private, no-store. No application session or production mutation was used. CSP baseline and Report-Only headers observed on pet-memory.

## Repeatable smoke tests
- `npm run smoke:production`: read-only anonymous GET checks against the canonical production origin. No cookies, no write requests, no credentials.
- `npm run build && npm run smoke:local`: starts a loopback-only Next server without DB or R2 credentials; checks the GET manifest and all exported mutation methods using an anonymous, invalid-origin request. The retired media POST is expected to return 410. This is an HTTP authorization/CSRF rejection smoke, not authenticated application validation. CI runs it after build.
- Manifest coverage test ensures new routes and exported write methods are not silently omitted.

## Remaining
Authenticated Owner/Guest HTTP reads and CRUD, concurrent mutations and CSP browser resource checks require an isolated configured application environment and synthetic test accounts. Do not use live user sessions, send real push notifications or mutate production fixtures. SEC-012 credential cutover remains blocked; the anonymous checks do not validate it.
