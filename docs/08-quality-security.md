# Railway Ticket Booking System — Security Threat Model and Testing Strategy

| Field | Value |
| --- | --- |
| Document | `08-quality-security.md` |
| Status | Approved baseline |
| Date | 2026-12-02 |
| Basis | `docs/02-requirements.md` (authoritative SRS), `docs/05-architecture.md`, `docs/06-database-design.md`, `docs/07-api-spec.yaml` |
| Scope | Threat model, testing strategy and acceptance gates — **no application code** |

> This document does not amend the SRS. Requirements still marked **TBD** in the
> SRS remain unresolved here: hold duration, refresh tokens, exact payment-provider
> mechanics, email content, search authentication, journey validation details and time
> zones. Late success after expiry (FR-051) and admin self-role/last-admin protection
> (FR-008) are **resolved** in SRS §8.3.

---

## 1. Security objectives

1. Enforce the booking invariants: no double booking, no unpaid confirmation, no unauthorised access (SRS NFR-001–NFR-005).
2. Treat every external input as untrusted until validated and, for provider notifications, verified (NFR-003, FR-033).
3. Make authority decisions only on the server (NFR-004).
4. Keep payment and email integrations idempotent and isolated behind adapters (NFR-007, ADR-0005).
5. Ensure failures are observable without leaking PII or secrets (NFR-006, NFR-013, NFR-016).
6. Support a repeatable live demonstration without manual repair (NFR-009, NFR-012).

---

## 2. Assets, adversaries and trust boundaries

### 2.1 Assets to protect

| Asset | Why it matters |
| --- | --- |
| User credentials and password hashes | Account takeover risk. |
| JWT signing material and provider/email secrets | Forgery or payment fraud. |
| Passenger PII: name, email, booking history | Privacy and SRS NFR-005/NFR-016. |
| Seat inventory state | Double booking is the primary correctness failure. |
| Booking state and fare snapshot | Unpaid confirmation or fare tampering. |
| Payment reference and notification ledger | Idempotency and confirmation truth. |
| Journey/staff data | Unauthorised modification undermines search and pricing. |
| Audit and email-event records | Diagnosis and duplicate-email prevention. |

### 2.2 Adversaries / failure actors

| Actor | Typical goal |
| --- | --- |
| Unauthenticated attacker | Access bookings, create reservations, probe endpoints. |
| Malicious passenger | IDOR on another booking, tamper price/status, replay requests. |
| Compromised staff account | Modify journeys or users beyond role, view all bookings. |
| Forged webhook sender | Make an unpaid booking appear paid. |
| Accidental concurrency | Two valid requests race for one seat or expiry/payment overlap. |
| Misconfigured deployment | Leak secrets, expose internal endpoints, log PII. |

### 2.3 Trust boundaries

| Boundary | Treatment |
| --- | --- |
| Browser → API | Untrusted. Validate all headers, params, query and body; require JWT where applicable. |
| Provider → `/payments/notifications` | Untrusted until signature is verified against raw body; notification id dedupe. |
| Scheduler → `/internal/expiry-sweep` | Untrusted until internal credential verified. |
| API → MongoDB | Trusted service boundary, but integrity enforced with atomic updates, transactions, unique indexes and versioned compare-and-set. |
| API → email service | Outbound side effect; failure observable but never changes booking state. |

---

## 3. STRIDE threat model

