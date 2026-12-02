# Railway Ticket Booking System — Implementation Roadmap and Milestones

| Field | Value |
| --- | --- |
| Document | `10-roadmap.md` |
| Status | Approved baseline — revised planning edition |
| Date | 2026-12-02 |
| Basis | `01`–`09` approved documents, ADR-0001…0009, resolved SRS §8.3 decisions |
| Scope | Phasing, milestones, quality gates, estimates and tracking — **no application code** |
| Companion | `TASKS.md` (task catalogue with `TASK-###` IDs) |

> This roadmap sequences work. It does not change the SRS, business rules or any ADR.
> `docs/plan.md` remains an **unapproved draft** and is not a planning source.
> `AGENTS.md` at the repository root records the agent working agreement. The approved
> documents below remain the sole authority for requirements, design and decisions.

---

## 1. Sources and authority

| Source | Role |
| --- | --- |
| `docs/02-requirements.md` | **Authoritative SRS**; technology-neutral (SC-09). |
| `docs/03-business-rules.md` | Authoritative rules, role matrix, invariants and edge cases. |
| `docs/05-architecture.md`, ADR-0001…0009 | Approved architecture and technology decisions. |
| `docs/06-database-design.md`, `docs/07-api-spec.yaml` | Approved data and API contract, kept in sync. |
| `docs/08-quality-security.md` | Test matrix, AC-SEC-01…18 and release gates. |
| `docs/09-ui-spec.md` | Screen and accessibility specification (WCAG 2.2 AA). |
| `TASKS.md` | Detailed, dependency-aware task definitions. |

No railway policy, seat class, cancellation/refund rule or payment-provider capability is
added here. Anything not approved is labelled **TBD** in §6.2.

---

## 2. Phase model

Thirteen phases are used, following the requested structure with three required adaptations:

1. **Phase 5** covers **journey management only**. SRS AS-01 and §1.3 exclude separate
   station, train and route entities and multi-leg journeys; `origin`, `destination` and
   service `code` are validated fields on `journeys`, not independent managed resources.
2. **Phase 10** is **ticket confirmation and notification**, not physical tickets or QR
   codes (SRS SC-04, §1.1). The confirmed booking plus its two emails is the ticket.
3. **Phase 13** prepares CI/CD, environment configuration, monitoring and a rollback plan,
   but **no deployment occurs without explicit approval** (NFR-014, ADR-0007). No backup or
   retention policy exists (SRS §6.3); it is a decision gate, not an implementation task.

### 2.1 Phase map

| Phase | Name | Milestone | Depends on | Status | Effort (PD, provisional) |
| --- | --- | --- | --- | --- | --- |
| 1 | Planning & Validation | M1 | D-01 | BLOCKED | 5–8 |
| 2 | Repository & Infrastructure Setup | M2 | TASK-002 | NOT_STARTED | 4–6 |
| 3 | Backend Foundation | M2 | Phase 2 | NOT_STARTED | 6–9 |
| 4 | Authentication & Authorization | M3 | Phase 3, D-14, D-23 | BLOCKED | 8–12 |
| 5 | Railway Management (journeys) | M4 | Phase 4, D-13 | BLOCKED | 6–9 |
| 6 | Search & Availability | M4 | Phase 5, D-12, D-15 | BLOCKED | 4–6 |
| 7 | Seat Inventory & Reservation | M5 | Phase 6, D-10 | BLOCKED | 10–14 |
| 8 | Booking Management | M5 | Phase 7 | NOT_STARTED | 4–6 |
| 9 | Payment Integration | M6 | Phase 8, D-11 | BLOCKED | 10–16 |
| 10 | Ticket Confirmation & Notifications | M7 | Phase 9, D-15 | BLOCKED | 5–7 |
| 11 | Frontend Development & Integration | M8 | Phases 4–10, D-09 | BLOCKED | 15–22 |
| 12 | Testing & Quality Assurance | M9 | Phases 3–11 | NOT_STARTED | 12–18 |
| 13 | Production Readiness & Deployment | M10 | Phase 12 + approval | BLOCKED | 6–10 |

