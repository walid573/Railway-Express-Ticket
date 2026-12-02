# Railway Ticket Booking System — Task Catalogue

| Field | Value |
| --- | --- |
| Document | `TASKS.md` |
| Status | Approved baseline — revised planning edition |
| Date | 2026-12-02 |
| Companion | `docs/10-roadmap.md` (phases, milestones, gates, estimates) |
| Scope | Dependency-aware task definitions — **no application code** |

> `TASK-###` is the canonical ID. Former `T-###` IDs are retained as **legacy aliases** in
> §8 so existing references remain traceable. A task may start only when every dependency is
> complete. `COMPLETED` requires passing tests, recorded evidence and synchronised documents —
> never code presence alone.

---

## 1. Status vocabulary

| Status | Meaning |
| --- | --- |
| `NOT_STARTED` | No work started; prerequisites may be incomplete. |
| `IN_PROGRESS` | Active work with an owner and a reviewable increment. |
| `BLOCKED` | An external decision/approval is required; the gate ID must be recorded. |
| `IN_REVIEW` | Deliverable complete, awaiting review and test evidence acceptance. |
| `COMPLETED` | Acceptance criteria and tests pass, evidence recorded, docs synchronised. |

---

## 2. Decision gates

D-01…D-09 and D-17 are resolved. D-10…D-16 are open in SRS §9. D-18…D-23 were recorded
during design validation and are **not new business rules**.

| Gate | Decision | Status | Blocks |
| --- | --- | --- | --- |
| D-01 | Documentation baseline approval | Done | — |
| D-02 | Late success: no auto-confirm, flag, no refund (FR-051) | Done | — |
| D-03 | Payment retry: not supported in MVP | Done | — |
| D-04 | Journey deletion: no operation (FR-014) | Done | — |
| D-05 | Admin self-role-change / last-admin forbidden (FR-008) | Done | — |
| D-06 | Password policy 8–128 chars, no complexity rule | Done | — |
| D-07 | Email observability: logs/metrics only | Done | — |
| D-08 | Duplicate/out-of-order notifications: dedupe, success prevails, late flagged | Done | — |
| D-09 | Accessibility target WCAG 2.2 AA | Done | — |
| D-10 | Reservation hold duration (`HOLD_MINUTES`) | Open | Reservation, expiry |
| D-11 | SSLCommerz mechanics and verification | Open | All payment work |
| D-12 | Passenger-chosen vs system-assigned seat | Open | Seat UI/API |
| D-13 | Journey validation, currency, time zone, capacity procedure | Open | Journey rules |
| D-14 | Search authentication / refresh strategy | Open | Auth/navigation |
| D-15 | Email content and search-result fields | Open | Content finalisation |
| D-16 | User-management scope, data lifecycle, rate limits | Open | Admin/hardening |
| D-17 | Stack amendment: BetterAuth+JWT, shadcn, two repos, two Vercel projects | Done | — |
| D-18 | Passenger identity source: AS-02 account holder vs client-supplied fields | Open | Booking contract, PII |
| D-19 | Operational model for FR-051 manual-review flag | Open | Payment/ticket completion |
| D-20 | Email retry policy (MVP observability only) | Open | Email reliability |
| D-21 | Pagination strategy (currently absent under AS-06) | Open | List endpoint contracts |
| D-22 | Backup and data-retention policy (excluded from SRS §6.3) | Open | Phase 13 runbook |
| D-23 | BetterAuth version/config, JWT lifetime, user/session mapping | Open | Auth implementation |

---

## 3. Task summary