| STRIDE category | Threat in this system | Mitigation | Requirement / design reference |
| --- | --- | --- | --- |
| **Spoofing** | Forged JWT; expired or wrong-audience token; credential stuffing. | Verify signature, expiry, issuer and audience server-side; generic auth failure; rate-limit auth endpoints. | FR-003, FR-047, NFR-004, ADR-0004 |
| **Spoofing** | Forged payment notification claiming success. | Verify provider signature against raw body; reject unverified notifications; client success never confirms. | FR-031–FR-033, FR-050, ADR-0005 |
| **Tampering** | Client supplies amount, role, owner id or status. | All authority values derived server-side; schema validation; `additionalProperties: false`; compare-and-set on state changes. | FR-005, FR-030, NFR-004, `07-api-spec.yaml` |
| **Tampering** | Concurrent reservations corrupt seat state. | Atomic seat `AVAILABLE → HELD` update, partial unique index backstop, versioned transitions. | FR-021, FR-022, NFR-001, NFR-015, §6 |
| **Repudiation** | Duplicate notification or repeated command causes duplicate effects. | Notification ledger, idempotency keys, unique email-event records, audit events. | FR-034, NFR-007, NFR-013 |
| **Information disclosure** | IDOR on bookings; PII in logs or cross-user responses. | Ownership scoping; foreign/nonexistent booking returns 404; redact secrets/PII from logs. | FR-006, FR-009, FR-043, NFR-005, NFR-016 |
| **Information disclosure** | Secrets in client bundle or source control. | Server-only env configuration; no secrets in responses or repo. | NFR-006 |
| **Denial of service** | Reservation spam, webhook flood, expensive search. | Rate limiting, bounded inputs, indexed search, idempotent dedupe before processing. | NFR-003, NFR-009, `07-api-spec.yaml` rate-limit responses |
| **Elevation of privilege** | Passenger reaches operator/admin operations; client-supplied role. | Role middleware, system-assigned role, admin-only user management, protected internal endpoint. | FR-004, FR-007–FR-009, FR-008, ADR-0004 |

---

## 4. OWASP Top 10 (2021) alignment

| OWASP category | Project-specific risk | Control |
| --- | --- | --- |
| A01 Broken Access Control | Passenger views/changes another booking; staff endpoints reachable by passenger; internal sweep exposed. | Ownership checks in service layer, role checks on admin routes, 404 for foreign records, internal credential (TBD). |
| A02 Cryptographic Failures | Plaintext passwords, exposed JWT/provider secrets, PII in logs. | Password hashing, env-only secrets, TLS/Vercel HTTPS, log redaction. |
| A03 Injection | Malformed ObjectIds or operator strings reaching persistence. | Schema validation at boundary, typed ObjectId patterns, no dynamic query operators from client input. |
| A04 Insecure Design | Confirming unpaid bookings; relying on client payment success; refund paths outside scope. | Verified notification gate, server-side amount, no refund/cancel states, ADR-0005. |
| A05 Security Misconfiguration | Over-permissive CORS, debug errors, exposed internal endpoints. | Allowlist CORS, generic error envelope, secure defaults, deployment review before release. |
| A06 Vulnerable and Outdated Components | Known vulnerabilities in dependencies. | Dependency audit in CI; keep dependency set minimal (NFR-010). |
| A07 Identification and Auth Failures | Weak credentials, session expiry ignored, token replay after logout, BetterAuth misconfiguration. | Approved password policy (8–128 chars), BetterAuth-issued JWT with server-side verification (ADR-0009), no client-supplied role, FR-047; config/refresh/revocation TBD. |
| A08 Software and Data Integrity Failures | Tampered webhook payload, duplicated notifications. | Signature verification on raw body, notification-id ledger, CAS on booking/seat state. |
| A09 Security Logging and Monitoring Failures | Silent expiry/email/verification failures. | Audit events, email status, sweep result metrics; no PII in logs (NFR-013, NFR-016). |
| A10 Server-Side Request Forgery | Not a primary risk in this API; no user-controlled outbound URLs are approved. | Do not accept arbitrary callback URLs; provider endpoints configured server-side. |

---

## 5. Focused security controls

### 5.1 Authentication
- Registration accepts email/password only; role is always `passenger` (FR-001, FR-005).
- BetterAuth is configured to issue JWT bearer tokens (ADR-0009); cookie sessions are not used.
- Password hashes are stored; plaintext passwords never logged or returned.
- Login returns a JWT; every protected request verifies signature, expiry, issuer and audience (FR-003, FR-047).
- Role and ownership remain server-derived; BetterAuth must not accept a client-supplied role.
- Wrong credentials return a generic failure; no account enumeration via login.
- Auth endpoints are rate-limited.
- BetterAuth version/config, JWT lifetime and refresh/revocation are **TBD** (SRS §9).

### 5.2 Authorization and IDOR
- `userId` comes from the verified JWT, never from request parameters or body (FR-005).
- Booking reads/writes are scoped as `{id, userId}` for passengers; staff use explicit role checks (FR-006, FR-007, FR-044).
- A foreign or nonexistent booking returns **404**, not 403, to avoid existence leaks (FR-009, `07-api-spec.yaml`).
- Operator cannot change roles; admin-only user management is enforced server-side (FR-007, FR-008).
- Admin self-role-change and removal of the last admin are forbidden (FR-008).