> Phase 2 was performed as "Stage 10" earlier and then **intentionally removed at the
> stakeholder's request**. It is therefore `NOT_STARTED` and must be recreated when the
> stakeholder asks for implementation to begin.

### 2.2 Phase definitions and exit gates

#### Phase 1 — Planning & Validation
- **Objective:** confirm that requirements, architecture, data design, API contract and
  technology decisions are mutually consistent and implementable.
- **Scope:** decision-gate closure (D-10…D-16, D-18…D-23), document validation, contract
  reference integrity, test-strategy review.
- **Exit gate:** every blocking decision has an approved value or a recorded temporary
  assumption; OpenAPI parses and all `$ref`s resolve; database design and API contract agree;
  M1 signed off.
- **Status:** BLOCKED on stakeholder decisions. TASK-002 (validation pass) is COMPLETED.

#### Phase 2 — Repository & Infrastructure Setup
- **Objective:** two independent, buildable projects with tooling and no application code.
- **Scope:** `client/` (Next.js, strict TS, ESLint/Prettier, shadcn reserved structure),
  `server/` (Express, strict TS, tooling), `.env.example` templates, scripts, ignore rules,
  READMEs, contract-governance harness, CI skeleton.
- **Exit gate:** `npm ci`, `typecheck`, `lint`, `format:check` pass in both projects; only
  `.env.example` files tracked; secret scan clean.
- **Status:** NOT_STARTED (see note above).

#### Phase 3 — Backend Foundation
- **Objective:** a server that boots, connects to MongoDB, validates input and fails cleanly.
- **Scope:** config/env validation, MongoDB connectivity with connection reuse, health
  endpoint, validation boundary, error envelope, structured logging with redaction,
  collection validators and indexes from `06-database-design.md`.
- **Exit gate:** health/smoke test passes; invalid input produces the documented error
  envelope; index definitions verified against the database design; no secrets or PII in logs.

#### Phase 4 — Authentication & Authorization
- **Objective:** BetterAuth configured for JWT bearer tokens with server-derived authority.
- **Scope:** BetterAuth config selection, registration and password policy, login and JWT
  verification, role/ownership middleware, 401/403/404 semantics, seeded staff accounts,
  admin list/role-change guards.
- **Exit gate:** AC-SEC-01…05 and AC-SEC-17 pass; client-supplied role ignored; foreign
  bookings return 404; expired/tampered tokens rejected.

#### Phase 5 — Railway Management (journeys)
- **Objective:** staff can create, update and deactivate journeys; no delete operation.
- **Scope:** journey CRUD, seat-document provisioning, atomic capacity changes, journey
  validation rules, deactivation behaviour, staff audit events.
- **Exit gate:** 100-seat cap enforced; capacity cannot fall below seats in use; fare changes
  do not alter booking snapshots; deactivated journeys hidden from search.

#### Phase 6 — Search & Availability
- **Objective:** accurate, derived search results and seat availability.
- **Scope:** `GET /journeys`, `GET /journeys/{id}/seats`, search validation, empty-result
  handling, availability derived from seat state.
- **Exit gate:** availability changes after hold, confirmation and expiry; no stored counter;
  expired-but-unswept holds never overstate availability.

#### Phase 7 — Seat Inventory & Reservation
- **Objective:** one seat cannot be held or confirmed twice, even concurrently.
- **Scope:** atomic reservation transaction, fare snapshot, command idempotency, expiry sweep
  and scheduled trigger, expired-hold reclamation, concurrency test harness.
- **Exit gate:** AC-SEC-10…12 pass; N parallel reservations produce exactly one success;
  unpaid expiry releases the seat; a recorded success at expiry confirms instead.