| ID | Title | Phase | Milestone | Priority | Depends on | Status | Legacy |
| --- | --- | --- | --- | --- | --- | --- | --- |
| TASK-001 | Close blocking decision gates | 1 | M1 | Critical | D-01 | BLOCKED | D-gates |
| TASK-002 | Validate and synchronise design documents | 1 | M1 | Critical | D-01 | COMPLETED | — |
| TASK-003 | Client project scaffold | 2 | M2 | High | TASK-002 | NOT_STARTED | T-001 |
| TASK-004 | Server project scaffold | 2 | M2 | High | TASK-002 | NOT_STARTED | T-001 |
| TASK-005 | API contract governance harness | 2 | M2 | High | TASK-003, TASK-004 | NOT_STARTED | T-020 |
| TASK-006 | CI skeleton and secret scanning | 2 | M2 | High | TASK-003, TASK-004 | NOT_STARTED | T-001 |
| TASK-007 | Server bootstrap and config validation | 3 | M2 | Critical | TASK-004 | NOT_STARTED | T-001 |
| TASK-008 | MongoDB connectivity and health endpoint | 3 | M2 | Critical | TASK-007 | NOT_STARTED | T-001 |
| TASK-009 | Validation boundary and error envelope | 3 | M2 | Critical | TASK-007, TASK-005 | NOT_STARTED | T-001 |
| TASK-010 | Structured logging and redaction | 3 | M2 | High | TASK-007 | NOT_STARTED | T-001 |
| TASK-011 | Collection validators and indexes | 3 | M2 | Critical | TASK-008 | NOT_STARTED | T-003 |
| TASK-012 | BetterAuth/JWT configuration selection | 4 | M3 | Critical | TASK-009, D-14, D-23 | BLOCKED | T-002 |
| TASK-013 | Registration and password policy | 4 | M3 | Critical | TASK-011, TASK-012, D-06 | NOT_STARTED | T-002 |
| TASK-014 | Login and JWT verification middleware | 4 | M3 | Critical | TASK-013 | NOT_STARTED | T-002 |
| TASK-015 | Role and ownership middleware | 4 | M3 | Critical | TASK-014 | NOT_STARTED | T-002 |
| TASK-016 | Seeded staff accounts | 4 | M3 | High | TASK-013 | NOT_STARTED | T-002 |
| TASK-017 | Admin user list and role-change guards | 4 | M3 | High | TASK-015, D-16, D-05 | BLOCKED | T-012 |
| TASK-018 | Journey create/update/deactivate API | 5 | M4 | Critical | TASK-011, TASK-015, D-13 | BLOCKED | T-004 |
| TASK-019 | Seat provisioning and capacity transaction | 5 | M4 | Critical | TASK-018, D-13 | BLOCKED | T-004 |
| TASK-020 | Journey validation rules | 5 | M4 | High | D-13 | BLOCKED | T-004 |
| TASK-021 | Search endpoint with derived availability | 6 | M4 | High | TASK-019, D-14, D-15 | BLOCKED | T-005 |
| TASK-022 | Seat availability endpoint | 6 | M4 | High | TASK-019, D-12 | BLOCKED | T-005 |
| TASK-023 | Atomic reservation transaction | 7 | M5 | Critical | TASK-015, TASK-021, TASK-022, D-10, D-12 | BLOCKED | T-006 |
| TASK-024 | Fare snapshot and immutability | 7 | M5 | Critical | TASK-023 | NOT_STARTED | T-006 |
| TASK-025 | Idempotency-key command dedupe | 7 | M5 | High | TASK-009, TASK-023 | NOT_STARTED | T-006 |
| TASK-026 | Expiry sweep and scheduled trigger | 7 | M5 | Critical | TASK-023, TASK-011, D-10, D-08 | BLOCKED | T-007 |
| TASK-027 | Concurrency and double-booking test harness | 7 | M5 | Critical | TASK-023, TASK-026 | NOT_STARTED | T-001 |
| TASK-028 | Booking record and owner visibility | 8 | M5 | Critical | TASK-023, TASK-015 | NOT_STARTED | T-011 |
| TASK-029 | Booking detail and reference representation | 8 | M5 | Medium | TASK-028, D-15 | BLOCKED | T-011 |
| TASK-030 | Staff all-bookings view | 8 | M5 | High | TASK-028, TASK-015 | NOT_STARTED | T-011 |
| TASK-031 | Payment initiation adapter | 9 | M6 | Critical | TASK-023, D-11, D-03 | BLOCKED | T-008 |
| TASK-032 | Webhook verification and ledger dedupe | 9 | M6 | Critical | TASK-031, TASK-026, D-11, D-08 | BLOCKED | T-009 |
| TASK-033 | Failure, late-success and terminal handling | 9 | M6 | Critical | TASK-032, D-02, D-19 | BLOCKED | T-009 |
| TASK-034 | Webhook idempotency test suite | 9 | M6 | Critical | TASK-032 | NOT_STARTED | T-009 |
| TASK-035 | Email adapter and two email events | 10 | M7 | High | TASK-023, TASK-032, D-07, D-15, D-20 | BLOCKED | T-010 |
| TASK-036 | Ticket confirmation representation | 10 | M7 | Medium | TASK-029, TASK-033 | NOT_STARTED | — |
| TASK-037 | Client shell, tokens and shadcn audit | 11 | M8 | High | TASK-003, D-09, D-17 | NOT_STARTED | T-013 |
| TASK-038 | Auth screens | 11 | M8 | High | TASK-037, TASK-013, TASK-014 | NOT_STARTED | T-013 |
| TASK-039 | Public search and results screens | 11 | M8 | High | TASK-037, TASK-021, D-14, D-15 | BLOCKED | T-014 |
| TASK-040 | Seat selection and reservation screens | 11 | M8 | Critical | TASK-039, TASK-023, D-12 | BLOCKED | T-014 |
| TASK-041 | Payment checkout and return screens | 11 | M8 | Critical | TASK-040, TASK-031, D-11 | BLOCKED | T-015 |
| TASK-042 | Passenger dashboard and ticket screens | 11 | M8 | High | TASK-028, TASK-036, TASK-037 | NOT_STARTED | T-014 |
| TASK-043 | Staff and admin screens | 11 | M8 | Medium | TASK-018, TASK-030, TASK-017, TASK-037 | NOT_STARTED | T-016 |
| TASK-044 | Unit test suite | 12 | M9 | High | TASK-007–TASK-036 | NOT_STARTED | T-018 |
| TASK-045 | Integration suite on test replica set | 12 | M9 | High | TASK-011, TASK-023, TASK-032 | NOT_STARTED | T-018 |
| TASK-046 | API contract conformance in both repos | 12 | M9 | Critical | TASK-005, TASK-018–TASK-035 | NOT_STARTED | T-018/T-020 |
| TASK-047 | Security regression suite | 12 | M9 | Critical | TASK-015, TASK-023, TASK-032 | NOT_STARTED | T-017 |
| TASK-048 | End-to-end scenario suite | 12 | M9 | Critical | TASK-038–TASK-043 | NOT_STARTED | T-018 |
| TASK-049 | CI quality gates consolidation | 12 | M9 | High | TASK-006, TASK-044–TASK-048 | NOT_STARTED | T-018 |
| TASK-050 | Production environment and secret review | 13 | M10 | Critical | TASK-049 + approval | BLOCKED | T-019 |
| TASK-051 | Serverless wrapper and two Vercel projects | 13 | M10 | Critical | TASK-050, D-17 | BLOCKED | T-019 |
| TASK-052 | Monitoring and operational alerts | 13 | M10 | High | TASK-010, TASK-050 | NOT_STARTED | T-017 |
| TASK-053 | Deployment smoke, rollback and approval | 13 | M10 | Critical | TASK-051, TASK-048, explicit approval | BLOCKED | T-019 |
| TASK-054 | Backup and retention policy decision | 13 | M10 | Medium | D-22 | BLOCKED | D-16 |

---

## 4. Detailed task definitions

### Phase 1 — Planning & Validation

#### TASK-001 — Close blocking decision gates
- **Description:** prepare decision proposals for every open gate, obtain stakeholder approval,
  and record outcomes in SRS §8.3 or an ADR. No railway policy or provider capability is invented.
- **Milestone / Phase:** M1 / Phase 1 · **Priority:** Critical
- **Depends on:** D-01; stakeholder availability.
- **Deliverables:** approved values for D-10…D-16 and D-18…D-23, or documented temporary
  assumptions with owner and expiry.
- **Acceptance criteria:** every gate has an explicit status; no task remains BLOCKED without a
  named gate; no approved requirement changed.
- **Tests / evidence:** decision log; document cross-check.
- **Documentation:** `docs/02-requirements.md` §9, `docs/10-roadmap.md` §6.2.
- **Status:** BLOCKED.

#### TASK-002 — Validate and synchronise design documents
- **Description:** cross-check SRS, business rules, architecture, DB design, API contract, UI and
  security docs; correct contradictions and keep OpenAPI synchronized.
- **Milestone / Phase:** M1 / Phase 1 · **Priority:** Critical
- **Depends on:** D-01.
- **Deliverables:** consistent `02`–`09` documents, parsing OpenAPI with 0 missing `$ref`s.
- **Acceptance criteria:** resolved decisions (FR-051, FR-008, BR-PAY-09) treated consistently;
  no cancellation/refund state or endpoint in the MVP contract.
- **Tests / evidence:** YAML parse; `$ref` count and missing-ref count; contradiction scan.
- **Documentation:** all of `docs/02`–`docs/09`, ADR-0003/0006.
- **Status:** COMPLETED (evidence retained in the design-validation pass).

### Phase 2 — Repository & Infrastructure Setup

