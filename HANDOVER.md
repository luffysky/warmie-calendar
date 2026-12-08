# TimeBox · 開發交接
Updated 2026-12-08. This document is intentionally free of account credentials, personal dates, private messages, media URLs and real administrative slugs.

## 1. Repository and deployment
- Repository: luffysky/warmie-calendar, branch main.
- Production: https://timebox.snowrealm.pet ; Vercel project warmie-calendar.
- Database: the Vercel Marketplace Neon integration, PostgreSQL 18, not an unrelated similarly named Neon project.
- Stack: Next.js 16 App Router, React 19, Neon, Cloudflare R2, PWA, Three.js/canvas, simplified-Chinese UI.
- Database migrations 001–036, 42 API route files.
- Never use real users or live writes for QA. Use disposable PostgreSQL and generated synthetic accounts; CI removes the service container. No actual push, AI call, or R2 upload in automated acceptance. Preserve production data.

## 2. Verified baseline
Commit 631793daf3a3f7b4b2c353a5270a660c415cccbb, GitHub Actions 48069090848:
- 162/162 unit tests.
- 88/88 anonymous HTTP checks.
- 71/71 authenticated HTTP groups.
- 26/26 Chromium groups; 23/23 WebKit groups.
- 370/370 total (sums test groups, not all individual assertions). All four CI jobs passed.
- Deployment READY. Owner/Guest admin console and media pages, opposite-account 404, quote studio, all seven birthday preview stages, guest birthday gate, nonce rejection and runtime checks passed.
- WebKit is Linux headless, not a physical Safari device. Actual mobile battery use, real microphone behavior and formal visual assets remain distinct acceptance tasks.

## 3. Implemented functional areas
Calendar (year/month/week/day and lunar dates), life journal, tasks, habits, mood, recurring events, reminders, finances and goals, user layouts and packages, media management, persistent music player, video, lyrics/subtitles, quotes, surprises/drafts, birthday scene and letter gates, virtual pets, pet rooms, wardrobe, games, memory and state synchronization.
Security: RLS and scoped runtime role, bounded request bodies, session revocation, account isolation, atomic goal contributions and limits, append deduplication, letter transition guard, memory epochs/tombstones, rate guard, anonymous checks, stale-account header consistency on updated pet sync clients. Old already-open clients need reload for the new consistency guard. This guard does not replace server authentication.
Performance: React render-only query deduplication (one session query and one layout query verified), minute clock on home, coalesced reads, no initial identical preference PUT, offscreen rendering sleep, device profile persisted in localStorage, no speculative private route prefetch at home/player. All performance phases P01–P04 have verified baseline results. Local CI timings are not production network or battery measurements.

## 4. Security release and rollback
SEC-019: baseline CSP has been enforced; script-only nonce enforcement is now default-on for production documents in the new release. CI browser job exercises the default rather than forcing a special flag. Each document receives a fresh nonce, supplied to Next and the performance bootstrap. Keep resource/media/connect policy Report-Only; do not claim full CSP enforcement. Before release acceptance, verify the new CI run and anonymous production /login nonce/header freshness. Use `npm run smoke:csp:production` to repeat. If the script-only release breaks functionality, set `CSP_ENFORCE_NONCE=false` in the deployment and redeploy, or roll back to the verified previous deployment. Do not disable baseline CSP.
SEC-012: optional dedicated business runtime connection is implemented, but the credential has NOT been provisioned or switched. Prior credential creation was blocked. Do not retry/bypass that blocked action, invent a credential, rotate the existing DATABASE_URL, or enable DATABASE_RUNTIME_REQUIRED until the dedicated credential is independently provisioned and verified. Existing scoped role and RLS remain; they are not the same as credential/process isolation. See docs/SEC-012-runtime-connection.md.
R2: owner has explicitly accepted real upload manually and requested no more live R2 validation. No extra application file size/capacity/frequency restrictions. Existing native provider constraints and authorization remain. Do not call R2 connection probe or manipulate live assets for QA.

## 5. Release checklist
- [x] 36 migrations clean rebuild.
- [x] 370 baseline test groups, latest fully green CI.
- [x] Performance P01–P04 baseline.
- [x] Pet stale-account HTTP regression and admin/birthday/browser regression.
- [x] R2 owner manual upload acceptance.
- [x] Default-on script CSP: CI 48069090848 all passed and deployment READY.
- [ ] Production CSP path classification and public header verification: initial anonymous /login HTTP response was HTML 200 with five inline scripts but no nonce. Removed Accept-only classification and added regression for text/html, */* and application/json; API and static resources excluded. New build and verification pending.
- [ ] SEC-012 dedicated low-privilege credential switch: blocked, not completed.
- [ ] Final private asset-dependent/physical-device acceptance when assets are supplied.
- [ ] Formal art production and staging of assets.

## 6. Asset production order (no personal images in Git)
Use docs/character-rig.md, docs/pet-v3-visual-spec.md, lib/character-rig.js, lib/wardrobe.js, docs/BIRTHDAY-STAGES.md and lib/birthday-stages.js as source of truth. Build the cat and doll's full transparent illustrations first, then same-canvas parts (512–1024 px per existing rig spec, preserve coordinate system; do not crop parts independently). Cat has nine parts plus full fallback; doll has eight plus full fallback. Wardrobe catalog has eighteen slots/items (nine per character). Next: furniture/room and two-character interaction assets; daily and immersive scenery; seven birthday stages, final letter visuals and music. Tune rig pivots and layer overlaps against approved artwork. Owner uploads private files via existing media workflow. Do not generate or publish personal art without the agreed appearance references; private original media stays outside source control.

Asset inventory is now executable via npm run assets:inventory. See docs/ASSET-PRODUCTION.md for 106 catalog slots, delivery sequence and acceptance. 106 is the slot count, not mandatory file count; approved character appearance and actual artwork still pending.

## 7. Resume procedure
Read this file and the actual main branch head, check latest GitHub CI and Vercel deployment before claiming status. Review docs/performance-qa.md, docs/SEC-019-csp.md, docs/SEC-012-runtime-connection.md. Keep the unfinished checklist accurate after each stage. No real R2 retest, no credential bypass, no fabricated test results. Prefer an independent, synthetic test fixture for new work.
