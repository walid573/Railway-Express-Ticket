# Railway Express Tickets — Technical Plan (MVP)

> **Superseded for planning purposes.** Use `docs/10-roadmap.md` for phases, milestones,
> gates and estimates, and root `TASKS.md` for the task breakdown. This document is retained
> only as a historical unapproved draft. Its specific assumptions — a 15-minute TTL, argon2id,
> Resend, `trips`/`heldUntil` field names, a single confirmation email and a provider
> "void payment" capability — are **not approved** and must not be implemented. Authoritative
> sources are `docs/02-requirements.md`, `docs/03-business-rules.md`, `docs/05-architecture.md`,
> `docs/06-database-design.md`, `docs/07-api-spec.yaml` and the approved ADRs.

| Field | Value |
| --- | --- |
| Status | **DRAFT — awaiting approval** |
| Phase | Planning (no application features implemented) |
| Date | 2026-11-30 |
| Complexity target | Simple → medium; short-lived demo project |

> This is a **proposal**, not an approved design. No application code will be
> written until this plan is approved and the open items in §12 are resolved.
> Nothing undocumented is silently assumed — every assumption is listed in §3.

---

## 1. Confirmed scope (from stakeholder)

**In scope (MVP)**
- User accounts (register/login) with three roles: passenger, operator, admin.
- Search trips and view seat availability.
- Book a seat and pay with SSLCommerz (test/sandbox mode); confirmation email.
- Simple deployment to Vercel.

**Explicitly out of scope**
- Cancellation, refunds, waitlist.
- Per-person ticket limit (a passenger may book as many tickets as they want).
- Seat classes (all seats are equivalent).
- More than **100 seats per train** (fixed maximum for simplicity).
- Segment-level seat reuse, admin UI polish, notifications beyond confirmation email.

---

## 2. Confirmed technical decisions

| Decision | Value |
| --- | --- |
| Frontend | Next.js |
| Backend | Node.js + Express.js, strict TypeScript |
| Database | MongoDB (Atlas recommended) |
| Payment | SSLCommerz (test/sandbox mode) — **integration mechanics TBD** |
| Auth | JWT bearer tokens |
| Reservation TTL | Configurable (`RESERVATION_TTL_MINUTES`); exact value TBD |
| Email | Resend (recommended — see §3 A5) |
| Deployment | Vercel (Express wrapped as a serverless function — see §3 A6) |
| Booking model | One booking = one seat = one ticket (no per-person cap) |
| Late payment policy | At expiry, confirm if already paid; otherwise void/expire the provider payment where supported, release seat (no refund) |

> **Payment provider change (2026-11-30):** the stakeholder chose SSLCommerz in
> place of Stripe. The approved overview, requirements and business-rules documents
> are provider-agnostic and are not affected. SSLCommerz-specific mechanics
> (sandbox mode, notification/IPN format, verification method, test credentials)
> will be supplied by the stakeholder before the payment design is finalised; none
> are assumed here.

---

## 3. Explicit assumptions (confirm or correct before build)

| # | Assumption |
| --- | --- |
| **A1** | Seat inventory is per `(trip, travelDate, seatNumber)`, capped at **100** seats per train/date. No seat classes. |
| **A2** | Express is the **single source of truth** for the API; Next.js is a pure client (no duplicate business logic in API routes/server actions). |
| **A3** | MongoDB Atlas / replica set is available so multi-document **transactions** work. |
| **A4** | Roles: **passenger** — search/book/pay/view own bookings; **operator** — passenger abilities + create/update/deactivate trips, view all bookings; **admin** — everything + manage users/roles. *Exact operator/admin permissions were not provided; this is a proposal.* |
| **A5** | **Resend** for the single confirmation email. Provider was "undecided — recommend"; Resend is chosen for simplicity and serverless fit. |
| **A6** | Express is deployed on Vercel as a **serverless function** (wrapped via `api/index.ts` + rewrite), not a long-lived server. MongoDB connections are reused across invocations. |
| **A7** | Account-only bookings; `userId` comes from the verified JWT. No guest checkout. |
| **A8** | Default reservation TTL **15 minutes** (business value TBD). |
| **A9** | "No refund" + "no cancellation" means: there is **no cancellation endpoint**; the only way to release a seat is reservation **expiry**. Expiry never takes money — see §6.2. |
| **A10** | Only verified payment success/failure notifications from SSLCommerz may affect booking state. Exact notification types and verification method are **TBD** (stakeholder to provide). |

---

## 4. Architecture (simple)