#### TASK-003 — Client project scaffold
- **Description:** create the independent Next.js client with strict TypeScript, lint/format
  config, reserved shadcn structure, env template, scripts, ignore rules and README. No pages.
- **Milestone / Phase:** M2 / Phase 2 · **Priority:** High · **Legacy:** T-001
- **Depends on:** TASK-002.
- **Deliverables:** self-contained `client/` project; lockfile; `.env.example` only.
- **Acceptance criteria:** `npm ci`, `typecheck`, `lint`, `format:check` pass; no secret tracked.
- **Tests / evidence:** CI command output; secret scan.
- **Documentation:** ADR-0002, ADR-0009, `docs/09-ui-spec.md`.
- **Status:** NOT_STARTED (a prior scaffold was intentionally removed at stakeholder request).

#### TASK-004 — Server project scaffold
- **Description:** create the independent Express server with strict TypeScript, lint/format
  config, reserved module directories, env template, scripts, ignore rules and README. No routes.
- **Milestone / Phase:** M2 / Phase 2 · **Priority:** High · **Legacy:** T-001
- **Depends on:** TASK-002.
- **Deliverables:** self-contained `server/` project; lockfile; `.env.example` only.
- **Acceptance criteria:** same checks as TASK-003; no application code; no root workspace.
- **Tests / evidence:** CI command output; secret scan.
- **Documentation:** ADR-0001, ADR-0003, ADR-0009.
- **Status:** NOT_STARTED.

#### TASK-005 — API contract governance harness
- **Description:** add OpenAPI validation and drift detection to both repositories, bound to
  `docs/07-api-spec.yaml`; contract changes require review in both repos.
- **Milestone / Phase:** M2 / Phase 2 · **Priority:** High · **Legacy:** T-020
- **Depends on:** TASK-003, TASK-004.
- **Deliverables:** contract test scripts in client and server; drift-check documentation.
- **Acceptance criteria:** spec parses; 0 missing refs; drift detected by a deliberate mutation.
- **Tests / evidence:** contract harness output from both repos.
- **Documentation:** `docs/07-api-spec.yaml`, ADR-0002, ADR-0009, `docs/10-roadmap.md` §1.
- **Status:** NOT_STARTED.

#### TASK-006 — CI skeleton and secret scanning
- **Description:** wire typecheck, lint, format, contract validation and secret scan into CI for
  both independent projects; no deployment job.
- **Milestone / Phase:** M2 / Phase 2 · **Priority:** High · **Legacy:** T-001
- **Depends on:** TASK-003, TASK-004.
- **Deliverables:** CI configuration per repo; branch protection guidance.
- **Acceptance criteria:** a failing check blocks merge; no secret is required to run CI.
- **Tests / evidence:** CI dry run including an intentional failing check.
- **Documentation:** `docs/08-quality-security.md` §6.4.
- **Status:** NOT_STARTED.

### Phase 3 — Backend Foundation

#### TASK-007 — Server bootstrap and config validation
- **Description:** implement application entry point and typed env loading that fails fast on
  missing or invalid required configuration; reuse connections across invocations.
- **Milestone / Phase:** M2 / Phase 3 · **Priority:** Critical · **Legacy:** T-001
- **Depends on:** TASK-004.
- **Deliverables:** entry point, config module, typed env declarations.
- **Acceptance criteria:** startup refuses invalid config; no secret in responses; no hardcoded values.
- **Tests / evidence:** config unit tests (missing/invalid values).
- **Documentation:** `docs/06-database-design.md` §5.3, `docs/05-architecture.md` §3.3.
- **Status:** NOT_STARTED.

#### TASK-008 — MongoDB connectivity and health endpoint
- **Description:** connect to the Atlas replica set with reuse and graceful shutdown; add an
  unauthenticated health/smoke endpoint.
- **Milestone / Phase:** M2 / Phase 3 · **Priority:** Critical · **Legacy:** T-001
- **Depends on:** TASK-007.
- **Deliverables:** connection module, health route, shutdown handling.
- **Acceptance criteria:** health returns 200; connection failure is observable; no PII exposed.
- **Tests / evidence:** health test against a test replica set.
- **Documentation:** ADR-0003, `docs/05-architecture.md` §4.3.
- **Status:** NOT_STARTED.

#### TASK-009 — Validation boundary and error envelope
- **Description:** validate every request, query, header and provider payload at the edge; emit
  the documented `Error` envelope only.
- **Milestone / Phase:** M2 / Phase 3 · **Priority:** Critical · **Legacy:** T-001
- **Depends on:** TASK-007, TASK-005.
- **Deliverables:** validators, error mapper, typed error codes.
- **Acceptance criteria:** invalid input returns the documented code; no unvalidated data reaches
  services; error messages reveal no PII or secrets.
- **Tests / evidence:** validator unit tests; API error-envelope tests.
- **Documentation:** NFR-003, NFR-011, `docs/07-api-spec.yaml` `Error`.
- **Status:** NOT_STARTED.

#### TASK-010 — Structured logging and redaction
- **Description:** structured logs and metrics with redaction of names, emails, tokens and
  provider credentials.
- **Milestone / Phase:** M2 / Phase 3 · **Priority:** High · **Legacy:** T-001
- **Depends on:** TASK-007.
- **Deliverables:** logger module, redaction rules, observability events for expiry/payment/email failures.
- **Acceptance criteria:** AC-SEC-15 passes; log inspection finds no PII or credentials.
- **Tests / evidence:** log-scan regression test.
- **Documentation:** NFR-013, NFR-016, `docs/08-quality-security.md` §5.
- **Status:** NOT_STARTED.

#### TASK-011 — Collection validators and indexes
- **Description:** implement MongoDB schema validation, unique/partial indexes and enums from
  the approved database design.
- **Milestone / Phase:** M2 / Phase 3 · **Priority:** Critical · **Legacy:** T-003
- **Depends on:** TASK-008.
- **Deliverables:** index definitions, validators, verification script.
- **Acceptance criteria:** all indexes in `06-database-design.md` §5 exist; the partial active-booking
  index rejects a second active booking for the same seat.
- **Tests / evidence:** index/constraint integration test.
- **Documentation:** `docs/06-database-design.md` §5, ADR-0003.
- **Status:** NOT_STARTED.

### Phase 4 — Authentication & Authorization

#### TASK-012 — BetterAuth/JWT configuration selection
- **Description:** select and pin the BetterAuth version/config, JWT lifetime, issuer/audience
  and user/session schema mapping while preserving `Authorization: Bearer <JWT>`.
