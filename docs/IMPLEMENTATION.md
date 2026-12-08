# Implementation status

Public repository contains generic application code only. No personal dates, photos, names, messages, music or credentials should be committed. Private surprise configuration and assets must be server-side.

## Run
Node 22, npm install, npm test, npm run dev. Apply all numbered migrations db/001 through db/036 in order in an isolated database; never use production as a test fixture. Configure exactly two distinct usernames and password hashes using the provided stdin hash script; set APP_ORIGIN and DATABASE_URL. No registration. Login fails closed without configuration. Database-backed opaque sessions, seven-day expiration, HttpOnly SameSite cookie, origin checks, account-based throttling. Production must use HTTPS.

## Calendar
Beijing civil dates, Monday-first week, year/month/week/day navigation. Lunar and traditional almanac calculations via lunar-javascript 1.7.8. The 2027 holiday and makeup-work dataset is transcribed from the Nov 5 2026 notice: https://www.xinhuanet.com/politics/20261105/378198bc10ba4d1b83837c64fef5d28b/c.html and https://paper.people.com.cn/rmrb/pc/attachement/202611/06/11a4ce96-79cd-41a4-96aa-0614cf3c87c7.pdf . Unknown years are explicitly marked. Do not interpret an absent holiday marker as an official workday. Almanac is cultural information only.

## Current acceptance
See ../HANDOVER.md for the latest verified baseline and outstanding tasks. Initial functional scope is implemented; 369 baseline test groups passed at 2f6db02. Production script CSP rollout and dedicated runtime credential remain separately tracked. Formal art and physical-device validation remain open. Do not provision new production credentials or re-run live R2 upload acceptance in QA.