#### Phase 8 — Booking Management
- **Objective:** owners and authorised staff can read booking records and references.
- **Scope:** booking creation record, owner-scoped list/detail, staff all-bookings view,
  booking reference representation, confirmed-booking immutability.
- **Exit gate:** AC-SEC-03 and FR-043…045, FR-048, FR-052 pass; no modification path for a
  confirmed booking; no cancellation or refund state exists.

#### Phase 9 — Payment Integration
- **Objective:** test-mode payments whose truth comes only from verified provider notifications.
- **Scope:** payment session/initiation adapter, webhook signature verification, notification
  ledger and dedupe, amount/reference matching, failure, out-of-order and late-success paths,
  manual-review flagging.
- **Exit gate:** AC-SEC-06…09 and FR-051/FR-054 pass; forged and unverified notifications have
  no effect; duplicate delivery causes one state change and one email; no refund operation.

#### Phase 10 — Ticket Confirmation & Notifications
- **Objective:** confirmed booking and two reliable email events.
- **Scope:** email adapter, reservation and confirmation email events, delivery-failure
  observability, ticket detail rendering from confirmed booking state.
- **Exit gate:** exactly one event per kind; failure does not change booking state; no QR code,
  physical ticket or third email.

#### Phase 11 — Frontend Development & Integration
- **Objective:** complete WCAG 2.2 AA passenger and staff interfaces using shadcn.
- **Scope:** shell and design tokens, auth screens, search/results, seat selection, payment
  checkout/return, passenger dashboard/ticket, staff journey and admin screens, contract-driven
  API client.
- **Exit gate:** shadcn component audit, keyboard/screen-reader checks, all UI states from
  `09-ui-spec.md`, no duplicated business logic, no secrets in client bundle.

#### Phase 12 — Testing & Quality Assurance
- **Objective:** evidence that every release-blocking criterion passes repeatedly.
- **Scope:** unit, integration (test replica set), API/contract, security, concurrency,
  webhook idempotency, seven E2E scenarios, CI consolidation.
- **Exit gate:** `08-quality-security.md` §6.4 gates and AC-SEC-01…18 green; reports retained
  as milestone evidence.

#### Phase 13 — Production Readiness & Deployment
- **Objective:** two configured Vercel projects deployable with a documented rollback path.
- **Scope:** production env/secret review, Express serverless wrapper, CORS allowlist,
  monitoring/alerts, deployment smoke test, rollback plan, backup/retention **decision**.
- **Exit gate:** explicit deployment approval recorded; public HTTPS smoke test passes in both
  projects; no secrets in client bundle; rollback rehearsed; no destructive operation performed.

---

## 3. Milestones

### M1 — Planning and technical design approved
- **Objective:** approve a consistent, implementable design baseline.
- **Included features:** no software features; decisions and documents only.
- **Dependencies:** D-01; stakeholder input on D-10…D-16 and D-18…D-23.
- **Deliverables:** resolved decision records, validated `02`–`09` documents, synchronized
  OpenAPI contract, approved test strategy.
- **Acceptance criteria:** all blocking decisions have an approved value or recorded
  assumption; no contradiction between SRS, rules, DB design and API contract.
- **Testing requirements:** OpenAPI parse + `$ref` validation; document cross-check (completed
  by TASK-002); no code tests.
- **Completion conditions:** stakeholder sign-off recorded. **Code written alone never
  completes M1.**

### M2 — Development environment operational
- **Objective:** both independent repos build and validate from a clean checkout.
- **Included features:** project scaffolds, tooling, env templates, CI skeleton, DB foundation.
- **Dependencies:** M1; TASK-002.
- **Deliverables:** `client/` and `server/`, lockfiles, `.env.example`, READMEs, CI config,
  MongoDB connection and health endpoint, validators/indexes.
- **Acceptance criteria:** `npm ci`, `typecheck`, `lint`, `format:check` pass in both repos;
  health endpoint responds; secret scan clean.