- **Milestone / Phase:** M3 / Phase 4 · **Priority:** Critical · **Legacy:** T-002
- **Depends on:** TASK-009, D-14, D-23.
- **Deliverables:** config module and ADR/decision record.
- **Acceptance criteria:** no cookie-session contract; role never client-supplied; config version pinned.
- **Tests / evidence:** token issuance/verification unit tests; config review.
- **Documentation:** ADR-0004, ADR-0009, `docs/06-database-design.md` §3.1.
- **Status:** BLOCKED (D-14, D-23).

#### TASK-013 — Registration and password policy
- **Description:** implement `POST /auth/register` with 8–128 character policy, lowercase
  unique email, system-assigned `passenger` role and generic duplicate handling.
- **Milestone / Phase:** M3 / Phase 4 · **Priority:** Critical · **Legacy:** T-002
- **Depends on:** TASK-011, TASK-012, D-06.
- **Deliverables:** registration endpoint and tests.
- **Acceptance criteria:** FR-001/FR-002 pass; client-supplied role ignored; duplicate email 409.
- **Tests / evidence:** registration, duplicate, malformed-email, client-role tests.
- **Documentation:** FR-001–FR-003, `docs/07-api-spec.yaml` `RegisterRequest`.
- **Status:** NOT_STARTED.

#### TASK-014 — Login and JWT verification middleware
- **Description:** implement `POST /auth/login` and middleware verifying signature, expiry,
  issuer and audience on every protected request.
- **Milestone / Phase:** M3 / Phase 4 · **Priority:** Critical · **Legacy:** T-002
- **Depends on:** TASK-013.
- **Deliverables:** login endpoint, auth middleware, 401 mapping.
- **Acceptance criteria:** AC-SEC-01 and FR-003/FR-047 pass; generic failure on bad credentials.
- **Tests / evidence:** valid/expired/tampered token tests.
- **Documentation:** ADR-0004, `docs/07-api-spec.yaml` `bearerAuth`.
- **Status:** NOT_STARTED.

#### TASK-015 — Role and ownership middleware
- **Description:** derive role and ownership from verified server state; apply 404 for foreign
  or nonexistent resources and 403 for insufficient role.
- **Milestone / Phase:** M3 / Phase 4 · **Priority:** Critical · **Legacy:** T-002
- **Depends on:** TASK-014.
- **Deliverables:** role guard, ownership scoping helper.
- **Acceptance criteria:** AC-SEC-02…04 pass; no client-supplied identity used.
- **Tests / evidence:** IDOR and role escalation tests.
- **Documentation:** BR-PERM-01…04, `docs/08-quality-security.md` §5.2.
- **Status:** NOT_STARTED.

#### TASK-016 — Seeded staff accounts
- **Description:** seed operator and admin accounts non-trivially through environment
  configuration; no staff self-registration.
- **Milestone / Phase:** M3 / Phase 4 · **Priority:** High · **Legacy:** T-002
- **Depends on:** TASK-013.
- **Deliverables:** seed script and documentation.
- **Acceptance criteria:** both roles exist after setup; credentials never in source or client;
  no public registration can create staff.
- **Tests / evidence:** seed verification and registration-role test.
- **Documentation:** FR-004, BR-PERM-03, overview §5 R8.
- **Status:** NOT_STARTED.

#### TASK-017 — Admin user list and role-change guards
- **Description:** implement `GET /admin/users` and `PATCH /admin/users/{userId}/role` with
  forbidden self-role-change and last-admin removal.
- **Milestone / Phase:** M3 / Phase 4 · **Priority:** High · **Legacy:** T-012
- **Depends on:** TASK-015, D-16, D-05.
- **Deliverables:** admin endpoints and audit events.
- **Acceptance criteria:** AC-SEC-17 and FR-008 pass; operator receives 403; staff actor recorded.
- **Tests / evidence:** role-change guard tests including last-admin case.
- **Documentation:** FR-008, BR-ADM-06, `docs/07-api-spec.yaml` `/admin/users`.
- **Status:** BLOCKED (D-16).

### Phase 5 — Railway Management (journeys)

#### TASK-018 — Journey create/update/deactivate API
- **Description:** implement create, patch and deactivate journeys with no delete operation;
  `createdBy` derived from the authenticated staff user.
- **Milestone / Phase:** M4 / Phase 5 · **Priority:** Critical · **Legacy:** T-004
- **Depends on:** TASK-011, TASK-015, D-13.
- **Deliverables:** `/admin/journeys` and `/admin/journeys/{journeyId}` endpoints.
- **Acceptance criteria:** 100-seat cap; inactive journeys hidden from search; no delete route;
  fare changes do not alter booking snapshots.
- **Tests / evidence:** journey API tests including refused delete.
- **Documentation:** FR-010–FR-014, BR-JM-01…11, `docs/06-database-design.md` §3.2.
- **Status:** BLOCKED (D-13).

#### TASK-019 — Seat provisioning and capacity transaction
- **Description:** create seat documents for a new journey and handle capacity changes
  atomically, refusing reductions below seats in use.
- **Milestone / Phase:** M4 / Phase 5 · **Priority:** Critical · **Legacy:** T-004
- **Depends on:** TASK-018, D-13.
- **Deliverables:** seat provisioning logic, capacity-change transaction.
- **Acceptance criteria:** seat count equals `seatCapacity`; no overbooking; reduction floor
  behaviour recorded as **[P]** until D-13 approves it.
- **Tests / evidence:** capacity increase/decrease integration tests.
- **Documentation:** `docs/06-database-design.md` §7.5, BR-JM-09, D-13.
- **Status:** BLOCKED (D-13).

#### TASK-020 — Journey validation rules
- **Description:** implement origin/destination, departure-before-arrival, past-journey,
  currency and time-zone rules once D-13 is resolved; do not invent values.
- **Milestone / Phase:** M4 / Phase 5 · **Priority:** High · **Legacy:** T-004
- **Depends on:** D-13.
- **Deliverables:** validation module, documented accepted currency/time-zone values.
- **Acceptance criteria:** no hard-coded unapproved policy; invalid journeys refused with
  VALIDATION_ERROR.
- **Tests / evidence:** journey validation unit tests.
- **Documentation:** SRS §9 items 11–12, BR-JM-02/04/05/11, `docs/06-database-design.md` §9.
- **Status:** BLOCKED (D-13).

### Phase 6 — Search & Availability

#### TASK-021 — Search endpoint with derived availability
- **Description:** implement `GET /journeys` by origin, destination and travel date,
  excluding inactive journeys and deriving `seatsAvailable` from seat state.