### 5.3 Payment security
- Only test-mode payments are used; no real funds (FR-029).
- Amount and currency come from the stored booking/journey fare; client-supplied amounts are rejected (FR-023, FR-030).
- Client success assertions never confirm (FR-032).
- Provider notifications are verified against the raw body using the provider's documented mechanism; exact header/algorithm are **TBD** (FR-033, ADR-0005).
- Notification id is the dedupe key; duplicates are acknowledged with no second state change or email (FR-034).
- Amount and provider reference must match the stored payment; mismatches are ignored (FR-050).
- Success after expiry is resolved by FR-051: no auto-confirm; record and flag for manual review; no automatic refund (FR-046).
- Card data must never reach our server; provider-hosted flow only.

### 5.4 Concurrency and booking consistency
- Reservation transaction atomically flips one seat to `HELD` and creates the booking; if the seat is unavailable, no booking is created.
- A partial unique index on active bookings per `{journeyId, seatNumber}` is the backstop against double booking.
- All booking/seat state changes use expected status + `version` compare-and-set; zero modified count means another writer won.
- Expiry sweep confirms if a validated success is already recorded; otherwise expires and releases the seat only when `heldByBookingId` matches.
- A confirmed seat is never released by expiry.
- External provider calls are never inside a database transaction (ADR-0005, ADR-0006).

---

## 6. Testing strategy

### 6.1 Test levels

| Level | Scope | Environment |
| --- | --- | --- |
| Unit | Validators, state-machine transitions, fare handling, token verification helpers, idempotency hashing. | No external services. |
| Integration | MongoDB repositories, transactions, seat atomicity, unique partial index, notification ledger, email-event uniqueness. | Test MongoDB replica set. |
| API/contract | OpenAPI request/response conformance, status codes, error envelope, auth/role/ownership behaviour. | API test instance. |
| Security | Auth bypass, IDOR, tampering, webhook forgery/replay, injection patterns, PII leakage, rate limits. | Test instance with provider test mode. |
| Concurrency | Parallel booking, expiry/payment race, duplicate notifications. | Test MongoDB replica set. |
| End-to-end | Full passenger and staff journeys through the public API. | Test-mode provider and email service. |

### 6.2 Test matrix

| Area | Test cases | Expected result | Requirements |
| --- | --- | --- | --- |
| Registration | Valid register; duplicate email; malformed email; client-supplied role. | 201; 409; 400; role ignored. | FR-001, FR-002, FR-005 |
| Login | Valid login; wrong password; expired token; tampered token. | 200; 401; 401; 401. | FR-003, FR-047 |
| Authorization | Passenger calls admin route; operator changes role; admin lists users. | 403; 403; 200. | FR-007, FR-008, FR-009 |
| IDOR | Passenger requests another user's booking id and a random id. | Both 404 with identical envelope. | FR-006, FR-043, FR-009 |
| Search | Valid search; invalid date; no matches; inactive journey. | 200 results; 400; 200 empty; absent. | FR-013, FR-015–FR-017 |
| Availability | Hold, confirm and expiry then re-read availability. | Count and available seats change correctly. | FR-018, FR-021–FR-025 |
| Double booking | N parallel reservations for the same seat. | Exactly one 201; others 409. | FR-021, FR-022, NFR-001 |
| Fare integrity | Client sends amount; fare changes after booking. | Client amount ignored; booking fare unchanged. | FR-023, FR-030 |
| Expiry | Unpaid hold expires; paid booking at expiry; late success. | Seat released; booking confirmed; no silent confirm, flagged (FR-051). | FR-024–FR-025, FR-036, FR-051 |
| Payment trust | Forged client success; unverified notification; mismatched amount. | No state change. | FR-031–FR-033, FR-050 |
| Webhook idempotency | Same notification delivered twice, serially and in parallel. | One confirmation, one email, second acknowledged as duplicate. | FR-034, NFR-007 |
| Payment failure | Failed notification then expiry. | `PAYMENT_FAILED`; seat released at expiry. | FR-035 |
| Emails | Reservation and confirmation events; duplicate notification; forced delivery failure. | One email per kind; no duplicate; booking state unchanged. | FR-038–FR-042 |
| Booking finality | Attempt to modify confirmed booking. | No operation exists / refused. | FR-052, FR-027, FR-046 |
| Internal endpoint | No token; valid internal token; repeated sweep. | 401; 200; idempotent result. | ADR-0006 |
| PII/secrets | Inspect responses and logs for emails, names, tokens, provider secrets. | No PII in cross-user responses; no secrets/PII in logs. | NFR-005, NFR-006, NFR-016 |
| E2E happy path | Search → reserve → pay → verify notification → confirm → view booking. | Confirmed booking, two email events, seat `CONFIRMED`. | SRS §8, FR-015–FR-044 |
| E2E staff | Operator creates journey; admin changes role; all bookings view. | Correct outcomes and refusals. | FR-008, FR-010, FR-044 |

