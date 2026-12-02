# Railway Ticket Booking System — Database Design

| Field | Value |
| --- | --- |
| Document | `06-database-design.md` |
| Status | **Approved baseline** |
| Date | 2026-11-30 |
| Basis | Authoritative SRS `docs/02-requirements.md`; architecture `docs/05-architecture.md`; ADR-0003, ADR-0005, ADR-0006 |
| Scope | Logical and physical data design — **no application code** |

> This design assumes the **proposed** MongoDB Atlas replica-set architecture
> (ADR-0003). If that ADR is not approved, the logical model remains valid but the
> physical mapping must be revisited. It does not amend the SRS or business rules.

---

## 1. Design drivers

- One booking = one seat = one ticket; no per-person limit (FR-020, SC-04).
- Journey-specific seat inventory, capped at 100 seats (FR-011, SC-05).
- Whole-journey seat occupancy; no segment reuse (AS-04).
- No double booking, including concurrent requests (FR-021, FR-022, NFR-001).
- Fare is snapshotted at reservation and never recalculated (FR-023).
- Holds expire automatically; expiry never releases a paid seat (FR-024, FR-025, FR-036, NFR-008).
- Confirmation only from a verified, matched provider notification (FR-031–FR-034, FR-050, NFR-002).
- Duplicate notifications must not duplicate state changes or emails (FR-034, NFR-007).
- Email delivery is a notification, not the source of truth (FR-038–FR-042).
- No cancellation or refund states are modelled (FR-027, FR-046, FR-045).

---

## 2. Entity–relationship diagram

```mermaid
erDiagram
    USERS ||--o{ JOURNEYS : creates
    USERS ||--o{ BOOKINGS : owns
    JOURNEYS ||--o{ SEATS : contains
    JOURNEYS ||--o{ BOOKINGS : "reserved on"
    SEATS ||--o{ BOOKINGS : "held by active booking"
    BOOKINGS ||--o| PAYMENTS : "paid by"
    BOOKINGS ||--o{ EMAIL_EVENTS : generates
    PAYMENTS ||--o{ PAYMENT_NOTIFICATIONS : "verified by"
    USERS ||--o{ IDEMPOTENCY_KEYS : uses
    USERS ||--o{ AUDIT_EVENTS : performs

    USERS {
        ObjectId _id PK
        string email UK
        string passwordHash
        string role
        datetime createdAt
        datetime updatedAt
    }

    JOURNEYS {
        ObjectId _id PK
        string code
        string travelDate
        string origin
        string destination
        datetime departureAt
        datetime arrivalAt
        long fareMinor
        string currency
        int seatCapacity
        boolean active
        ObjectId createdBy FK
        datetime createdAt
        datetime updatedAt
    }

    SEATS {
        ObjectId _id PK
        ObjectId journeyId FK
        int seatNumber
        string status
        ObjectId heldByBookingId FK
        datetime holdExpiresAt
        int version
        datetime updatedAt
    }

    BOOKINGS {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId journeyId FK
        int seatNumber
        string passengerName
        string passengerEmail
        string status
        long amountMinor
        string currency
        datetime reservedAt
        datetime expiresAt
        datetime confirmedAt
        int version
        datetime createdAt
        datetime updatedAt
    }

    PAYMENTS {
        ObjectId _id PK
        ObjectId bookingId FK
        string providerPaymentId
        long amountMinor
        string currency
        string status
        datetime createdAt
        datetime updatedAt
    }

    PAYMENT_NOTIFICATIONS {
        string _id PK
        string providerPaymentId
        ObjectId bookingId FK
        string type
        string outcome
        boolean reviewRequired
        datetime processedAt
    }

    EMAIL_EVENTS {
        ObjectId _id PK
        ObjectId bookingId FK
        string kind
        string recipient
        string status
        int attempts
        datetime createdAt
        datetime sentAt
    }

    IDEMPOTENCY_KEYS {
        ObjectId _id PK
        string key
        ObjectId userId FK
        string endpoint
        string requestHash
        object response
        datetime createdAt
    }

    AUDIT_EVENTS {
        ObjectId _id PK
        string actorType
        ObjectId actorUserId FK
        string action
        string targetType
        string targetId
        object detail
        datetime at
    }
```

Notes on the diagram:
- `SEATS ||--o{ BOOKINGS` shows that a seat may have many historical bookings; only
  **one active booking at a time** is permitted, enforced by the partial unique index in §5.
