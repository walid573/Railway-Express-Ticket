# Railway Ticket Booking System — Architecture Baseline

| Field | Value |
| --- | --- |
| Document | `05-architecture.md` |
| Status | **Approved baseline** |
| Date | 2026-11-30 |
| Basis | `01-overview.md`, `02-requirements.md` (authoritative SRS), `03-business-rules.md`, `04-user-flows.md` |
| Scope | Architecture and technology recommendation — **no application code** |

> The authoritative SRS (`02-requirements.md`) is technology-neutral by constraint
> SC-09. This document records the **approved** technology choices in `docs/decisions/`;
> it does not amend the SRS. ADR-0009 amends the authentication, UI, repository and
> deployment decisions. `docs/plan.md` remains an unapproved draft.

---

## 1. Architectural principles

Derived from the approved SRS and business rules:

1. **Correctness first** — no double booking, no unpaid confirmation (NFR-001, NFR-002).
2. **Data consistency** — atomic booking and seat changes, idempotent external events (NFR-007, NFR-015).
3. **Security** — server-side authority decisions, role and ownership checks, no secrets in clients (NFR-004–NFR-006, NFR-016).
4. **Simplicity** — small showcase, small team, no unnecessary dependencies (NFR-010).
5. **Testability** — concurrency, expiry and payment verification must be demonstrable (SRS §8).
6. **Provider neutrality** — payment requirements do not assume vendor capabilities (AS-09; SRS §6.2).
7. **No silent scope change** — cancellation, refunds and waitlist remain out of scope (SC-06).

---

## 2. Decision summary

| Area | Decision | ADR |
| --- | --- | --- |
| Overall style | Single logical backend service, not microservices | [0001](decisions/0001-architecture-style.md) |
| Frontend / backend | Two independent repos; Next.js pure client, Express sole API owner; no duplicated logic | [0002](decisions/0002-frontend-backend.md) |
| Database | Single MongoDB Atlas replica set with atomic updates and transactions | [0003](decisions/0003-database.md) |
| Authentication | BetterAuth configured for JWT bearer tokens; server-side role and ownership checks | [0004](decisions/0004-authentication.md), [0009](decisions/0009-stack-amendment.md) |
| UI components | shadcn, audited for WCAG 2.2 AA | [0009](decisions/0009-stack-amendment.md) |
| Payments | SSLCommerz in test mode behind an adapter; verified notifications only | [0005](decisions/0005-payment-provider.md) |
| Background jobs | Scheduled expiry job invoking an idempotent API endpoint | [0006](decisions/0006-background-jobs.md) |
| Deployment | Two Vercel projects: Next.js client + Express serverless function | [0007](decisions/0007-deployment.md), [0009](decisions/0009-stack-amendment.md) |
| Stack | Approved stack and justification | [0008](decisions/0008-technology-stack.md) |

---

## 3. Architecture diagrams

### 3.1 System context

```mermaid
flowchart LR
    Passenger["Passenger browser"] --> Web["Next.js frontend"]
    Staff["Operator / admin browser"] --> Web
    Web -->|"HTTPS, JSON, JWT"| API["Express API"]
    API -->|"read / write"| DB[("MongoDB Atlas")]
    API -->|"initiate test payment"| Pay["Payment provider - SSLCommerz test mode"]
    Pay -->|"verified status notification"| API
    API -->|"send two notifications"| Mail["Email delivery service"]
    Scheduler["Scheduled expiry job"] -->|"invoke sweep"| API
```

### 3.2 Component view

```mermaid
flowchart TD
    subgraph Client["Next.js frontend - pure client"]
        UI["Pages and components"]
    end

    subgraph Backend["Express API - one logical service"]
        HTTP["HTTP routes and input validation"]
        Services["Application services"]
        Domain["Booking rules and state machine"]
        Repos["Persistence repositories"]
        Adapters["Payment and email adapters"]
    end

    UI --> HTTP
    HTTP --> Services
    Services --> Domain
    Services --> Repos
    Services --> Adapters
    Repos --> DB[("MongoDB Atlas")]
    Adapters --> Pay["Payment provider"]
    Adapters --> Mail["Email service"]
    Scheduler["Expiry scheduler"] --> HTTP
```

Notes:
- The API is a **single logical service** with modules; it is not split into
  independently deployed domain services.
- Client and server are independent repositories (ADR-0009); UI components use shadcn.
- Adapters isolate provider-specific details from the booking logic.

### 3.3 Deployment view