- **Milestone / Phase:** M4 / Phase 6 · **Priority:** High · **Legacy:** T-005
- **Depends on:** TASK-019, D-14, D-15.
- **Deliverables:** search endpoint, search-result fields.
- **Acceptance criteria:** FR-015…FR-018 pass; well-formed empty result; no stored availability counter.
- **Tests / evidence:** search API tests including inactive journey and invalid date.
- **Documentation:** `docs/07-api-spec.yaml` `/journeys`, SRS §9 items 4/10.
- **Status:** BLOCKED (D-14, D-15).

#### TASK-022 — Seat availability endpoint
- **Description:** implement `GET /journeys/{journeyId}/seats` exposing capacity, remaining
  count and available seat numbers, with expired-but-unswept holds treated as unavailable.
- **Milestone / Phase:** M4 / Phase 6 · **Priority:** High · **Legacy:** T-005
- **Depends on:** TASK-019, D-12.
- **Deliverables:** availability endpoint.
- **Acceptance criteria:** count matches seat documents after hold, confirmation and expiry;
  no overstatement.
- **Tests / evidence:** availability tests after each state change.
- **Documentation:** `docs/07-api-spec.yaml` `SeatAvailability`, BR-SA-04.
- **Status:** BLOCKED (D-12).

### Phase 7 — Seat Inventory & Reservation

#### TASK-023 — Atomic reservation transaction
- **Description:** implement `POST /bookings` with atomic `AVAILABLE → HELD` update, expected
  `version`, booking insert, email event insert and rollback on any failure.
- **Milestone / Phase:** M5 / Phase 7 · **Priority:** Critical · **Legacy:** T-006
- **Depends on:** TASK-015, TASK-021, TASK-022, D-10, D-12.
- **Deliverables:** reservation service and endpoint.
- **Acceptance criteria:** FR-019…FR-022, NFR-001/NFR-015 pass; expired-hold reclamation
  expires the stale booking in the same transaction.
- **Tests / evidence:** failure-injection and transaction rollback tests.
- **Documentation:** `docs/06-database-design.md` §7.1, BR-SA-01…13.
- **Status:** BLOCKED (D-10, D-12).

#### TASK-024 — Fare snapshot and immutability
- **Description:** copy the journey fare and currency onto the booking at reservation and
  prevent any later change.
- **Milestone / Phase:** M5 / Phase 7 · **Priority:** Critical · **Legacy:** T-006
- **Depends on:** TASK-023.
- **Deliverables:** fare snapshot logic and guards.
- **Acceptance criteria:** FR-023 and INV-04 pass; client amount ignored; confirmed booking immutable.
- **Tests / evidence:** fare-change-after-booking test.
- **Documentation:** FR-023, BR-BL-02, BR-JM-08.
- **Status:** NOT_STARTED.

#### TASK-025 — Idempotency-key command dedupe
- **Description:** implement `Idempotency-Key` replay handling for booking, payment and journey
  creation with request-hash conflict detection.
- **Milestone / Phase:** M5 / Phase 7 · **Priority:** High · **Legacy:** T-006
- **Depends on:** TASK-009, TASK-023.
- **Deliverables:** idempotency service, cached responses.
- **Acceptance criteria:** same key + same hash replays cached response; same key + different
  hash is IDEMPOTENCY_CONFLICT.
- **Tests / evidence:** replay and conflict tests.
- **Documentation:** `docs/06-database-design.md` §3.8, `docs/07-api-spec.yaml` `IdempotencyKey`.
- **Status:** NOT_STARTED.

#### TASK-026 — Expiry sweep and scheduled trigger
- **Description:** implement the authenticated internal sweep that confirms when a success is
  already recorded, otherwise expires and releases seats atomically; wire the scheduled trigger.
- **Milestone / Phase:** M5 / Phase 7 · **Priority:** Critical · **Legacy:** T-007
- **Depends on:** TASK-023, TASK-011, D-10, D-08.
- **Deliverables:** `/internal/expiry-sweep`, scheduler config, internal credential.
- **Acceptance criteria:** AC-SEC-11/12 and FR-025/FR-036 pass; idempotent re-run; paid seat never released.
- **Tests / evidence:** unpaid expiry, paid-at-expiry and repeated-sweep tests.
- **Documentation:** ADR-0006, `docs/06-database-design.md` §7.4, BR-SA-06…08.
- **Status:** BLOCKED (D-10).

#### TASK-027 — Concurrency and double-booking test harness
- **Description:** build the parallel reservation and expiry-race test harness used as the M5 gate.
- **Milestone / Phase:** M5 / Phase 7 · **Priority:** Critical · **Legacy:** T-001
- **Depends on:** TASK-023, TASK-026.
- **Deliverables:** repeatable concurrency suite on a test replica set.
- **Acceptance criteria:** N-parallel requests yield exactly one 201 and N−1 conflicts; no orphan seat.
- **Tests / evidence:** concurrency report retained as milestone evidence.
- **Documentation:** FR-022, NFR-001, `docs/08-quality-security.md` §6.2.
- **Status:** NOT_STARTED.

### Phase 8 — Booking Management

#### TASK-028 — Booking record and owner visibility
- **Description:** implement owner-scoped list/detail endpoints with 404 for foreign or
  nonexistent ids.
- **Milestone / Phase:** M5 / Phase 8 · **Priority:** Critical · **Legacy:** T-011
- **Depends on:** TASK-023, TASK-015.
- **Deliverables:** `GET /bookings`, `GET /bookings/{bookingId}`.
- **Acceptance criteria:** AC-SEC-03 and FR-043/FR-048 pass; no PII in cross-user responses.
- **Tests / evidence:** IDOR tests for foreign and random ids.
- **Documentation:** FR-006, FR-043, FR-048, `docs/07-api-spec.yaml` `/bookings`.
- **Status:** NOT_STARTED.

#### TASK-029 — Booking detail and reference representation
- **Description:** define the booking reference/detail representation for a confirmed booking,
  using only approved fields; no physical ticket or QR code.
- **Milestone / Phase:** M5 / Phase 8 · **Priority:** Medium · **Legacy:** T-011
- **Depends on:** TASK-028, D-15.
- **Deliverables:** detail schema and response fields.
- **Acceptance criteria:** FR-052 pass; journey, seat, fare and status visible to authorised viewers.
- **Tests / evidence:** detail API conformance test.
- **Documentation:** FR-048, FR-052, SRS §1.1, D-15.
- **Status:** BLOCKED (D-15).

#### TASK-030 — Staff all-bookings view
- **Description:** implement `GET /admin/bookings` as read-only for operator and admin.
- **Milestone / Phase:** M5 / Phase 8 · **Priority:** High · **Legacy:** T-011
- **Depends on:** TASK-028, TASK-015.
- **Deliverables:** staff endpoint with filters.
- **Acceptance criteria:** FR-044 pass; no state-change capability; passenger receives 403.
- **Tests / evidence:** role and read-only tests.
- **Documentation:** FR-007, FR-044, BR-ADM-02.
- **Status:** NOT_STARTED.