- Composite unique keys (for example `{code, travelDate}` and `{key, userId, endpoint}`)
  are described in §5 because ER diagrams cannot express them directly.

---

## 3. Collections and fields

### 3.1 `users`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `_id` | ObjectId | yes | Primary key. |
| `email` | string | yes | Unique; normalised lowercase; login identity. |
| `passwordHash` | string | yes | Hash only; never plaintext. |
| `role` | enum | yes | `passenger` \| `operator` \| `admin`; system-assigned. |
| `createdAt`, `updatedAt` | datetime | yes | Audit timestamps. |

Purpose: accounts and role assignment (FR-001–FR-004, FR-008). With BetterAuth
(ADR-0009), any user/session table mapping must preserve these approved fields and keep
role system-assigned; the exact adapter mapping is **TBD**.

### 3.2 `journeys`

A journey document is **one dated occurrence** of a service. A service running on
another date is a separate journey with the same `code` and a different `travelDate`.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `_id` | ObjectId | yes | Primary key. |
| `code` | string | yes | Service code; unique together with `travelDate`. |
| `travelDate` | string | yes | Normalised `YYYY-MM-DD`; part of search key. |
| `origin`, `destination` | string | yes | Search fields; single-leg only. |
| `departureAt`, `arrivalAt` | datetime | yes | Schedule. |
| `fareMinor` | long | yes | Integer minor units; source for booking fare. |
| `currency` | string | yes | Single currency per journey; accepted values **TBD**. |
| `seatCapacity` | int | yes | 1–100 inclusive (FR-011). |
| `active` | boolean | yes | Inactive journeys excluded from search (FR-013). |
| `createdBy` | ObjectId | yes | Staff user reference (FR-010). |
| `createdAt`, `updatedAt` | datetime | yes | Audit timestamps. |

Purpose: journey management and search (FR-010–FR-017).

### 3.3 `seats`

One document per journey and seat number. This is the **journey-specific seat inventory**.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `_id` | ObjectId | yes | Primary key. |
| `journeyId` | ObjectId | yes | Reference to `journeys`. |
| `seatNumber` | int | yes | 1–100; unique within a journey. |
| `status` | enum | yes | `AVAILABLE` \| `HELD` \| `CONFIRMED`. |
| `heldByBookingId` | ObjectId | no | Present when `HELD` or `CONFIRMED`; null when `AVAILABLE`. |
| `holdExpiresAt` | datetime | no | Present while `HELD`; derived from `HOLD_MINUTES` (**TBD value**). |
| `version` | int | yes | Compare-and-set token; incremented on every state change. |
| `updatedAt` | datetime | yes | Last change time. |

Purpose: exclusive seat allocation and availability (FR-018–FR-022, FR-025, NFR-001).

Availability is derived from `seats.status` at read time (FR-018). A `HELD` seat whose
`holdExpiresAt` has passed still counts as unavailable until the expiry sweep releases it;
this is conservative — it never overstates availability. Reclaiming an expired hold is
specified in §7.1.

### 3.4 `bookings`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `_id` | ObjectId | yes | Primary key. |
| `userId` | ObjectId | yes | Owner from verified identity (FR-005, FR-006). |
| `journeyId` | ObjectId | yes | Reference to `journeys`. |
| `seatNumber` | int | yes | Exactly one seat per booking (FR-020). |
| `passengerName` | string | yes | Snapshotted passenger detail. |
| `passengerEmail` | string | yes | Email recipient (FR-040); snapshotted at booking. |
| `status` | enum | yes | `RESERVED` \| `PAYMENT_FAILED` \| `CONFIRMED` \| `EXPIRED`; no cancelled/refund state (FR-045). |
| `amountMinor` | long | yes | Snapshot of `journeys.fareMinor` at reservation (FR-023). |
| `currency` | string | yes | Snapshot of journey currency. |
| `reservedAt` | datetime | yes | Hold start. |
| `expiresAt` | datetime | yes | `reservedAt + HOLD_MINUTES` (**TBD value**). |
| `confirmedAt` | datetime | no | Set only when `CONFIRMED`. |
| `version` | int | yes | Compare-and-set token for state transitions. |
| `createdAt`, `updatedAt` | datetime | yes | Audit timestamps. |

Purpose: booking lifecycle, ownership and visibility (FR-019–FR-027, FR-043–FR-048, FR-052).