- **Testing requirements:** smoke test; index/constraint verification; repository secret scan.
- **Completion conditions:** a clean-machine checkout passes every command above with CI evidence.

### M3 — Authentication and authorization operational
- **Objective:** verified identity and server-derived authority on every protected request.
- **Included features:** registration, login/JWT, roles, ownership scoping, seeded staff,
  admin role-change guards.
- **Dependencies:** M2; D-14, D-23, D-06, D-17.
- **Deliverables:** BetterAuth configuration, auth middleware, user admin endpoints.
- **Acceptance criteria:** AC-SEC-01…05 and AC-SEC-17 pass; role/owner/amount never accepted
  from client input.
- **Testing requirements:** unit token tests, integration auth tests, API role/IDOR tests,
  password-policy tests, expired/tampered token tests.
- **Completion conditions:** security regression report green and reviewed.

### M4 — Railway data and journey search operational
- **Objective:** staff-managed journeys with correct availability.
- **Included features:** journey create/update/deactivate, seat provisioning, capacity rules,
  search, availability, validation.
- **Dependencies:** M3; D-12, D-13, D-15.
- **Deliverables:** journey and search endpoints, seat inventory documents, indexes.
- **Acceptance criteria:** 100-seat cap; capacity floor; inactive journeys hidden; availability
  derived from seat state; fare snapshots unaffected by updates.
- **Testing requirements:** journey validation tests, index/constraint tests, search and
  availability API tests, capacity-change tests.
- **Completion conditions:** contract conformance for all journey/search endpoints.

### M5 — Reliable seat reservation operational
- **Objective:** no double booking, correct holds and deterministic expiry.
- **Included features:** seat selection, atomic reservation, fare lock, command idempotency,
  expiry sweep, booking visibility.
- **Dependencies:** M4; D-10, D-02, D-08.
- **Deliverables:** reservation and booking endpoints, expiry scheduler, concurrency harness.
- **Acceptance criteria:** AC-SEC-10…12 pass; exactly one winner under concurrency; expired
  holds reclaimed only by the owning booking.
- **Testing requirements:** parallel reservation test, expiry race test, idempotency replay test,
  transaction rollback test.
- **Completion conditions:** concurrency suite green on a test replica set, with results retained.

### M6 — Booking and payment workflow operational
- **Objective:** test-mode payment drives confirmation, and only verified notifications count.
- **Included features:** payment initiation, webhook verification, ledger/dedupe, failure,
  out-of-order and late-success handling, manual-review flag.
- **Dependencies:** M5; D-11, D-03.
- **Deliverables:** payment and webhook endpoints, notification ledger, review flag record.
- **Acceptance criteria:** AC-SEC-06…09 pass; FR-051/FR-054 satisfied; no refund/cancel path.
- **Testing requirements:** forged/unverified/mismatched notification tests, duplicate and
  out-of-order delivery tests, late-success test.
- **Completion conditions:** payment security suite green with provider test mode configured.

### M7 — Ticket generation operational
- **Objective:** confirmed booking and two email events form the ticket.
- **Included features:** reservation email, confirmation email, delivery observability, ticket
  detail view.
- **Dependencies:** M6; D-07, D-15.
- **Deliverables:** email adapter, two email events, ticket representation.
- **Acceptance criteria:** one email per kind, correct recipient, failure does not change state,
  no QR/physical ticket.
- **Testing requirements:** duplicate-notification email test, forced delivery-failure test,
  log/PII inspection.
- **Completion conditions:** email event uniqueness verified and observability evidence captured.

### M8 — Frontend and backend integration completed
- **Objective:** all approved screens work against the real contract.
- **Included features:** shell, auth, search, booking, payment, dashboard, staff screens.
- **Dependencies:** M3–M7; D-09, D-17.
- **Deliverables:** shadcn-based client, contract-driven API client, accessibility audit.
- **Acceptance criteria:** WCAG 2.2 AA audit; no duplicated business rules; no secrets bundled.
- **Testing requirements:** keyboard E2E, UI state tests, contract conformance in both repos.
- **Completion conditions:** seven E2E scenarios pass through the UI where applicable.