### 6.3 End-to-end scenarios

1. **Happy path** — operator creates a journey; passenger registers, searches, reserves,
   pays in test mode, provider notification is verified, booking becomes confirmed,
   two email events exist, passenger views the booking.
2. **Seat contention** — two passengers reserve the same seat simultaneously; one
   succeeds, one receives a conflict; availability shows one fewer seat.
3. **Unpaid expiry** — passenger reserves but does not pay; hold expires; booking is
   `EXPIRED`; seat becomes available; no ticket is issued.
4. **Failed payment** — provider sends a verified failure notification; booking is
   `PAYMENT_FAILED`; expiry later releases the seat.
5. **Duplicate webhook** — provider retries the same success notification; only one
   confirmation and one confirmation email occur.
6. **Late success** — success arrives after expiry; booking is not silently confirmed;
   event is flagged for manual review without auto-confirmation or refund (FR-051).
7. **Privilege abuse** — passenger attempts admin endpoints and foreign booking access;
   all attempts are refused without data disclosure.

### 6.4 CI and release gates

- Strict TypeScript type-check (`tsc --noEmit`) passes with no `any` at boundaries.
- Unit, integration, security, concurrency and E2E smoke suites pass.
- OpenAPI spec validates and API responses match schemas.
- Dependency audit reports no known critical issues before release.
- Repository scan finds no secrets or real provider credentials.
- Log inspection finds no PII or credentials.
- No deployment or destructive operation without explicit approval (NFR-014).

---

## 7. Critical acceptance criteria

These are **release blockers** for the showcase.

| ID | Criterion |
| --- | --- |
| AC-SEC-01 | Every protected endpoint rejects missing, expired or tampered JWTs with 401. |
| AC-SEC-02 | No request can set role, owner, amount, booking status or payment result from client input. |
| AC-SEC-03 | A passenger can read only their own bookings; foreign/nonexistent ids return 404. |
| AC-SEC-04 | Operator/admin routes refuse passengers; user management refuses operators. |
| AC-SEC-05 | Passwords are hashed; no plaintext password or secret appears in responses, logs or source control. |
| AC-SEC-06 | Payment notifications without a valid provider signature are ignored and never confirm a booking. |
| AC-SEC-07 | A client assertion of payment success never confirms a booking. |
| AC-SEC-08 | Booking amount equals the journey fare snapshot; client-supplied amounts are ignored. |
| AC-SEC-09 | Duplicate notifications cause exactly one state change and one email. |
| AC-SEC-10 | Concurrent reservations for one seat yield at most one success. |
| AC-SEC-11 | A paid seat is never released by the expiry sweep. |
| AC-SEC-12 | Unpaid expiry releases the seat; success already recorded at expiry confirms instead. |
| AC-SEC-13 | No cancellation, refund or waitlist operation or state exists. |
| AC-SEC-14 | Email delivery failure does not change booking state. |
| AC-SEC-15 | Logs and audit records contain no passenger PII or provider credentials. |
| AC-SEC-16 | Internal expiry endpoint rejects callers without the internal credential. |
| AC-SEC-17 | Admin self-role-change and removal of the last admin are refused (FR-008). |
| AC-SEC-18 | The full E2E happy path succeeds repeatedly without manual repair. |

---

## 8. TBD items affecting security/testing

1. Reservation hold duration.
2. SSLCommerz signature algorithm, header names and payload mapping.
3. Refresh-token strategy and session duration.
4. Email provider approval and email content.
5. Whether search requires authentication.
6. Journey validation details and time-zone handling.
7. Rate-limit thresholds.
8. Atomic journey capacity-update procedure and reduction floor.
9. BetterAuth version/config, JWT lifetime and schema mapping.

---

*End of quality and security document. No application code has been written and no
SRS requirement has been changed.*