```mermaid
flowchart TB
    Browser["Reviewer browser"] --> Edge["Vercel HTTPS edge"]
    Edge --> NextApp["Vercel project 1 - Next.js client repo"]
    Edge --> ApiFn["Vercel project 2 - Express serverless function repo"]
    NextApp -->|"HTTPS JSON + JWT"| ApiFn
    ApiFn --> Atlas[("MongoDB Atlas replica set")]
    ApiFn --> Pay["SSLCommerz test mode"]
    ApiFn --> Mail["Email service"]
    Cron["Vercel Cron / scheduled trigger"] --> ApiFn
```

Notes:
- Client and server are **two independent repositories and two Vercel projects**.
- `docs/07-api-spec.yaml` is the authoritative contract; both repos are test-bound to it.
- CORS is explicitly allowed between the two project origins.
- Functions are stateless; persistent state is only in MongoDB.
- Secrets are supplied as environment configuration per project, never bundled to the client.

### 3.4 Expiry job interaction

```mermaid
sequenceDiagram
    participant J as Expiry scheduler
    participant A as Express API
    participant D as MongoDB

    J->>A: Trigger expiry sweep
    A->>D: Find unpaid reservations past expiry
    loop each reservation
        A->>D: Check stored verified payment status
        alt Success already recorded
            A->>D: Confirm booking and seat atomically
        else Unpaid
            A->>D: Expire booking and release seat atomically
        end
    end
    A-->>J: Sweep result
```

The sweep does not depend on a provider query capability; verification happens when
the provider notification is received (FR-031–FR-036).

---

## 4. Architecture evaluation

### 4.1 Monolith vs microservices

| Criterion | Modular monolith (recommended) | Microservices |
| --- | --- | --- |
| Fit with showcase scope | Strong: one codebase, one deployment, easy demo. | Weak: operational overhead without user benefit. |
| Booking invariants | Local transactions and atomic updates are straightforward. | Requires distributed consistency and compensating actions. |
| Team size | Suitable for a small team. | Needs ownership boundaries and infrastructure. |
| Scalability | Adequate for a 100-seat-per-journey showcase. | Unnecessary at this scale. |
| Failure modes | Fewer network hops between internal components. | More failure paths to demo and diagnose. |

**Decision:** modular monolith. Split into services only if a future requirement
justifies independent scaling or deployment. See ADR-0001.

### 4.2 Frontend/backend separation

- **Decision:** Next.js is a pure client in its own repository; Express is the sole
  API owner in a separate repository. No booking rules are duplicated in client code.
- **Contract:** `docs/07-api-spec.yaml` is authoritative; both repositories run contract
  tests against it to prevent drift.
- **Boundary:** HTTPS JSON with JWT bearer tokens; explicit CORS allowlist; schema
  validation at the API edge.
- **Backend topology:** single logical service with modules — not microservices.
- See ADR-0002 and ADR-0009.

### 4.3 Database

- **Recommendation:** one MongoDB Atlas database configured as a replica set.
- **Why:** stakeholder-selected database; replica set enables multi-document
  transactions; document model fits journeys, seats and bookings.
- **Consistency approach:** atomic seat state changes, unique indexes as a backstop,
  idempotency ledger for provider notifications, and compare-and-set state transitions.
  Detailed rules remain in `03-business-rules.md`.
- **Alternatives:** relational DB would give strong constraints but was not selected;
  standalone MongoDB cannot support the required transactions.
- See ADR-0003.

### 4.4 Authentication

- **Decision:** use **BetterAuth configured to issue and validate JWT bearer tokens**.
  The API contract remains `Authorization: Bearer <JWT>`.
- The API verifies signature and expiry on every protected request.
- Role and ownership are derived from verified server state, never from client input.
- Staff accounts are seeded; passenger self-registration is allowed.
- BetterAuth version/config, JWT lifetime and any user/session schema mapping are **TBD**.
- See ADR-0004 and ADR-0009.

### 4.5 Payments

- **Recommendation:** integrate SSLCommerz in **test mode only** behind a payment
  adapter. The booking service depends on a provider-neutral interface.
- Confirmation requires a verified provider notification whose amount and reference
  match the stored record. Client success assertions are ignored (FR-028–FR-037).
- A notification ledger provides idempotency (NFR-007).
- No refunds, no live payments, and no vendor-specific capabilities are assumed.
  Exact integration mechanics remain **TBD** (SRS §9 item 19).
- See ADR-0005.

### 4.6 Background jobs

- **Recommendation:** an expiry sweeper triggered by a scheduled job that calls an
  authenticated internal API endpoint. The job is idempotent and safe to re-run.
- **Why not an in-process timer:** serverless functions are stateless and may not
  persist between invocations.
- Email delivery is attempted from the confirmation path; failure is observable and
  does not change booking state. A queue/outbox is not introduced in the MVP.
- See ADR-0006.

### 4.7 Deployment

- **Decision:** two Vercel projects — one for the Next.js client repo, one for the
  Express server repo wrapped as a serverless function.
