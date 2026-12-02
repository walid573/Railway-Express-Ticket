# ADR-0004 — Authentication

| Field | Value |
| --- | --- |
| Status | Approved baseline |
| Date | 2026-11-30 |
| Basis | Stakeholder auth choice; SRS FR-001–FR-009, FR-047, NFR-004, NFR-005 |

## Context
Three roles exist: passenger, operator, admin. Staff accounts are seeded; passengers
self-register. Ownership and role decisions must be server-side and cannot be supplied
by clients. Session renewal behaviour is not yet resolved (SRS §9).

## Decision
Use **BetterAuth configured to issue and validate JWT bearer tokens**. The API contract
remains `Authorization: Bearer <JWT>`. The API verifies signature and expiry on every
protected request. Role and ownership are derived from verified server state; booking
queries are scoped to the authenticated owner unless the caller is authorised staff.
Invalid or expired tokens require re-authentication (FR-047). Clients cannot supply a role.

## Alternatives considered
- **BetterAuth cookie sessions** — rejected by ADR-0009: would change the approved API
  security scheme.
- **Custom JWT implementation** — superseded for auth implementation, but the JWT contract
  is retained.
- **Guest checkout with lookup tokens** — rejected: booking ownership is account-based.

## Consequences
- Positive: stateless API, mature auth library, simple fit for serverless functions.
- Negative: BetterAuth version/config and user/session schema mapping are TBD; token
  revocation is limited without extra machinery.
- TBD: BetterAuth JWT lifetime, refresh strategy and session duration remain open in SRS §9.

No code is authorised by this ADR.
