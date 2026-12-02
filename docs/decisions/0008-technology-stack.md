# ADR-0008 — Technology Stack

| Field | Value |
| --- | --- |
| Status | Approved baseline |
| Date | 2026-11-30 |
| Basis | Stakeholder statements; `docs/05-architecture.md` §5; SRS SC-09 |

## Context
The authoritative SRS is technology-neutral (SC-09). A concrete stack is nevertheless
needed to guide implementation. Some choices were stated by the stakeholder; others
are recommendations to close gaps.

## Decision (amended by ADR-0009)

| Layer | Choice | Justification |
| --- | --- | --- |
| Frontend | Next.js, strict TypeScript | Stakeholder-stated; strong Vercel fit. |
| UI components | shadcn | Stakeholder-selected; project-owned components; audit required for WCAG 2.2 AA. |
| Backend | Node.js + Express.js, strict TypeScript | Stakeholder-stated; simple, single API owner. |
| Validation | Schema validation at boundary, candidate Zod | Testable input validation (NFR-003) with derived types. |
| Database | MongoDB Atlas replica set, thin repository layer | Stakeholder-selected; transactions support invariants. |
| Auth | BetterAuth configured for JWT bearer tokens | Stakeholder-approved amendment; stateless API contract preserved. |
| Payments | SSLCommerz test mode behind an adapter | Stakeholder decision; no assumed vendor capabilities. |
| Email | Resend recommended, **approval TBD** | Simple two-email delivery; replaceable adapter. |
| Jobs | Vercel Cron or equivalent scheduled trigger | Reliable expiry invocation without in-process timers. |
| Deployment | Two Vercel projects (client + server) | Stakeholder-approved two-repo topology. |
| Repository topology | Two independent repositories | Stakeholder-approved; API contract governs the boundary. |
| Tests | Unit/integration tests with a test MongoDB instance; contract tests in both repos | Required by SRS acceptance criteria and two-repo governance. |

No ORM/ODM, cache, message queue, service mesh or backend microservices is proposed for the MVP.

## Alternatives considered
- Next.js API routes only (see ADR-0002).
- Relational database or standalone MongoDB (see ADR-0003).
- Server-side sessions (see ADR-0004).
- Other payment providers (see ADR-0005).
- Separate hosting for Express (see ADR-0007).

## Consequences
- Positive: minimal, coherent stack aligned with stakeholder statements and the SRS;
  independent client/server delivery.
- Negative: two-repo contract drift risk; shadcn accessibility audit required; email provider
  and exact SSLCommerz mechanics still need approval; BetterAuth config is TBD.
- Architecture diagrams and detailed rationale are in `docs/05-architecture.md`.

No code is authorised by this ADR.