### M9 — Quality assurance completed
- **Objective:** independent evidence that release blockers are closed.
- **Included features:** no new features; full test and CI gates.
- **Dependencies:** M8.
- **Deliverables:** unit/integration/security/concurrency/contract/E2E reports, CI gate config.
- **Acceptance criteria:** AC-SEC-01…18 and `08-quality-security.md` §6.4 pass.
- **Testing requirements:** full automated suite plus CI dry run.
- **Completion conditions:** reports retained; no critical dependency-audit findings; no secrets/PII.

### M10 — Production deployment completed
- **Objective:** two publicly reachable Vercel projects with a documented rollback path.
- **Included features:** environment config, serverless wrapper, CORS, monitoring, smoke test.
- **Dependencies:** M9, D-17, **explicit deployment approval**.
- **Deliverables:** deployed client and server, runbook, rollback plan, monitoring evidence.
- **Acceptance criteria:** public HTTPS URL reachable for both projects; smoke test passes;
  cross-project JWT/CORS calls succeed; no secrets in client bundle.
- **Testing requirements:** deployment smoke test, HTTPS check, CORS test, public E2E happy path.
- **Completion conditions:** approval recorded, rollback rehearsed, no destructive operation performed.

---

## 4. Critical path and independent work

**Critical path (all items must finish in order):**

`TASK-001` → `TASK-004` → `TASK-007/008/009/011` → `TASK-012/013/014/015` →
`TASK-018/019` → `TASK-021/022` → `TASK-023` → `TASK-026` → `TASK-028` →
`TASK-031/032` → `TASK-035` → `TASK-038/040/041` → `TASK-046/048` → `TASK-050/051/053`.

**Can be developed independently once prerequisites exist:**

- `TASK-003` (client scaffold) and `TASK-037` (shell/design tokens) — need only design docs
  and D-09; no backend dependency.
- `TASK-005` (contract harness) and `TASK-006` (CI skeleton) — can be built in parallel with
  early backend work.
- `TASK-016`, `TASK-017` (staff/admin) — separable from passenger booking flow after auth.
- `TASK-027`, `TASK-034` (test harnesses) — test design can start before the features land.
- `TASK-054` (backup/retention decision) — decision only, independent of code.

**Priority rule:** technical dependencies first, then data consistency/security, then business
value, then complexity. No task is scheduled ahead of a dependency to meet a date.

---

## 5. Engineering quality gates

A phase or milestone is complete only with **evidence**, never merely because code exists.

| Gate | Required by | Evidence |
| --- | --- | --- |
| TypeScript strict check | Phases 2–13 | `tsc --noEmit` green in both repos; no `any` at boundaries. |
| Lint and format | Phases 2–13 | ESLint and Prettier check green in both repos. |
| Unit tests | Phases 3–12 | Unit suite report for validators, state machine, fare, hashing. |
| Integration tests | Phases 3–12 | Test MongoDB replica-set report; transactions and indexes exercised. |
| API contract validation | Phases 2–12 | OpenAPI parses; 0 missing refs; both repos' contract tests green. |
| Database constraints | Phases 3, 5, 7 | Unique/partial index and CAS behaviour verified. |
| Authorization testing | Phases 4, 11, 12 | AC-SEC-01…05, AC-SEC-17 report. |
| Concurrent seat reservation | Phase 7, 9 | N-parallel reservation report; exactly one success. |
| Webhook/idempotency | Phase 9 | Forged, duplicate and out-of-order notification reports. |
| End-to-end workflow | Phases 8, 11, 12 | Seven `08-quality-security.md` §6.3 scenarios green. |
| Accessibility | Phase 11 | shadcn audit + WCAG 2.2 AA keyboard/screen-reader results. |
| Production configuration review | Phase 13 | Env/secret review, CORS allowlist, no client secrets, rollback rehearsal. |
| Security and secret scan | All milestones | No secrets in source; no PII in logs or cross-user responses. |