`passengerName` and `passengerEmail` are client-supplied values snapshotted at reservation
(`docs/07-api-spec.yaml`, `CreateBookingRequest`). SRS AS-02 states that the passenger is the
account holder, but the approved `users` model has no name field. Whether these values must
be derived from, or validated against, the authenticated account is **TBD** and blocks final
ownership/PII design.

### 3.5 `payments`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `_id` | ObjectId | yes | Primary key. |
| `bookingId` | ObjectId | yes | Unique; one payment record per booking. |
| `providerPaymentId` | string | no | Provider reference; sparse unique; set after provider session creation (**mechanics TBD**). |
| `amountMinor` | long | yes | Must equal `bookings.amountMinor`. |
| `currency` | string | yes | Must equal `bookings.currency`. |
| `status` | enum | yes | `REQUIRES_PAYMENT` \| `SUCCEEDED` \| `FAILED` \| `CANCELED`. |
| `createdAt`, `updatedAt` | datetime | yes | Audit timestamps. |

Purpose: payment records and amount verification (FR-028–FR-035, FR-049, FR-050).

`CANCELED` is a provider notification outcome only. It does not introduce a cancellation or
refund operation and does not change a booking state directly; the booking stays unpaid until
expiry. Its exact notification semantics are **TBD** (D-11). No `CANCELLED` or `REFUNDED`
booking/payment state is added.

### 3.6 `processedPaymentNotifications`

Idempotency ledger for provider notifications.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `_id` | string | yes | Provider notification id; uniqueness is the dedupe guard. |
| `providerPaymentId` | string | yes | Payment reference used for matching. |
| `bookingId` | ObjectId | yes | Related booking. |
| `type` | string | yes | Notification type; no vendor-specific semantics assumed. |
| `outcome` | enum | yes | `CONFIRMED` \| `RECORDED_FAILURE` \| `IGNORED_DUPLICATE` \| `IGNORED_MISMATCH` \| `IGNORED_TERMINAL` \| `FLAGGED_LATE_SUCCESS`. |
| `reviewRequired` | boolean | yes | True only for `FLAGGED_LATE_SUCCESS` (FR-051). |
| `processedAt` | datetime | yes | Processing time. |

Purpose: duplicate notification handling (FR-034, NFR-007) and the approved late-success
flag (FR-051). Verification must precede ledger insertion; unverified notifications are
never recorded (§7.3). The `outcome` values are internal design detail (AS-07), not new
business states.

### 3.7 `emailEvents`

Record of the two approved email events.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `_id` | ObjectId | yes | Primary key. |
| `bookingId` | ObjectId | yes | Related booking. |
| `kind` | enum | yes | `RESERVATION` \| `CONFIRMATION`; exactly two kinds in MVP. |
| `recipient` | string | yes | Equals `bookings.passengerEmail`. |
| `status` | enum | yes | `PENDING` \| `SENT` \| `FAILED`. |
| `attempts` | int | yes | Delivery attempts; starts at 0. |
| `createdAt` | datetime | yes | Event creation. |
| `sentAt` | datetime | no | Set when `SENT`. |

Purpose: exactly one email per approved trigger, idempotent under duplicate notifications,
with failures observable (FR-038–FR-042, FR-034, NFR-013).

There is no retry queue or outbox in the MVP (ADR-0006). Failed deliveries keep status
`FAILED` with an attempt count for observability; a retry policy is **TBD** and no staff
email-status endpoint exists (SRS §8.3).

### 3.8 `idempotencyKeys`

Client-command deduplication (proposed mechanism for NFR-007; not a new requirement).

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `_id` | ObjectId | yes | Primary key. |
| `key` | string | yes | Client-supplied idempotency key. |
| `userId` | ObjectId | yes | Caller identity. |
| `endpoint` | string | yes | Logical command name, e.g. `reserve`, `initiatePayment`. |
| `requestHash` | string | yes | Hash of canonical request; mismatch is a conflict. |
| `response` | object | no | Cached response for safe replay. |
| `createdAt` | datetime | yes | Creation time. |

### 3.9 `auditEvents`

Minimal staff-action/observability log (supports NFR-013; not a business rule change).

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `_id` | ObjectId | yes | Primary key. |
| `actorType` | enum | yes | `USER` \| `SYSTEM` \| `PROVIDER`; system actors include the expiry sweep. |
| `actorUserId` | ObjectId | no | Present when `actorType = USER`; absent for system/provider actors. |
| `action` | string | yes | e.g. `journey.create`, `role.change`, `payment.lateSuccessFlagged`. |
| `targetType`, `targetId` | string | yes | Affected entity. |
| `detail` | object | no | Non-PII metadata only. |
| `at` | datetime | yes | Event time. |