### Phase 9 — Payment Integration

#### TASK-031 — Payment initiation adapter
- **Description:** implement `POST /bookings/{bookingId}/payments` with server-derived amount,
  provider-neutral adapter and test-mode-only session creation.
- **Milestone / Phase:** M6 / Phase 9 · **Priority:** Critical · **Legacy:** T-008
- **Depends on:** TASK-023, D-11, D-03.
- **Deliverables:** payment record, adapter interface, initiation endpoint.
- **Acceptance criteria:** FR-028…FR-030, FR-049 pass; only `RESERVED` owner booking allowed;
  no retry after `PAYMENT_FAILED`.
- **Tests / evidence:** initiation state/ownership tests; provider call outside transaction verified.
- **Documentation:** ADR-0005, `docs/06-database-design.md` §7.2, D-11.
- **Status:** BLOCKED (D-11).

#### TASK-032 — Webhook verification and ledger dedupe
- **Description:** implement `POST /payments/notifications`: verify against the raw body, then
  insert the ledger entry with an outcome, match amount/reference and enforce dedupe.
- **Milestone / Phase:** M6 / Phase 9 · **Priority:** Critical · **Legacy:** T-009
- **Depends on:** TASK-031, TASK-026, D-11, D-08.
- **Deliverables:** webhook endpoint, outcome ledger, acknowledgement reasons.
- **Acceptance criteria:** AC-SEC-06/09 and FR-033/FR-034/FR-050 pass; unverified notifications
  are not recorded; duplicates acknowledged with 200.
- **Tests / evidence:** forged, unverified, mismatched and duplicate delivery tests.
- **Documentation:** `docs/07-api-spec.yaml` `/payments/notifications`, `docs/06-database-design.md`
  §3.6/§7.3, ADR-0005.
- **Status:** BLOCKED (D-11).

#### TASK-033 — Failure, late-success and terminal handling
- **Description:** implement verified failure → `PAYMENT_FAILED`, success-prevails ordering,
  late-success flag with `reviewRequired`, and terminal no-op outcomes.
- **Milestone / Phase:** M6 / Phase 9 · **Priority:** Critical · **Legacy:** T-009
- **Depends on:** TASK-032, D-02, D-19.
- **Deliverables:** state-transition service, system/provider audit events.
- **Acceptance criteria:** FR-035, FR-051, FR-054 and BR-PAY-06…10 pass; no refund or
  cancellation path created.
- **Tests / evidence:** failure, out-of-order and late-success tests.
- **Documentation:** BR-PAY-08…10, `docs/06-database-design.md` §7.3, SRS §8.3.
- **Status:** BLOCKED (D-11, D-19).

#### TASK-034 — Webhook idempotency test suite
- **Description:** automate serial and parallel duplicate delivery, out-of-order sequences and
  replay of the same notification id.
- **Milestone / Phase:** M6 / Phase 9 · **Priority:** Critical · **Legacy:** T-009
- **Depends on:** TASK-032.
- **Deliverables:** repeatable webhook idempotency suite.
- **Acceptance criteria:** one state change and one email per payment regardless of delivery count.
- **Tests / evidence:** duplicate and out-of-order reports.
- **Documentation:** `docs/08-quality-security.md` §6.2/§6.3, NFR-007.
- **Status:** NOT_STARTED.

### Phase 10 — Ticket Confirmation & Notifications

#### TASK-035 — Email adapter and two email events
- **Description:** implement a replaceable email adapter with exactly `RESERVATION` and
  `CONFIRMATION` events, `FAILED` status and attempt count; no third email.
- **Milestone / Phase:** M7 / Phase 10 · **Priority:** High · **Legacy:** T-010
- **Depends on:** TASK-023, TASK-032, D-07, D-15, D-20.
- **Deliverables:** adapter, email event inserts, failure observability.
- **Acceptance criteria:** FR-038…FR-042 and AC-SEC-14 pass; per-kind uniqueness; state unchanged
  on failure; no retry queue in MVP.
- **Tests / evidence:** duplicate-notification and forced-failure tests; log scan.
- **Documentation:** `docs/06-database-design.md` §3.7, ADR-0006, D-20.
- **Status:** BLOCKED (D-15, D-20).

#### TASK-036 — Ticket confirmation representation
- **Description:** render the confirmed booking as the ticket with journey, seat, fare and
  status; no QR code, boarding pass or physical artefact.
- **Milestone / Phase:** M7 / Phase 10 · **Priority:** Medium
- **Depends on:** TASK-029, TASK-033.
- **Deliverables:** ticket detail representation shared with the client.
- **Acceptance criteria:** only `CONFIRMED` bookings are presented as tickets; no phantom features.
- **Tests / evidence:** ticket-state conformance test.
- **Documentation:** SRS §1.1, SC-04, `docs/09-ui-spec.md` P8.
- **Status:** NOT_STARTED.

### Phase 11 — Frontend Development & Integration

#### TASK-037 — Client shell, tokens and shadcn audit
- **Description:** set up AppShell, approved design tokens, role-aware navigation and shadcn
  components with a WCAG 2.2 AA audit; no business logic in the client.
- **Milestone / Phase:** M8 / Phase 11 · **Priority:** High · **Legacy:** T-013
- **Depends on:** TASK-003, D-09, D-17.
- **Deliverables:** client shell, audited component set.
- **Acceptance criteria:** keyboard/screen-reader access; no duplicate domain rules; no secrets bundled.
- **Tests / evidence:** shadcn component audit and accessibility results.
- **Documentation:** `docs/09-ui-spec.md` §4/§8, ADR-0009.
- **Status:** NOT_STARTED.

#### TASK-038 — Auth screens
- **Description:** implement register/login screens against the approved contract, including
  session-expiry re-login that preserves form data.
- **Milestone / Phase:** M8 / Phase 11 · **Priority:** High · **Legacy:** T-013
- **Depends on:** TASK-037, TASK-013, TASK-014.
- **Deliverables:** P2/P3 screens.
- **Acceptance criteria:** FR-001/FR-003 flows work; no client-side role selection.
- **Tests / evidence:** auth screen and keyboard E2E tests.
- **Documentation:** `docs/09-ui-spec.md` P2/P3.
- **Status:** NOT_STARTED.

#### TASK-039 — Public search and results screens
- **Description:** implement search home and results with loading/empty/error states and
  approved result fields.