---

## 6. Risks and blockers

### 6.1 Risk register

| Risk | Impact | Mitigation / gate |
| --- | --- | --- |
| Double booking / concurrent seat allocation | Two confirmed bookings for one seat destroys credibility. | Atomic `AVAILABLE → HELD` update with `version`; partial unique index backstop; N-parallel test (M5). |
| Reservation expiry | A held seat never returns, or a paid seat is released. | CAS with expected status/version; check stored success before release; only owning booking releases (M5). |
| Delayed payment confirmation | Success arrives after expiry; no refund exists. | FR-051: no auto-confirm, flag for manual review, no refund; sweep confirms if success already recorded. |
| Duplicate payment webhooks | Double state change or two emails. | Notification-id ledger, verify before insert, success prevails; duplicate returns 200 (M6). |
| Unauthorized booking access | PII/ownership leakage. | Owner-scoped queries; foreign/nonexistent returns 404; staff role checks server-side (M3). |
| Database transaction limitations | Partial seat/booking state after failure. | Atlas replica set required; external provider calls never inside transactions; failure-injection tests. |
| External payment dependency | No confirmation possible; flow stalls. | Provider-neutral adapter; all provider specifics behind D-11; test-mode only; explicit blocking gate. |
| Email delivery failures | Passenger missing email. | Email events with `FAILED`/`attempts`; observability only; state unchanged; retry policy TBD (D-20). |
| Deployment / environment risk | Broken public showcase or leaked secrets. | Two-project config review, CORS allowlist, secret scan, smoke test, rollback; approval required. |
| BetterAuth/JWT misconfiguration | Auth contract or role guarantees broken. | D-23 config decision, token tests, no client-supplied role, issuer/audience verification. |
| Seat count reduction below in-use | Invalid inventory. | Atomic capacity procedure; floor rule is unapproved **[P]** (D-13). |
| Seeded staff credentials exposed | Privilege misuse. | Non-trivial generated credentials supplied via env; never in source or client bundle. |
| Demo data fragility | Live demo breaks after reset. | No retention policy approved (D-22); keep reproducible seed data for the showcase. |

### 6.2 Blocking decisions and TBD items

Existing gates: D-10 `HOLD_MINUTES`, D-11 SSLCommerz mechanics, D-12 seat selection method,
D-13 journey validation/currency/time zone/capacity procedure, D-14 search authentication and
refresh strategy, D-15 email content and search-result fields, D-16 user-management scope/data
lifecycle/rate limits. D-01…D-09 and D-17 are resolved.

New gates recorded during design validation (not new business rules):

| Gate | Decision | Blocks |
| --- | --- | --- |
| D-18 | Passenger identity source: AS-02 account holder vs client-supplied name/email. | Ownership/PII design, booking request contract. |
| D-19 | Operational model for the FR-051 manual-review flag and any staff review view. | Completion of Phase 9/10. |
| D-20 | Email retry policy (MVP is observability-only). | Phase 10 delivery reliability. |
| D-21 | Pagination strategy for list endpoints (currently absent under AS-06). | API contract finalisation. |
| D-22 | Backup and data-retention policy (explicitly out of SRS §6.3). | Phase 13 runbook. |
| D-23 | BetterAuth version/config, JWT lifetime and user/session schema mapping. | Phase 4 and `users` collection. |

No railway policy or provider capability is inferred while these are open.

---

## 7. Timeline and effort estimates

