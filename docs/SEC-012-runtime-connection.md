# SEC-012 · Dedicated business database credential (staged rollout)

Business queries in lib/entries.js use businessDatabase(). The existing transaction still sets the calendar_entry_runtime role and account context. Authentication, sessions and scheduled push processing retain their existing server connection.

- DATABASE_RUNTIME_URL: separate non-owner login with no elevated Neon role, no direct table grants and permission to SET ROLE calendar_entry_runtime. Store as a sensitive server-only Vercel variable.
- DATABASE_RUNTIME_REQUIRED=true: reject missing runtime URL instead of falling back. Enable only after a dedicated credential has been provisioned and verified.
- While the variable is absent, the prior DATABASE_URL path remains compatible. This is not completed credential isolation.

Before cutover, verify the dedicated login can connect and SET ROLE calendar_entry_runtime, cannot access accounts, sessions, push keys or bypass RLS, cannot create roles or databases, and is not a member of neon_superuser. Verify both accounts and all API operations in an isolated environment. Do not use Neon API's default admin role for this credential. Preserve existing DATABASE_URL; do not rotate it as part of this rollout. The privileged credential still exists in the same Next.js deployment, so process-level isolation requires a separate service boundary in a future phase.