- **Milestone / Phase:** M8 / Phase 11 · **Priority:** High · **Legacy:** T-014
- **Depends on:** TASK-037, TASK-021, D-14, D-15.
- **Deliverables:** P1/P4 screens.
- **Acceptance criteria:** contract-driven fields only; honest availability display.
- **Tests / evidence:** UI state tests and accessibility checks.
- **Documentation:** `docs/09-ui-spec.md` P1/P4, FR-015…FR-018.
- **Status:** BLOCKED (D-14, D-15).

#### TASK-040 — Seat selection and reservation screens
- **Description:** implement seat selection according to the approved method and a single
  guarded reservation submission.
- **Milestone / Phase:** M8 / Phase 11 · **Priority:** Critical · **Legacy:** T-014
- **Depends on:** TASK-039, TASK-023, D-12.
- **Deliverables:** P5 screen.
- **Acceptance criteria:** seat conflict returns to picker; no duplicate submission; no waitlist UI.
- **Tests / evidence:** conflict-state and duplicate-submit tests.
- **Documentation:** `docs/09-ui-spec.md` P5, BR-SA-13.
- **Status:** BLOCKED (D-12).

#### TASK-041 — Payment checkout and return screens
- **Description:** implement checkout initiation and return/pending states without ever
  treating a client assertion as confirmation.
- **Milestone / Phase:** M8 / Phase 11 · **Priority:** Critical · **Legacy:** T-015
- **Depends on:** TASK-040, TASK-031, D-11.
- **Deliverables:** P6 screens.
- **Acceptance criteria:** no "confirmed" label before verified notification; no refund/cancel control.
- **Tests / evidence:** pending-state and forged-success UI tests.
- **Documentation:** `docs/09-ui-spec.md` P6/§5.4, FR-032.
- **Status:** BLOCKED (D-11).

#### TASK-042 — Passenger dashboard and ticket screens
- **Description:** implement own-bookings list and booking detail/ticket view using the
  confirmed-booking representation.
- **Milestone / Phase:** M8 / Phase 11 · **Priority:** High · **Legacy:** T-014/T-015
- **Depends on:** TASK-028, TASK-036, TASK-037.
- **Deliverables:** P7/P8 screens.
- **Acceptance criteria:** owner-only data; no QR/boarding pass; correct status labels.
- **Tests / evidence:** UI state and ownership tests.
- **Documentation:** `docs/09-ui-spec.md` P7/P8.
- **Status:** NOT_STARTED.

#### TASK-043 — Staff and admin screens
- **Description:** implement sign-in, dashboard, journey list/editor, all-bookings and admin
  user management with forbidden self-role/last-admin actions disabled.
- **Milestone / Phase:** M8 / Phase 11 · **Priority:** Medium · **Legacy:** T-016
- **Depends on:** TASK-018, TASK-030, TASK-017, TASK-037.
- **Deliverables:** A1–A6 screens.
- **Acceptance criteria:** role-appropriate UI; no booking state changes by staff; no journey delete action.
- **Tests / evidence:** role-based UI tests; accessibility checks.
- **Documentation:** `docs/09-ui-spec.md` §7, BR-ADM-06.
- **Status:** NOT_STARTED.

### Phase 12 — Testing & Quality Assurance

#### TASK-044 — Unit test suite
- **Description:** unit-test validators, state transitions, fare handling, token helpers and
  idempotency hashing.
- **Milestone / Phase:** M9 / Phase 12 · **Priority:** High · **Legacy:** T-018
- **Depends on:** TASK-007–TASK-036.
- **Deliverables:** unit suite and report.
- **Acceptance criteria:** all boundary validators covered; strict TS green.
- **Tests / evidence:** unit report.
- **Documentation:** `docs/08-quality-security.md` §6.1.
- **Status:** NOT_STARTED.

#### TASK-045 — Integration suite on test replica set
- **Description:** integration-test repositories, transactions, seat atomicity, unique partial
  index, ledger and email-event uniqueness.
- **Milestone / Phase:** M9 / Phase 12 · **Priority:** High · **Legacy:** T-018
- **Depends on:** TASK-011, TASK-023, TASK-032.
- **Deliverables:** integration suite and report.
- **Acceptance criteria:** transaction rollback leaves no partial state; constraints verified.
- **Tests / evidence:** integration report on a replica set.
- **Documentation:** ADR-0003, `docs/08-quality-security.md` §6.1.
- **Status:** NOT_STARTED.

#### TASK-046 — API contract conformance in both repos
- **Description:** validate every request/response against `docs/07-api-spec.yaml` in both
  independent repositories with drift detection.
- **Milestone / Phase:** M9 / Phase 12 · **Priority:** Critical · **Legacy:** T-018/T-020
- **Depends on:** TASK-005, TASK-018–TASK-035.
- **Deliverables:** contract conformance reports from both repos.
- **Acceptance criteria:** 0 missing refs; status codes, error envelope and schemas match; drift detected.
- **Tests / evidence:** contract reports; drift mutation test.
- **Documentation:** `docs/07-api-spec.yaml`, ADR-0009.
- **Status:** NOT_STARTED.

#### TASK-047 — Security regression suite
- **Description:** automate AC-SEC-01…18: auth bypass, IDOR, role escalation, webhook forgery,
  PII/secrets, rate limits and admin guards.
- **Milestone / Phase:** M9 / Phase 12 · **Priority:** Critical · **Legacy:** T-017
- **Depends on:** TASK-015, TASK-023, TASK-032.
- **Deliverables:** security suite and report.
- **Acceptance criteria:** all 18 criteria pass; dependency audit has no critical findings.
- **Tests / evidence:** security regression report; log and secret scans.
- **Documentation:** `docs/08-quality-security.md` §7.
- **Status:** NOT_STARTED.

#### TASK-048 — End-to-end scenario suite
- **Description:** automate the seven E2E scenarios including contention, expiry, failed
  payment, duplicate webhook, late success and privilege abuse.
- **Milestone / Phase:** M9 / Phase 12 · **Priority:** Critical · **Legacy:** T-018
- **Depends on:** TASK-038–TASK-043.
- **Deliverables:** E2E suite and report.
- **Acceptance criteria:** all seven scenarios pass repeatedly without manual repair.
- **Tests / evidence:** E2E report with test-mode provider and email service.
- **Documentation:** `docs/08-quality-security.md` §6.3.
- **Status:** NOT_STARTED.

#### TASK-049 — CI quality gates consolidation
- **Description:** combine typecheck, lint, format, contract, unit, integration, security and
  E2E checks into blocking CI gates; retain reports as milestone evidence.