**Assumptions (provisional):**
- One senior full-stack developer, ~6 productive hours/day; reviewer/PM availability ~0.2 FTE.
- Two independent repositories; no shared monorepo tooling.
- MongoDB Atlas replica set, test-mode provider account and test email service available.
- Effort is **development effort**, not a calendar promise. Calendar time is dominated by
  decision-gate latency and explicit deployment approval, neither of which is estimable.
- No throughput/latency SLA was approved (AS-06); no performance-testing phase is budgeted.

| Phase | Effort (person-days) | Milestone cumulative (PD) |
| --- | --- | --- |
| 1 Planning & Validation | 5–8 | M1: 5–8 |
| 2 Repository & Infrastructure | 4–6 | M2: 15–23 (incl. Phase 3) |
| 3 Backend Foundation | 6–9 | M2: 15–23 |
| 4 Auth & Authorization | 8–12 | M3: 23–35 |
| 5 Railway Management | 6–9 | M4: 33–50 (incl. Phase 6) |
| 6 Search & Availability | 4–6 | M4: 33–50 |
| 7 Seat Inventory & Reservation | 10–14 | M5: 43–64 (incl. Phase 8) |
| 8 Booking Management | 4–6 | M5: 43–64 |
| 9 Payment Integration | 10–16 | M6: 53–80 |
| 10 Ticket & Notifications | 5–7 | M7: 58–87 |
| 11 Frontend & Integration | 15–22 | M8: 73–109 |
| 12 Testing & QA | 12–18 | M9: 85–127 |
| 13 Production Readiness | 6–10 | M10: 91–137 |

**Total: ~91–137 person-days** ≈ **19–27 working weeks** for one developer. Parallel work
(frontend scaffold, test harnesses, CI) can compress the calendar, but the critical path above
cannot be shortened by adding work out of order. All figures are provisional until D-10…D-16
and D-18…D-23 are resolved.

---

## 8. Progress tracking

Statuses (used identically in `TASKS.md`):

| Status | Meaning |
| --- | --- |
| `NOT_STARTED` | Prerequisites may be incomplete; no work started. |
| `IN_PROGRESS` | Active work with an owner and a reviewable increment. |
| `BLOCKED` | An external decision or approval is required; record the blocking gate ID. |
| `IN_REVIEW` | Deliverable complete, awaiting review/test evidence acceptance. |
| `COMPLETED` | Acceptance criteria and tests pass, evidence recorded, docs synchronised. |

Tracking rules:
1. A task becomes `COMPLETED` only with green test evidence and updated documentation — never
   on code presence alone.
2. A milestone is `COMPLETED` only when every included task is `COMPLETED` and its §3
   completion conditions are evidenced.
3. Record status changes in `TASKS.md` with the gate ID for `BLOCKED`; do not change approved
   requirements to make a task unblocked — escalate for approval instead.
4. Re-opening a completed task requires a documented reason and re-review.
5. No status entry may authorise deployment, cancellation, refund or any scope change.

---

## 9. Legacy task mapping

The former `T-001`…`T-020` IDs are preserved as legacy aliases in `TASKS.md`; `TASK-###` is now
canonical. The mapping is:

`T-001` → TASK-003/004/006/007/008/009/010/011/027 · `T-020` → TASK-005/046 ·
`T-002` → TASK-012–016 · `T-003` → TASK-011 · `T-004` → TASK-018/019/020 ·
`T-005` → TASK-021/022 · `T-006` → TASK-023/024/025 · `T-007` → TASK-026 ·
`T-008` → TASK-031 · `T-009` → TASK-032/033/034 · `T-010` → TASK-035 ·
`T-011` → TASK-028/029/030 · `T-012` → TASK-017 · `T-013` → TASK-037/038 ·
`T-014` → TASK-039/040/042 · `T-015` → TASK-041 · `T-016` → TASK-043 ·
`T-017` → TASK-047/052 · `T-018` → TASK-044–049 · `T-019` → TASK-050/051/053.

---

*End of roadmap. No application code has been written, no deployment performed and no
approved requirement changed.*