---

## 4. Relationships

| Relationship | Cardinality | Enforced by |
| --- | --- | --- |
| `users` → `journeys` (`createdBy`) | 1 : many | `journeys.createdBy` reference; staff role check in service layer. |
| `users` → `bookings` (`userId`) | 1 : many | `bookings.userId` reference; ownership scoping in every query. |
| `journeys` → `seats` | 1 : 1..100 | `seats.journeyId`; count equals `seatCapacity`. |
| `journeys` → `bookings` | 1 : many | `bookings.journeyId`. |
| `seats` → `bookings` | 1 : at most 1 **active**, many historical | `heldByBookingId` plus partial unique index. |
| `bookings` → `payments` | 1 : 0..1 | `payments.bookingId` unique. |
| `bookings` → `emailEvents` | 1 : 0..2 | Unique compound index on `{bookingId, kind}`. |
| `payments` → `processedPaymentNotifications` | 1 : many | Provider reference; ledger dedupe on `_id`. |
| `users` → `idempotencyKeys` / `auditEvents` | 1 : many | User references. |

No journey deletion operation exists in the MVP (FR-014), and bookings are never
deleted. No foreign-key cascades are defined.

---

## 5. Indexes and constraints

### 5.1 Indexes

| Collection | Index | Type | Purpose |
| --- | --- | --- | --- |
| `users` | `{ email: 1 }` | unique | Login identity; FR-002. |
| `journeys` | `{ code: 1, travelDate: 1 }` | unique | Identifies a dated service occurrence. |
| `journeys` | `{ origin: 1, destination: 1, travelDate: 1, active: 1 }` | compound | Search (FR-015, FR-013). |
| `journeys` | `{ departureAt: 1 }` | compound/single | Schedule ordering. |
| `journeys` | `{ createdBy: 1 }` | single | Staff-created journeys. |
| `seats` | `{ journeyId: 1, seatNumber: 1 }` | unique | One inventory doc per journey seat. |
| `seats` | `{ journeyId: 1, status: 1 }` | compound | Availability counts (FR-018). |
| `seats` | `{ journeyId: 1, status: 1, holdExpiresAt: 1 }` | compound | Expiry lookup. |
| `bookings` | `{ journeyId: 1, seatNumber: 1 }` partial where `status ∈ {RESERVED, PAYMENT_FAILED, CONFIRMED}` | unique | **Backstop against double booking** (FR-021, FR-022). |
| `bookings` | `{ userId: 1, status: 1, createdAt: -1 }` | compound | Owner listings (FR-043). |
| `bookings` | `{ status: 1, expiresAt: 1 }` | compound | Expiry sweep (FR-024, FR-025). |
| `bookings` | `{ journeyId: 1, seatNumber: 1, status: 1 }` | compound | Staff lookup of journey bookings. |
| `payments` | `{ bookingId: 1 }` | unique | One payment per booking. |
| `payments` | `{ providerPaymentId: 1 }` | sparse unique | Provider reference dedupe; vendor mechanics TBD. |
| `processedPaymentNotifications` | `{ _id: 1 }` | unique | Notification idempotency (FR-034). |
| `processedPaymentNotifications` | `{ providerPaymentId: 1 }`, `{ bookingId: 1 }` | single | Notification lookup. |
| `emailEvents` | `{ bookingId: 1, kind: 1 }` | unique | One reservation + one confirmation email only. |
| `emailEvents` | `{ status: 1, createdAt: 1 }` | compound | Failed/pending delivery monitoring. |
| `idempotencyKeys` | `{ key: 1, userId: 1, endpoint: 1 }` | unique | Replay protection. |
| `auditEvents` | `{ actorUserId: 1, at: -1 }`, `{ targetType: 1, targetId: 1, at: -1 }` | compound | Staff-action trace. |

The partial unique index on `bookings` uses a partial filter expression with `$in`;
MongoDB supports this. It is a **backstop**, not the primary concurrency mechanism.

### 5.2 Structural constraints

