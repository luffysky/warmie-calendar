# SEC-014 memory resource protection
- Per account: 60 mutation requests and 600 appended events per rolling-start one-minute window; maximum 30 events per request remains unchanged. Rate limit returns 429, queue retained; client backs off at least 60 seconds.
- Reset retries with a recorded receipt remain idempotent; stale epochs are still rejected before mutation admission.
- Local pending appends stop at 5,000 queued operations, with a visible message. Edits/deletes/reset may still be queued. Existing historical records are never trimmed. The existing 200-item recent display is not a storage cap.
- Active action index assists aggregation. No R2 limits are changed. Cross-device concurrency and actual browser backoff remain integration tests.