- **Milestone / Phase:** M9 / Phase 12 · **Priority:** High · **Legacy:** T-018
- **Depends on:** TASK-006, TASK-044–TASK-048.
- **Deliverables:** gate configuration and dry-run evidence.
- **Acceptance criteria:** a failing gate blocks merge; no deployment job is enabled.
- **Tests / evidence:** CI dry run including an intentional failure.
- **Documentation:** `docs/08-quality-security.md` §6.4, `docs/10-roadmap.md` §5.
- **Status:** NOT_STARTED.

### Phase 13 — Production Readiness & Deployment

#### TASK-050 — Production environment and secret review
- **Description:** review env configuration, CORS allowlist and secrets for both Vercel
  projects; no secret in source or client bundle.
- **Milestone / Phase:** M10 / Phase 13 · **Priority:** Critical · **Legacy:** T-019
- **Depends on:** TASK-049, explicit approval to prepare deployment.
- **Deliverables:** reviewed env matrix, secret-scan evidence.
- **Acceptance criteria:** NFR-006/NFR-016 pass; only approved values configured.
- **Tests / evidence:** configuration review record; secret scan.
- **Documentation:** ADR-0007, ADR-0009, `docs/08-quality-security.md` §6.4.
- **Status:** BLOCKED (approval).

#### TASK-051 — Serverless wrapper and two Vercel projects
- **Description:** wrap the Express API as a serverless function, configure two Vercel
  projects and the scheduled expiry trigger; no deployment executed.
- **Milestone / Phase:** M10 / Phase 13 · **Priority:** Critical · **Legacy:** T-019
- **Depends on:** TASK-050, D-17.
- **Deliverables:** deployment configuration per repo, CORS allowlist, cron config.
- **Acceptance criteria:** connection reuse configured; no long-lived server; internal endpoint protected.
- **Tests / evidence:** local serverless emulation smoke test.
- **Documentation:** ADR-0007, `docs/05-architecture.md` §3.3.
- **Status:** BLOCKED (approval).

#### TASK-052 — Monitoring and operational alerts
- **Description:** expose expiry, verification and email-failure metrics/alerts for staff
  observability without logging PII or credentials.
- **Milestone / Phase:** M10 / Phase 13 · **Priority:** High · **Legacy:** T-017
- **Depends on:** TASK-010, TASK-050.
- **Deliverables:** alerts and dashboards.
- **Acceptance criteria:** NFR-013 pass; log inspection clean; manual-review flags observable.
- **Tests / evidence:** alert-firing test; log scan.
- **Documentation:** NFR-013, D-07, D-19.
- **Status:** NOT_STARTED.

#### TASK-053 — Deployment smoke, rollback and approval
- **Description:** execute deployment only after explicit approval; verify public HTTPS for
  both projects, CORS/JWT cross-project calls and a rehearsed rollback.
- **Milestone / Phase:** M10 / Phase 13 · **Priority:** Critical · **Legacy:** T-019
- **Depends on:** TASK-051, TASK-048, explicit deployment approval.
- **Deliverables:** deploy record, smoke reports, rollback runbook.
- **Acceptance criteria:** NFR-012/NFR-014 pass; public E2E happy path succeeds; no secrets in client bundle.
- **Tests / evidence:** HTTPS, CORS and smoke-test reports.
- **Documentation:** ADR-0007, SRS NFR-012–NFR-014.
- **Status:** BLOCKED (approval).

#### TASK-054 — Backup and retention policy decision
- **Description:** obtain a decision on backup and retention (currently excluded from SRS);
  implement only what is approved.
- **Milestone / Phase:** M10 / Phase 13 · **Priority:** Medium · **Legacy:** D-16
- **Depends on:** D-22.
- **Deliverables:** decision record or explicit "no policy" acknowledgement.
- **Acceptance criteria:** no policy invented; demo seed data reproducible without a retention rule.
- **Tests / evidence:** decision record; seed-data rehearsal.
- **Documentation:** SRS §6.3, overview §4 item 9.
- **Status:** BLOCKED (D-22).

---

## 5. Prioritisation and critical path

Ordering rule: technical dependency → data consistency/security → business value → complexity →
test coverage. See `docs/10-roadmap.md` §4 for the full critical path and independent workstreams.

- **First implementation task:** TASK-004 (server project scaffold), immediately after M1
  approval, with TASK-003 in parallel. TASK-001 must be resolved first because it gates every
  later decision-dependent task.
- **Highest-risk tasks:** TASK-023 (atomic reservation), TASK-026 (expiry), TASK-032 (webhook
  verification/dedupe), TASK-047 (security regression).
- **Can run independently:** TASK-003/037 (client), TASK-005/006 (contract/CI), TASK-016/017
  (staff/admin), TASK-027/034 (test harnesses), TASK-054 (decision only).

---

## 6. Quality gates

Every phase and milestone uses the evidence gates in `docs/10-roadmap.md` §5. A milestone is
never complete on code presence alone: TypeScript, lint/format, unit/integration, API contract,
database constraints, authorization, concurrent reservation, webhook idempotency, E2E workflow
and production configuration evidence are mandatory where applicable.

---

## 7. Progress tracking

1. Update only the `Status` cell in §3 and the status line of the matching §4 definition.
2. `BLOCKED` entries must name the gate (for example `BLOCKED (D-11)`).
3. `COMPLETED` requires green evidence and synchronised documentation.
4. Milestone rollup follows `docs/10-roadmap.md` §8; no requirement changes are made to clear a gate.
5. Re-opening a completed task needs a recorded reason and re-review.

---

## 8. Legacy traceability

| Legacy ID | Current task(s) |
| --- | --- |
| T-001 | TASK-003, TASK-004, TASK-006, TASK-007, TASK-008, TASK-009, TASK-010, TASK-027 |
| T-020 | TASK-005, TASK-046 |
| T-002 | TASK-012, TASK-013, TASK-014, TASK-015, TASK-016 |
| T-003 | TASK-011 |
| T-004 | TASK-018, TASK-019, TASK-020 |
| T-005 | TASK-021, TASK-022 |
| T-006 | TASK-023, TASK-024, TASK-025 |
| T-007 | TASK-026 |
| T-008 | TASK-031 |
| T-009 | TASK-032, TASK-033, TASK-034 |
| T-010 | TASK-035 |
| T-011 | TASK-028, TASK-029, TASK-030 |
| T-012 | TASK-017 |
| T-013 | TASK-037, TASK-038 |
| T-014 | TASK-039, TASK-040, TASK-042 |
| T-015 | TASK-041 |
| T-016 | TASK-043 |
| T-017 | TASK-047, TASK-052 |
| T-018 | TASK-044, TASK-045, TASK-046, TASK-047, TASK-048, TASK-049 |
| T-019 | TASK-050, TASK-051, TASK-053 |

---

*End of task catalogue. No application code has been written, no deployment performed and no
approved requirement changed.*
