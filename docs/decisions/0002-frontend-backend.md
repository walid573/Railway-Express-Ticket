# ADR-0002 — Frontend and Backend Separation

| Field | Value |
| --- | --- |
| Status | Approved baseline |
| Date | 2026-11-30 |
| Basis | Stakeholder stack preference; SRS FR-005, NFR-004, NFR-010 |

## Context
The stakeholder stated a Next.js frontend with a Node.js/Express.js backend. The SRS
requires server-side authority decisions and forbids duplicated functionality.
Vercel favours Next.js, but the Express preference must be respected unless changed.

## Decision
- Next.js is a **pure client**; it does not own booking rules.
- Express.js is the **single API owner** for all business logic and data access.
- Communication is HTTPS JSON with JWT bearer tokens; inputs are validated at the API edge.
- **Amended by ADR-0009:** client and server live in **two independent repositories**
  and are deployed as two Vercel projects. The OpenAPI specification is the authoritative
  contract; both repositories are test-bound to it. This is not a backend microservices split.

## Alternatives considered
- **Next.js API routes as the only backend** — simpler on Vercel, but would replace the
  stakeholder-stated Express backend and risks duplicated logic if both were kept.
- **Both API routes and Express owning logic** — rejected as duplication.
- **Monorepo with shared packages** — rejected by stakeholder in ADR-0009; replaced by
  contract governance.

## Consequences
- Positive: clear ownership, one place for invariants and validation; independent deploys.
- Negative: requires wrapping Express for serverless deployment (see ADR-0007); contract-drift
  risk across two repositories; explicit CORS policy required.
- Follow-up: contract tests in both repositories are mandatory (see TASKS.md T-020).

No code is authorised by this ADR.