- MongoDB Atlas is external. Secrets are configured per project via environment variables.
- A public HTTPS URL satisfies NFR-012. Deployment requires explicit approval (NFR-014).
- CORS is explicitly allowed between the two project origins.
- **Alternative:** a single Vercel project was superseded by the stakeholder's two-repo
  choice (ADR-0009).
- See ADR-0007 and ADR-0009.

---

## 5. Approved technology stack

See ADR-0008 and ADR-0009 for the consolidated decision.

| Layer | Choice | Justification |
| --- | --- | --- |
| Frontend | Next.js with strict TypeScript | Stakeholder choice; strong fit for Vercel. |
| UI components | shadcn | Stakeholder choice; project-owned components; WCAG 2.2 AA audit required. |
| Backend | Node.js + Express.js with strict TypeScript | Stakeholder choice; simple, explicit API ownership; one logical service. |
| Validation | Schema validation at the HTTP boundary (candidate: Zod) | Satisfies NFR-003; derives types from one schema; small dependency. |
| Database | MongoDB Atlas replica set, thin repository layer | Stakeholder choice; transactions and atomic updates support booking invariants. |
| Auth | BetterAuth configured for JWT bearer tokens | Approved amendment; stateless API contract preserved; config TBD. |
| Payments | SSLCommerz test mode behind an adapter | Stakeholder decision; keeps provider details isolated; no assumed capabilities. |
| Email | Resend **recommended, approval TBD** | Simple provider for two transactional emails; can be replaced behind an adapter. |
| Background jobs | Vercel Cron or equivalent scheduled trigger | Reliable invocation of the idempotent expiry endpoint without in-process timers. |
| Deployment | Two Vercel projects (client + server) | Approved two-repo topology; independent releases. |
| Repository topology | Two independent repositories | Stakeholder choice; OpenAPI contract governs the boundary. |
| Testing | Unit/integration tests with test MongoDB + contract tests in both repos | Required by SRS acceptance criteria and two-repo governance. |

No ORM/ODM, message queue, cache, service mesh or backend microservices is proposed for the MVP.

---

## 6. Consistency mechanisms (architecture level)

- **Seat exclusivity:** atomic document update on a seat from `AVAILABLE` to `HELD`;
  at most one booking can win (FR-021, FR-022, NFR-001).
- **Backstop:** a unique index on active bookings for the same journey and seat.
- **State transitions:** compare-and-set on booking status and version makes repeated
  events no-ops (NFR-007, NFR-015).
- **Expiry:** sweeper confirms if a validated success already exists; otherwise it
  expires the booking and releases the seat atomically (FR-036, NFR-008).
- **Payment truth:** only verified provider notifications can confirm (NFR-002).
  Verification precedes ledger insertion; the recorded outcome drives deduplication and
  manual-review flagging under FR-051 and FR-054.

These mechanisms implement the approved rules; they do not add new business policy.

---

## 7. Open items affecting architecture

From SRS §9 and ADRs:
1. Reservation hold duration (`HOLD_MINUTES`).
2. Exact SSLCommerz integration mechanics (provider identity, notification format,
   verification, test setup).
3. BetterAuth version/config, JWT lifetime and user/session schema mapping.
4. shadcn component accessibility audit results.
5. Search authentication requirement and time-zone handling.
6. Email provider approval and exact email content.
7. API-contract governance details for the two independent repositories.
8. Passenger identity source: SRS AS-02 says the passenger is the account holder, while
   the API currently accepts client-supplied passenger name/email (see `06-database-design.md`).
9. Representation of the FR-051 manual-review flag and whether a staff review view is needed.
10. Payment `CANCELED` notification semantics; no cancellation or refund operation is added.

---

## 8. Traceability

| SRS area | Architecture response |
| --- | --- |
| SC-01, SC-02, SC-06 | Showcase scope, test-mode payments, exclusion of cancellation/refund. |
| SC-09, AS-09 | Provider-neutral SRS; ADRs record approved technology choices, not SRS amendments. |
| NFR-001, NFR-015 | Atomic single-service design, unique indexes, compare-and-set. |
| NFR-004–NFR-006, NFR-016 | BetterAuth-issued JWT verified server-side; role/ownership server-derived; adapter isolation; env-based secrets; PII-safe logging. |
| NFR-007, NFR-008 | Notification idempotency ledger, scheduled expiry sweep. |
| NFR-010, NFR-012 | Minimal stack, two Vercel projects governed by one API contract. |
| FR-028–FR-037 | Payment adapter, verification boundary, no client-trusted status. |
| FR-043–FR-045 | Ownership and staff views in the API service layer. |

---

*End of architecture baseline (amended by ADR-0009). No application code has been
written and no SRS requirement has been changed.*
