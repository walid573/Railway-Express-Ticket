# ADR-0009 — Stack and Repository Amendment

| Field | Value |
| --- | --- |
| Status | Approved baseline |
| Date | 2026-12-02 |
| Basis | Stakeholder approval; ADR-0001, ADR-0002, ADR-0003, ADR-0004, ADR-0007, ADR-0008 |
| Effect | Amends ADR-0002, ADR-0004, ADR-0007 and ADR-0008; ADR-0001 and ADR-0003 unchanged |

## Context
The stakeholder revised the implementation approach:
- keep MongoDB and Vercel;
- use **BetterAuth** for authentication;
- use **shadcn** for UI components;
- maintain **two independent repositories**, one for the client and one for the server;
- deploy client and server separately on Vercel;
- keep JWT bearer tokens as the API contract, even when using BetterAuth.

"Two independent repositories" was clarified as separate client/server codebases, **not**
splitting the backend into microservices. The backend remains a single logical service.

## Decision

1. **Authentication:** use BetterAuth configured to issue and validate **JWT bearer tokens**.
   - The API contract remains `Authorization: Bearer <JWT>`.
   - Roles and ownership are still derived server-side; clients cannot supply a role.
   - Password policy remains 8–128 characters.
   - Seeded operator/admin accounts remain required.
   - BetterAuth version, JWT configuration and any user/session schema mapping are **TBD**.

2. **Frontend components:** use **shadcn** as the component library for the Next.js client.
   - Components must be audited against WCAG 2.2 AA and `09-ui-spec.md`.
   - No business logic or direct persistence access in components.
   - No cancellation, refund, waitlist, QR or boarding-pass controls.

3. **Repository topology:** two independent repositories.
   - Client repo: Next.js application.
   - Server repo: Express API deployed as a Vercel serverless function.
   - `docs/07-api-spec.yaml` is the authoritative contract; both repos are test-bound to it.
   - No duplicated business rules; the server remains the only owner of domain logic.

4. **Deployment:** two Vercel projects (client and server).
   - CORS allowlist is explicit.
   - Environment secrets are configured per project.
   - Server uses MongoDB Atlas and the scheduled expiry trigger.

5. **Unchanged:** MongoDB Atlas replica set, modular backend, test-mode payments via
   SSLCommerz adapter, no microservices, no cancellation/refund/waitlist.

## Alternatives considered
- **Custom JWT implementation** — superseded for auth implementation, but the JWT API contract is retained.
- **BetterAuth cookie sessions** — rejected; would change the approved API security scheme.
- **Monorepo with shared packages** — rejected by stakeholder; replaced by strict API-contract governance.
- **Backend microservices** — rejected; would complicate booking invariants.

## Consequences
- Positive: independent client/server delivery; mature auth library; reusable accessible UI primitives.
- Negative: contract-drift risk across two repos; CORS and environment configuration overhead;
  BetterAuth/shadcn versions must be pinned and audited.
- Required: API-contract tests in both repos; explicit CORS policy; documentation sync.

## Follow-up tasks
- Update ADR-0002, ADR-0004, ADR-0007, ADR-0008, architecture, API spec, UI spec, security doc and roadmap/TASKS.
- Resolve BetterAuth version/config, JWT lifetime and schema mapping.
- Resolve shadcn component audit checklist.

No code is authorised by this ADR.