| Entity | Constraint |
| --- | --- |
| `users` | `email` unique and normalised; `role` in allowed enum; `passwordHash` non-empty. |
| `journeys` | `seatCapacity` between 1 and 100; `fareMinor ≥ 0`; `active` boolean; `{code, travelDate}` unique. Origin/destination and time-order validation are **TBD** in SRS §9. |
| `seats` | `seatNumber` between 1 and 100; `status` enum; `HELD`/`CONFIRMED` require `heldByBookingId`; `AVAILABLE` forbids it; `HELD` requires `holdExpiresAt`; `version ≥ 0`. |
| `bookings` | `status` in four approved states only; no `CANCELLED`/`REFUND`; `amountMinor ≥ 0`; `expiresAt > reservedAt`; `confirmedAt` only when `CONFIRMED`; `version ≥ 0`. |
| `payments` | `amountMinor` and `currency` equal the booking's snapshot; status enum. |
| `processedPaymentNotifications` | `_id` unique; only inserted after verification; `outcome` in the approved internal enum; `reviewRequired` true only for `FLAGGED_LATE_SUCCESS`. |
| `auditEvents` | `actorType` in allowed enum; `actorUserId` present iff `actorType = USER`. |
| `emailEvents` | at most one event per `{bookingId, kind}`; `recipient` equals booking passenger email. |
| `idempotencyKeys` | unique composite; same key + different `requestHash` is a conflict. |

### 5.3 Validation layers

1. **API boundary** — every request and provider payload is validated before any service call (NFR-003).
2. **Service layer** — authority decisions: identity, role, ownership, fare, payment truth (NFR-004).
3. **Database** — schema validation, required fields, enums, unique/partial indexes as last line of defence.
4. Client-supplied role, status, amount, owner id or payment result is never accepted (FR-030, FR-032, FR-005).

---

## 6. Overlapping route segments

This is explicitly addressed because seat allocation is the highest-risk area.

- Approved scope is **single-leg origin → destination** with no intermediate stops (AS-01).
- Seat inventory is **whole-journey**: a seat document is `AVAILABLE`, `HELD` or
  `CONFIRMED` for the entire journey (AS-04). There are no segment entities and no
  per-segment booking rows.
- Therefore two bookings cannot occupy the same seat on overlapping parts of a route:
  whichever booking first sets the seat to `HELD` or `CONFIRMED` owns it for the whole
  journey; the other request fails (FR-021, FR-022).
- Two journeys with the same service `code` but different `travelDate` are separate
  documents with separate seat inventories; they do not conflict.
- If a future requirement allows boarding/alighting at intermediate stations, this
  design cannot support it. It would require new `journeySegments`/`seatSegmentAllocations`
  entities, revised allocation rules and a new approved scope decision. It is **not** included here.

---

## 7. Concurrency and transaction boundaries

External provider calls are **never** inside a database transaction.

### 7.1 Reservation (create hold)

Atomic transaction `T1`:
1. Check idempotency key; if replayed, return cached response.
2. Atomically update the seat with a filter requiring `journeyId`, `seatNumber`,
   `status = AVAILABLE` (or an expired hold) and expected `version`; set
   `HELD`, `heldByBookingId`, `holdExpiresAt`, increment `version`.
3. Insert the `bookings` document with `RESERVED`, fare snapshot, `expiresAt`.
4. Insert the `RESERVATION` `emailEvents` document as `PENDING`.
5. Commit. Any failure aborts all changes.

When an expired hold is reclaimed, the stale booking must be transitioned to `EXPIRED` in
the **same transaction** before the seat is reassigned; otherwise the partial unique index
in §5.1 would reject the new active booking. A verified success already recorded for the
stale booking must follow the confirmation path (FR-036), not the reclaim path.

After commit, send the email and update `emailEvents.status`. The partial unique
index backstop prevents a second active booking if the service-layer guard is bypassed.

### 7.2 Payment initiation

1. Verify caller owns an unpaid booking (FR-049).
2. Insert/update `payments` with `REQUIRES_PAYMENT` and the booking's amount.
3. Call the payment provider **outside** the transaction (mechanics TBD).
4. Store `providerPaymentId` on success; mark `FAILED` on failure.

No booking state change occurs here; confirmation still requires a verified notification.

### 7.3 Payment notification processing

Atomic transaction `T3`:
1. Verify notification origin and signature against the raw payload. Unverified
   notifications are ignored and are **not** inserted into the ledger (§3.6, FR-033).
2. Insert the provider notification id into `processedPaymentNotifications` with its
   `outcome`; if it already exists, acknowledge with `IGNORED_DUPLICATE` and skip (FR-034).
