# Performance acceptance
Baseline commit 5c771a1: CI 48020701795 passed 157 HTTP and 41 browser groups (198 total). The user manually verified R2 upload and requested no further live R2 testing or extra quotas.
## P01 Server render
Previously the root layout and home page each verified the session and queried the same saved layout. A React request-scoped cache now shares the result during a single server render. No persistent cache, no browser storage of credentials or private layout added, no changes to API authorization or database roles.
Expected change on a full home render: session reads 2 -> 1; layout reads 2 -> 1. QA transport records only query category labels inside its disposable process. Three serial HTML requests (owner, guest, owner) each require one session and one layout read; elapsed time logged, no credentials or SQL parameters. Results pending CI. Timing from the local fixture is not production latency.
## Remaining
P02 client render and duplicate request reduction; P03 idle/background rendering and polling; P04 first/repeat-load browser measurement and cache checks; P05 final security and deployment review. SEC-012 credential switch remains blocked; strict script CSP is validated in CI but not enabled in production. R2 live acceptance excluded by user instruction.

## P02 Client render and request coalescing
Home clock updates only at minute boundaries and pauses in hidden documents; immersive clock retains seconds. Home scene and quote effects suspend while immersive view owns those requests. Per-consumer refresh coordinator prevents overlapping scene/media list fetches, coalesces focus bursts, and preserves explicit media invalidation. No cross-user or persistent private response cache. Player preferences skip initial identical write and serialize changes; request teardown aborts in-flight client reads/writes. Unit tests cover clock timing, coalescing, stop, initial no-op, latest value and failure behavior. Runtime validation pending CI.
