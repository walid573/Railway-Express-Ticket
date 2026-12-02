# ADR-0006 — Background Jobs

| Field | Value |
| --- | --- |
| Status | Approved baseline |
| Date | 2026-11-30 |
| Basis | SRS FR-024, FR-025, FR-036, NFR-007, NFR-008, NFR-013 |

## Context
Unpaid reservations must expire automatically and release seats. Serverless functions
are stateless, so in-process timers are unreliable. The expiry operation must be safe
if triggered repeatedly or concurrently (NFR-007, NFR-008). Email send failures must
not change booking state (FR-042).

## Decision
Implement an **expiry sweeper triggered by a scheduled job** (for example Vercel Cron)
that calls an authenticated internal API endpoint. The endpoint:
- finds unpaid reservations past expiry;
- checks the stored verified payment status;
- confirms if success is already recorded, otherwise expires and releases the seat atomically;
- is idempotent and safe to re-run.

Email delivery remains part of the notification path, with failures recorded, not a
separate queue in the MVP.

## Alternatives considered
- **In-process timer** — rejected: unreliable in serverless and hard to observe.
- **Message queue / outbox** — rejected for MVP as unnecessary complexity; may be revisited.

## Consequences
- Positive: predictable scheduling; simple implementation; matches SRS invariants.
- Negative: depends on the deployment platform's scheduler; the internal endpoint must
  be protected.
- TBD: hold duration remains open in SRS §9. The late-success-after-expiry policy is
  resolved by FR-051: no auto-confirm, flag for manual review, no automatic refund.

No code is authorised by this ADR.
