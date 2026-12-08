# TimeBox · 时光宝盒

Private two-account calendar, life journal, media collection, surprises and virtual companions.

Production: https://timebox.snowrealm.pet

## Development
- Node.js 22; `npm install`, `npm test`, `npm run build`, `npm run dev`.
- Use an isolated database for development. Apply all 36 numbered SQL migrations in order. Do not copy private production data.
- `npm run smoke:local`: anonymous HTTP checks against disposable local Next.js.
- `npm run smoke:authenticated` and `npm run smoke:browser`: isolated CI PostgreSQL fixture only. See [authenticated QA](docs/authenticated-http-qa.md) and [browser QA](docs/browser-qa.md).
- `npm run smoke:production` and `npm run smoke:csp:production`: anonymous, read-only production checks.

## Current status
Read [HANDOVER.md](HANDOVER.md) first. It records the last verified baseline, remaining security work, deployment rollback, asset requirements and testing boundaries. Do not commit personal photos, dates, messages or credentials. Live R2 upload acceptance was completed manually by the owner; do not repeat it or add application-specific upload quotas.