3. Match `providerPaymentId` and amount against the stored `payments`; mismatches are
   recorded as `IGNORED_MISMATCH` and cause no state change (FR-050).
4. **Verified success:** if the booking is unpaid, compare-and-set it to `CONFIRMED` using
   expected status and `version`, set `confirmedAt`, increment `version`, set
   `payments.status = SUCCEEDED`, set the seat to `CONFIRMED` with matching
   `heldByBookingId`, insert the `CONFIRMATION` email event as `PENDING`, and record
   `outcome = CONFIRMED`. A recorded success prevails over later failures (FR-054).
5. **Verified failure (`FAILED`, or `CANCELED` pending D-11):** if the booking is still
   `RESERVED`, compare-and-set it to `PAYMENT_FAILED` and increment `version`; the seat
   remains `HELD` (BR-PAY-06). Set the payment status accordingly and record
   `outcome = RECORDED_FAILURE`. No retry is offered (BR-PAY-09).
6. **Terminal booking:** if the booking is `CONFIRMED` or `EXPIRED`, make no state change.
   Record `outcome = IGNORED_TERMINAL`, except that a success arriving after `EXPIRED` is
   recorded as `FLAGGED_LATE_SUCCESS` with `reviewRequired = true` and a system/provider
   audit event, with no automatic refund (FR-051).
7. Commit.

After commit, send the email and update its event status.

### 7.4 Expiry sweep

For each unpaid booking with `expiresAt <= now`, in its own transaction:
1. Check the stored verified payment status (no provider query is assumed).
2. If success is already recorded, follow the confirmation path above (FR-036).
3. Otherwise compare-and-set booking to `EXPIRED`, increment `version`, and release the
   seat only if `heldByBookingId` matches the booking.
4. Commit. The job is idempotent and safe to re-run (NFR-007, NFR-008).

All state-changing updates include expected status + `version` in the filter; a zero
modified count means another writer won and the operation is retried or treated as a conflict.

### 7.5 Journey capacity changes

Increasing `seatCapacity` requires creating the additional `seats` documents in the same
transaction as the journey update. A reduction must not drop below the seats already `HELD`
or `CONFIRMED`; BR-JM-09 is a **[P]** proposal, not an approved rule, so the reduction floor
and exact procedure are **TBD** (SRS §9, D-13). No capacity change may invalidate an existing
booking or alter a snapshotted fare (FR-023, FR-052).

---

## 8. Relationships to requirements

| Requirement area | Schema support |
| --- | --- |
| FR-001–FR-009, FR-047 | `users`, role enum, unique email, ownership fields. |
| FR-010–FR-014 | `journeys`, `createdBy`, `active`; no deletion in MVP. |
| FR-015–FR-018 | Journey search index; `seats.status` derived availability. |
| FR-019–FR-027, FR-052 | `bookings` states, fare snapshot, partial unique index, expiry fields. |
| FR-028–FR-037, FR-049–FR-051, FR-054 | `payments`, notification ledger, amount matching, no refund state. |
| FR-038–FR-042 | `emailEvents` with per-kind uniqueness and failure status. |
| FR-043–FR-045 | Owner/staff query indexes; limited status enum. |
| NFR-001, NFR-015 | Atomic seat update, transactions, versioned compare-and-set. |
| NFR-007, NFR-008 | Notification ledger, idempotent sweep, paid-seat protection. |
| NFR-013 | `auditEvents`, email/payment failure states. |

---

## 9. TBD items affecting this design

1. `HOLD_MINUTES` value and therefore `holdExpiresAt` / `expiresAt` duration.
2. Accepted `currency` values.
3. Journey validation details: origin ≠ destination, departure before arrival, past journeys.
4. Atomic journey capacity-update procedure and reduction floor.
5. Time-zone handling for `travelDate` and stored datetimes.
6. SSLCommerz integration mechanics (`providerPaymentId` format, notification id, verification).
7. BetterAuth user/session schema mapping and JWT lifetime.
8. Session renewal/refresh and data lifecycle after the showcase.
9. Passenger identity source for `passengerName`/`passengerEmail` versus AS-02 account holder.
10. Atomic capacity-change procedure and reduction floor (BR-JM-09 is unapproved).
11. Manual-review representation for FR-051 and whether a staff review view is required.
12. Payment `CANCELED` notification semantics (no cancellation/refund operation is added).
13. Email delivery retry policy; MVP provides observability only.

---

*End of database design. No application code has been written and no SRS requirement
or business rule has been changed.*