```
Next.js (frontend, strict TS)
        | HTTPS/JSON + JWT
        v
Express API — Vercel serverless function (strict TS)
   /api  -> routes -> services -> repositories
   SSLCommerz client (server-only)   Resend client (server-only)
        v
   MongoDB Atlas
```

Layers:
- **HTTP**: routes, request validation, auth/role middleware, error envelope.
- **Services**: use cases (`searchTrips`, `reserveSeat`, `initiatePayment`,
  `confirmBooking`, `expireReservations`). All state changes happen here.
- **Domain**: booking state machine and invariants; money as integer minor units.
- **Persistence**: repositories; own indexes/atomic operations.

Rules:
- Handlers never touch the DB directly; they call services.
- All external inputs (params, query, body, headers, provider notifications) validated at the
  boundary; no unvalidated data reaches a service.
- SSLCommerz credentials and Resend API key are server-only env vars.

---

## 5. Data model (MongoDB)

### 5.1 Collections

**`users`**
```
{ _id, email (unique, lowercased), passwordHash (argon2id),
  role: "passenger" | "operator" | "admin", createdAt, updatedAt }
```

**`trips`**
```
{ _id, code (unique), origin, destination, departureAt, arrivalAt,
  baseFareMinor (integer), currency (ISO 4217), active, createdAt, updatedAt }
```

**`seats`** — one document per trip × date × seat, max 100 per train/date
```
{ _id, tripId, travelDate: "YYYY-MM-DD", seatNumber: "1".."100",
  status: "AVAILABLE" | "HELD" | "CONFIRMED",
  heldByBookingId | null, heldUntil: Date | null, version, updatedAt }
```

**`bookings`** — one booking = one seat/ticket
```
{ _id, userId, tripId, travelDate, seatNumber,
  passenger: { fullName, email },
  status: BookingStatus (§6), amountMinor, currency,
  providerPaymentId | null, reservedAt, expiresAt, confirmedAt | null,
  version, createdAt, updatedAt }
```

**`payments`**
```
{ _id, bookingId (unique), providerPaymentId (unique),
  amountMinor, currency, status: "REQUIRES_PAYMENT"|"SUCCEEDED"|"FAILED"|"CANCELED",
  createdAt, updatedAt }
```

**`processed_payment_notifications`** — idempotency ledger
```
{ _id: ProviderNotificationId, type, processedAt }
```

**`idempotency_keys`** — for client commands
```
{ key, userId, endpoint, requestHash, response, createdAt }
// unique: { key, userId, endpoint }
```

### 5.2 Indexes (consistency-critical)

| Collection | Index | Purpose |
| --- | --- | --- |
| `seats` | unique `{ tripId, travelDate, seatNumber }` | one doc per seat; prevents duplicate creation races |
| `seats` | `{ status: 1, heldUntil: 1 }` | efficient expiry sweep |
| `bookings` | `{ userId: 1, status: 1, createdAt: -1 }` | owner-scoped listing |
| `bookings` | `{ status: 1, expiresAt: 1 }` | expiry sweep |
| `bookings` | unique partial `{ tripId, travelDate, seatNumber }` where `status ∈ {HELD, CONFIRMED}` | **backstop against double-booking** |
| `payments` | unique `{ providerPaymentId }` | idempotent payment records |
| `processed_payment_notifications` | `_id` | idempotent notification processing |
| `idempotency_keys` | unique `{ key, userId, endpoint }` | idempotent client commands |

The partial index uses `$in` (supported by MongoDB). It is a **backstop**; the
primary guard is the atomic update in §6.1.

---

## 6. Invariants and how they are enforced

### 6.1 Never double-book (primary mechanism)

On `reserveSeat`, in a MongoDB **transaction**:
1. Atomic `findOneAndUpdate` on the seat with filter
   `{ tripId, travelDate, seatNumber, status: "AVAILABLE",
      $or: [{ heldUntil: null }, { heldUntil: { $lt: now } }] }`
   setting `{ status: "HELD", heldByBookingId, heldUntil: now + TTL, $inc: { version: 1 } }`.
   No match → seat unavailable → typed conflict error.
2. Insert booking `status: RESERVED`, `expiresAt`, `version: 0`.
3. Commit; any failure aborts the whole operation.

The partial unique index (§5.2) is the data-layer backstop. Confirmation keeps the
seat occupied (`CONFIRMED`). Release only happens if `heldByBookingId` matches the
booking, so one booking cannot free another's seat.

### 6.2 Reservation expiration — no refund, no orphaned payment

