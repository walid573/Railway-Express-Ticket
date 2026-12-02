# ADR-0007 — Deployment

| Field | Value |
| --- | --- |
| Status | Approved baseline |
| Date | 2026-11-30 |
| Basis | Stakeholder deployment target; SRS NFR-006, NFR-012–NFR-014 |

## Context
The project is a short showcase that must be publicly reachable. The stakeholder
stated Vercel as the deployment target. Express cannot run as a long-lived process on
Vercel, so it must be adapted or replaced.

## Decision
Deploy to **Vercel** as **two projects** (amended by ADR-0009):
- Project 1: Next.js frontend from the client repository;
- Project 2: Express API wrapped as a **serverless function** from the server repository;
- MongoDB Atlas external to Vercel;
- secrets supplied through environment configuration per project;
- explicit CORS allowlist for cross-project calls;
- scheduled trigger for the expiry sweeper.

No long-lived server is operated. Deployment requires explicit approval (NFR-014).

## Alternatives considered
- **Next.js API routes only** — simpler, but would replace the stakeholder-stated Express
  backend; requires a new approval (see ADR-0002).
- **Single Vercel project** — superseded by ADR-0009; stakeholder chose two independent repos.
- **Separate non-Vercel host for Express** — rejected: more operational complexity.

## Consequences
- Positive: independent client/server releases; one platform family; public URL.
- Negative: serverless cold starts, Express wrapper config, CORS and env config duplication.
- Operational: database connections should be reused across invocations; contract tests guard drift.

No code is authorised by this ADR.