Sweeper (`expireReservations`) runs every 30–60 s:
- Find `status ∈ {RESERVED, AWAITING_PAYMENT}` with `expiresAt <= now`.
- For each, check the payment status held by the system (and, where the provider
  supports it, verify with the provider):
  - **Already succeeded** → confirm the booking (seat → `CONFIRMED`), never expire it.
  - **Not succeeded** → void/expire the pending provider payment where supported (so
    it cannot succeed later), set booking `EXPIRED`, release the seat.
- Do all of this in a transaction with CAS on `status + version`, so overlapping
  sweepers and provider notifications cannot conflict.

This guarantees we never take money without issuing a ticket, and never need a
refund. A late success notification for an already-expired booking is a no-op at the
state-machine level and is flagged for manual review via logs/metrics (no automatic
refund exists by design). How to void a pending payment is **TBD** pending SSLCommerz
details.

### 6.3 Enforce booking ownership & roles

- All booking reads/writes are scoped by `_id` **and** `userId` from the JWT.
- Foreign/missing booking → `404` (no existence leak).
- Role middleware on operator/admin routes; never trust a client-supplied role.
- Owner checks are in the service layer, not only in the route.

### 6.4 Never trust client-side payment status

- Fare is read from `trips.baseFareMinor` server-side at reservation time.
- Payment amount/currency are determined server-side and stored in `payments`.
- Provider notifications are verified using the provider's documented mechanism
  before being acted upon (exact method **TBD** — stakeholder to provide).
- Only a verified success notification (whose payment id and amount match a stored
  payment and whose booking is in a payable state) may move a booking to
  `CONFIRMED`. Client callbacks never confirm.

### 6.5 Idempotency

- **Notifications**: insert the provider notification id into
  `processed_payment_notifications` (unique `_id`) first; duplicates are
  acknowledged without reprocessing. Always return `2xx` for known notifications so
  the provider stops retrying.
- **Payment creation**: require `Idempotency-Key`; same key + hash returns cached
  response. Provider-side idempotency keys, if supported, are derived from the
  booking id (exact support **TBD**).
- **State transitions**: CAS on `status + version` makes duplicate confirms no-ops.

---

## 7. Booking state machine

```
RESERVED --initiate payment--> AWAITING_PAYMENT
    |                                  |
    | TTL                              | verified success notification
    v                                  v
  EXPIRED                           CONFIRMED (terminal)

AWAITING_PAYMENT --verified failure--> PAYMENT_FAILED --TTL--> EXPIRED
                    notification
```

- Transitions require expected `from` status **and** matching `version` (CAS).
- `CONFIRMED` and `EXPIRED` are terminal; no cancellation in MVP.
- `PAYMENT_FAILED` is resolved only by expiry (no retry endpoint in MVP — see §12 Q4).

---

## 8. Flows

### 8.1 Payment
1. `POST /bookings/:id/payment` (idempotent) → server initiates a payment session
   with SSLCommerz for the stored amount, saves `payments`, booking → `AWAITING_PAYMENT`.
2. Client completes payment through the provider's hosted flow (card data never hits
   our server). Exact redirect/session mechanics **TBD**.
3. SSLCommerz → `POST /payments/notification` (verified, idempotent). Exact endpoint
   and verification method **TBD**.
4. Success → verify amount/state → booking `CONFIRMED`, seat `CONFIRMED`,
   `confirmedAt`, send confirmation email via Resend.
   Failure → booking `PAYMENT_FAILED`; expiry handles release.

### 8.2 Email
- Single transactional email: booking confirmation + receipt, sent **after** the
  booking reaches `CONFIRMED`.
- Email sending is idempotent (guard with a `confirmationEmailSent` flag / outbox
  keyed by booking id) so a duplicate notification cannot send twice.
- Use a simple server-side email template; no email preferences in MVP.

---

## 9. API surface (REST, strict TS)

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | — | Create account |
| `POST` | `/auth/login` | — | Issue access JWT (refresh TBD) |
| `GET` | `/trips` | optional | Search by origin/destination/date |
| `GET` | `/trips/:id/seats` | required | Availability for a date |
| `POST` | `/trips` | operator/admin | Create trip |
| `PATCH` | `/trips/:id` | operator/admin | Update/deactivate trip |
| `GET` | `/bookings` | required | List own bookings |
| `POST` | `/bookings` | required (passenger) | Reserve a seat (Idempotency-Key) |
| `GET` | `/bookings/:id` | required (owner) | Booking detail/status |
| `POST` | `/bookings/:id/payment` | required (owner) | Initiate/return payment session (idempotent) |
| `POST` | `/payments/notification` | provider verification | SSLCommerz notification (exact path/mechanism TBD) |

Admin-only user/role management is deferred unless confirmed (§12 Q3).
No cancellation endpoint in MVP.

Conventions: schema validation at boundary; `Idempotency-Key` on `POST /bookings`
and payment creation; error envelope `{ error: { code, message } }`; client
never sends status, amount, owner id, or payment result.

---

## 10. Security

- JWT verification (signature, `exp`, `iss`, `aud`), short TTL; refresh strategy TBD.
- argon2id password hashing; no plaintext or logged secrets/PII.
- Verify SSLCommerz notifications with the provider's documented mechanism; reject invalid ones.
- Role checks server-side; ownership checks service-side.
- Rate limiting on auth and booking endpoints; CORS allowlist; HTTPS; security headers.
- Secrets in Vercel env vars only, never in client bundle or source control.

---

## 11. Testing

| Layer | Cases |
| --- | --- |
| Unit | State-machine transitions, amount handling, validators |
| Integration | Repositories/transactions against MongoDB test instance (replica-set mode) |
| Concurrency | Two simultaneous reservations of same seat → exactly one wins |
| Idempotency | Duplicate notification → one state change / one email; duplicate key → one payment session |
| Ownership/roles | User A cannot read B's booking (404); passenger cannot access operator routes |
| Expiry | Expiry with unpaid payment voids it + releases seat; already-paid payment confirms instead; late notification cannot confirm expired booking |
| Payment trust | Forged client success rejected; unverified notification/amount rejected |
| E2E | Search → reserve → pay (SSLCommerz test mode) → notification → confirmed → email |

CI runs `tsc --noEmit` (strict) + full test suite on every PR.

---

## 12. Open items (resolve before build)

1. **Q1 — Reservation TTL value.** Business value for `RESERVATION_TTL_MINUTES`?
   (Assumed 15.)
2. **Q2 — Role permissions.** Confirm A4, especially operator's exact rights and
   whether admin must manage users/roles now.
3. **Q3 — Admin user management.** Include admin user/role management endpoints in
   MVP, or defer?
4. **Q4 — Failed payment retry.** After `PAYMENT_FAILED`, is a new payment attempt
   on the same booking allowed, or must the booking expire and the user re-book?
5. **Q5 — Refresh tokens.** Access-only, or access + rotating refresh?
6. **Q6 — Email confirmation.** Confirm Resend (A5) and that only the confirmation
   email is needed.
7. **Q7 — Deployment.** Confirm A6 (Express as Vercel serverless function) and that
   MongoDB Atlas is available for transactions (A3).
8. **Q8 — SSLCommerz integration details (stakeholder to provide).** Sandbox/test
   mode setup, payment-session/redirect flow, notification/IPN format and endpoint,
   verification method, test credentials, and how to void an unconfirmed payment at
   expiry. No specifics are assumed in this plan.

---

## 13. Phased roadmap

| Phase | Deliverable | Exit criteria |
| --- | --- | --- |
| **0 — Planning (current)** | This document | Open items in §12 resolved; plan approved |
| **1 — Foundation** | Repo, strict TS, Express + Vercel function, Mongo connection, validation, errors, auth + roles | Type-check + auth/role tests green |
| **2 — Trips & seats** | Trip/seat models, indexes, search + availability, operator trip CRUD | Concurrency test: one winner per seat |
| **3 — Booking & expiry** | Reservation transaction, state machine, ownership, sweeper, email scaffolding | Ownership/role/expiry tests green |
| **4 — Payments** | SSLCommerz session initiation, idempotency, notification verification + dedupe, confirmation gate, confirmation email | E2E reserve→pay→confirm→email green; forged-success rejected |
| **5 — Frontend** | Next.js search, seat select, checkout, booking status (pure client of API) | No duplicated logic; E2E via UI |
| **6 — Hardening** | Rate limits, metrics for late notifications/sweeper failures, runbook | Security review; deploy to Vercel |

Each phase ends with tests + type-check and a review before the next.

---

## 14. Definition of done

- Booking invariants covered by automated tests.
- `tsc --noEmit` passes in strict mode; no `any` at boundaries.
- All inputs validated; secrets absent from source/client bundle.
- Docs match implementation; no destructive operations without approval.

---

*End of planning document. Awaiting approval and answers to §12 before any code is written.*
