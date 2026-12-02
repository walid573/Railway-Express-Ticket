# Railway Express Tickets — Business Rules and Role-Permission Matrix

| Field | Value |
| --- | --- |
| Document | `03-business-rules.md` |
| Basis | Approved `docs/01-overview.md` and `docs/02-requirements.md` |
| Status | Approved baseline |
| Date | 2026-11-30 |
| Scope | Business rules only — **no technology selection, no code** |

> Rules are labelled **[A]** when inherited from the approved documents, and
> **[P]** when proposed to close a gap. A **[P]** rule is **not approved** and must
> be confirmed before design. Where the approved scope excludes a feature
> (cancellations, refunds, waitlist), this document records the *no-operation*
> rule rather than inventing a policy that conflicts with the approved scope.

---

## 1. Definitions used by the rules

| Term | Definition |
| --- | --- |
| **Journey / trip** | One scheduled train service on one travel date. Seat inventory is scoped to this occurrence. |
| **Seat** | A numbered place, 1–100, on a journey. All seats are equivalent. |
| **Seat state** | `AVAILABLE`, `HELD`, or `CONFIRMED`. |
| **Hold** | A temporary exclusive claim on a seat, created when a reservation is made, lasting `HOLD_MINUTES` (value not yet decided). |
| **Booking** | One passenger, one seat, one journey. One booking = one ticket. |
| **Booking state** | `RESERVED`, `PAYMENT_FAILED`, `CONFIRMED`, `EXPIRED`. Terminal states: `CONFIRMED`, `EXPIRED`. |
| **Confirmation** | Booking state `CONFIRMED`, reached only from a validated payment success notification. |
| **Booking fare** | Fare copied onto the booking at reservation time; immutable afterwards. |
| **Availability** | Count of seats in state `AVAILABLE` for a journey. |
| **Owner** | The user whose identity is recorded on the booking. |

---

## 2. Role-permission matrix

Legend: ✅ allowed · ❌ denied · — not applicable / no feature.
"Own" means the record must be owned by the authenticated user.
"All" means visible across all users. Staff capabilities are granted by role,
never by client-supplied data.

| Operation | Unauthenticated | Passenger | Operator | Admin | Basis |
| --- | --- | --- | --- | --- | --- |
| Register as passenger | ✅ | — | — | — | FR-01 |
| Log in | ✅ | — | — | — | FR-03 |
| Search trips / view availability | ✅¹ | ✅ | ✅ | ✅ | FR-15, FR-16 |
| Create reservation (one seat) | ❌ | ✅ | ✅² | ✅² | FR-19; §2 roles |
| View own bookings | ❌ | ✅ (own) | ✅ (own) | ✅ (own) | FR-06, FR-43 |
| View all bookings | ❌ | ❌ | ✅ (all) | ✅ (all) | FR-07, FR-44 |
| Initiate payment for own booking | ❌ | ✅ (own) | ✅ (own) | ✅ (own) | FR-28–30 |
| Receive reservation / confirmation email | — | ✅ | ✅ | ✅ | FR-38–40 |
| Create trip | ❌ | ❌ | ✅ | ✅ | FR-10, §2 |
| Update trip (schedule, fare, seats, active) | ❌ | ❌ | ✅ | ✅ | FR-12 |
| Delete trip | ❌ | ❌ | ❌ | ❌ | FR-014: no deletion in MVP |
| Delete trip with bookings | ❌ | ❌ | ❌ | ❌ | FR-14 |
| List users | ❌ | ❌ | ❌ | ✅ | FR-08 |
| Change user role | ❌ | ❌ | ❌ | ✅ | FR-08 |
| Cancel a booking | ❌ | ❌ | ❌ | ❌ | FR-27; BR-CAN-01 |
| Refund a payment | ❌ | ❌ | ❌ | ❌ | Out of scope; BR-REF-01 |
| Join waitlist | ❌ | ❌ | ❌ | ❌ | FR-26 |
| Change own role | — | — | ❌ | ❌ | BR-ADM-06 |

¹ Search may be public, but reservation requires authentication (FR-19). If search
must be authenticated for the showcase, that is a scope change requiring approval.
² Operators/admins inherit passenger abilities per §2 of the requirements.

Permission rules:
- **BR-PERM-01 [A]** A user's role is system-assigned; no request may supply or change it except via the admin role-change operation.
- **BR-PERM-02 [A]** Ownership (`owner = authenticated user`) is checked for every booking read/write; a foreign or nonexistent booking is refused without revealing whether it exists (FR-06, FR-09).
- **BR-PERM-03 [A]** Staff accounts are seeded; there is no self-registration for operator/admin (FR-04, §2).
- **BR-PERM-04 [A]** Role/ownership checks are server-side (NFR-04).

---

## 3. Journey management rules

| ID | Rule | Basis |
| --- | --- | --- |
| **BR-JM-01 [A]** | A journey has origin, destination, departure, arrival, fare, seat count and an active flag. | FR-10, FR-12, FR-13 |
| **BR-JM-02 [P]** | Origin and destination must be non-empty and different. | Validation, NFR-03 |
| **BR-JM-03 [A]** | Seat count must be between 1 and 100 inclusive; a higher value is refused. | FR-11 |
| **BR-JM-04 [P]** | Departure must be before arrival. | Domain consistency; not in approved docs |
| **BR-JM-05 [P]** | Fare must be a non-negative amount in a single currency; currency handling is undefined in the requirements. | FR-10, open question |
| **BR-JM-06 [A]** | An inactive journey is excluded from passenger search results. | FR-13 |
| **BR-JM-07 [A]** | Deactivating a journey does not alter existing bookings. | FR-13, FR-23 |
| **BR-JM-08 [A]** | Changing a journey's fare does not change the fare of any existing booking. | FR-23 |
| **BR-JM-09 [P]** | Seat count cannot be reduced below the number of seats already held or confirmed for that journey. | Prevents invalid inventory |
| **BR-JM-10 [A]** | No journey deletion operation exists in the MVP. | FR-014 |
| **BR-JM-11 [P]** | Journeys in the past are not searchable. | Common-sense rule; requires approval |

---

## 4. Seat allocation rules

| ID | Rule | Basis |
| --- | --- | --- |
| **BR-SA-01 [A]** | A seat is exactly one of `AVAILABLE`, `HELD`, `CONFIRMED`. | §1, FR-18 |
| **BR-SA-02 [A]** | A `HELD` or `CONFIRMED` seat cannot be held or confirmed for another booking. | FR-21, NFR-01 |
| **BR-SA-03 [A]** | Two concurrent requests for the same seat produce at most one successful reservation. | FR-22 |
| **BR-SA-04 [A]** | Availability is derived from current seat states, not a stored counter. | FR-18 |
| **BR-SA-05 [A]** | A fully booked journey produces a reservation failure; no waitlist entry is created. | FR-26 |
| **BR-SA-06 [A]** | The only approved release of a held seat is reservation expiry with no successful payment (no cancellation exists). | FR-25, FR-27 |
| **BR-SA-07 [A]** | A seat is released only if the releasing booking is the one holding it. | NFR-01, NFR-08 |
| **BR-SA-08 [A]** | A `CONFIRMED` seat is never released by expiry. | FR-36, NFR-08 |
| **BR-SA-09 [A]** | A journey never exceeds 100 seats and is never overbooked. | FR-11, NFR-01 |
| **BR-SA-10 [A]** | Seat inventory is whole-journey; a seat is not resold to a later passenger after an earlier passenger alights. | AS-04 |
| **BR-SA-11 [A]** | There are no seat classes or seat types; all seats are equivalent. | Approved overview |
| **BR-SA-12 [A]** | No per-person ticket limit is applied; a passenger may hold multiple seats across bookings. | FR-20, AS-08 |
| **BR-SA-13 [P]** | A reservation targets one identified seat. Whether the passenger selects the seat or the system assigns the next available seat is **unresolved**. | Requirements do not specify |

---

## 5. Booking lifecycle rules

### 5.1 State transitions

| From | To | Trigger | Actor | Guards | Effects |
| --- | --- | --- | --- | --- | --- |
| — | `RESERVED` | Reserve an available seat | Passenger (or staff with passenger rights) | Seat `AVAILABLE`; journey active; authenticated; ≤100 seats | Seat → `HELD`; booking created with fare and expiry; first email sent |
| `RESERVED` | `PAYMENT_FAILED` | Verified failed payment notification | Payment provider | Booking still `RESERVED` | Status updated; seat remains `HELD` |
| `RESERVED` | `CONFIRMED` | Verified successful payment notification | Payment provider | Notification authentic; amount matches booking fare; booking not expired | Seat → `CONFIRMED`; second email sent |
| `PAYMENT_FAILED` | `CONFIRMED` | — | — | Not supported in MVP (no retry) | No transition |
| `RESERVED` / `PAYMENT_FAILED` | `EXPIRED` | Hold elapsed | System expiry process | No validated successful payment exists | Seat → `AVAILABLE`; booking terminal |
| `RESERVED` | `CONFIRMED` | Expiry check finds an already-successful payment | System expiry process | Validated success exists | Confirm instead of expiring (FR-36) |
| `CONFIRMED` | any | — | — | Terminal | No transition |
| `EXPIRED` | any | — | — | Terminal | No transition |

### 5.2 Rules

| ID | Rule | Basis |
| --- | --- | --- |
| **BR-BL-01 [A]** | A booking contains exactly one seat and one passenger. | FR-19, FR-20 |
| **BR-BL-02 [A]** | The booking fare is fixed at reservation time and is never recalculated. | FR-23, BR-JM-08 |
| **BR-BL-03 [A]** | Every booking has an owner; only the owner and authorised staff may view it. | FR-06, FR-07, FR-44 |
| **BR-BL-04 [A]** | Hold duration is a configurable value; the numeric value is not yet decided. | FR-24 |
| **BR-BL-05 [A]** | Only the system may move a booking to `CONFIRMED`, and only from a validated payment notification. | FR-31, FR-32, NFR-02 |
| **BR-BL-06 [A]** | Duplicate or repeated events do not create duplicate bookings, state changes or emails. | FR-34, NFR-07 |
| **BR-BL-07 [A]** | There is no `CANCELLED` state and no cancellation transition. | FR-27 |
| **BR-BL-08 [A]** | The first email is sent at reservation; the second at confirmation. Email delivery failure must not change booking state. | FR-38, FR-39, FR-42 |
| **BR-BL-09 [P]** | Status names are internal design detail, not approved business vocabulary. | AS-07 |

---

## 6. Payment rules

| ID | Rule | Basis |
| --- | --- | --- |
| **BR-PAY-01 [A]** | All payments are test-mode only; no real funds are moved. | FR-29 |
| **BR-PAY-02 [A]** | Payment is required immediately to confirm a reservation. | FR-28 |
| **BR-PAY-03 [A]** | The amount is determined by the system from the booking fare; a client-supplied amount is never accepted. | FR-30, NFR-04 |
| **BR-PAY-04 [A]** | A client assertion of success never confirms a booking. | FR-32 |
| **BR-PAY-05 [A]** | Payment notifications are accepted only after verification that they originated from the payment provider. | FR-33 |
| **BR-PAY-06 [A]** | A failed payment results in `PAYMENT_FAILED`; the seat remains held until expiry. | FR-35 |
| **BR-PAY-07 [A]** | If a validated success exists when expiry is evaluated, the booking is confirmed rather than expired. | FR-36 |
| **BR-PAY-08 [A]** | A success notification received *after* the booking is `EXPIRED` must not auto-confirm; it is recorded and flagged for manual review. **No automatic refund exists.** This resolves FR-037 via FR-051. | FR-051 |
| **BR-PAY-09 [A]** | Payment retry after `PAYMENT_FAILED` is not supported in MVP; the booking expires. | SRS §8.3; FR-049 |
| **BR-PAY-10 [A]** | A reservation may have at most one successful payment accepted; duplicate/out-of-order notifications are deduplicated, a recorded success prevails over later failure, late success is flagged, and no automatic refund or credit is given. | FR-054, NFR-007 |

---

## 7. Cancellation rules

**Approved position: cancellation is not offered in the MVP.**

| ID | Rule | Basis |
| --- | --- | --- |
| **BR-CAN-01 [A]** | There is no cancellation operation for any role, including staff. | FR-27, overview §3.2 |
| **BR-CAN-02 [A]** | There is no `CANCELLED` booking state and no cancellation transition. | BR-BL-07 |
| **BR-CAN-03 [A]** | A held or confirmed seat is never released by a cancellation request; the only release is unpaid expiry. | BR-SA-06 |
| **BR-CAN-04 [A]** | A passenger who books the wrong date or journey has no self-service correction path. Once confirmed, the booking is final. | Consequence of BR-CAN-01 |
| **BR-CAN-05 [P]** | If cancellation is added later, the following must be defined and approved first: eligible states, time window, permitted actors, seat-release effect, payment effect, notification, and audit trail. | Scope change |

No cancellation fee, deadline, or eligibility rule is defined, because none was approved.

---

## 8. Refund rules

**Approved position: refunds are not offered in the MVP.**

| ID | Rule | Basis |
| --- | --- | --- |
| **BR-REF-01 [A]** | There is no refund operation, refund state, or refund workflow for any role. | Overview §3.2, FR-37 |
| **BR-REF-02 [A]** | Because all payments are test-mode, no real money is at risk in the MVP. | FR-29 |
| **BR-REF-03 [P]** | A payment that succeeds after expiry must not trigger an automatic refund; it is flagged for manual review (see BR-PAY-08). | FR-37 |
| **BR-REF-04 [P]** | Duplicate or unexpected payment success is recorded and flagged; no automatic credit is given. | BR-PAY-10 |
| **BR-REF-05 [P]** | If refunds are added later, triggers, eligibility, amount calculation, authorising role, audit and notifications must be defined and approved first. | Scope change |

No refund percentage, fee, or time limit is defined, because none was approved.

---

## 9. Administrative operation rules

| ID | Rule | Basis |
| --- | --- | --- |
| **BR-ADM-01 [A]** | Operators create, update and deactivate journeys, subject to §3 rules; no journey deletion exists. | FR-010–FR-014 |
| **BR-ADM-02 [A]** | Operators view all bookings read-only; they cannot change booking state by direct action. | FR-07, FR-44 |
| **BR-ADM-03 [A]** | Admins inherit all operator capabilities and may list users and change roles. | FR-08, §2 |
| **BR-ADM-04 [A]** | Operators cannot list users or change roles. | FR-07 |
| **BR-ADM-05 [P]** | A role change takes effect on the user's next authenticated request. | Design detail; requires approval |
| **BR-ADM-06 [A]** | An admin cannot change their own role or remove the last admin. | FR-008; SRS §8.3 |
| **BR-ADM-07 [A]** | Staff actions that affect journeys or bookings should be observable for demo diagnosis. | NFR-13 |
| **BR-ADM-08 [A]** | No destructive operation or deployment occurs without explicit approval. | NFR-14 |

---

## 10. Critical invariants

These must hold at all times. Violation is a correctness failure, not a cosmetic bug.

| ID | Invariant |
| --- | --- |
| **INV-01** | A seat is `HELD` or `CONFIRMED` for at most one booking, including under concurrent requests. |
| **INV-02** | A booking is `CONFIRMED` only after a validated successful payment notification from the payment provider. |
| **INV-03** | A client-supplied status, amount, owner or payment result is never used for an authority decision. |
| **INV-04** | A booking's fare is immutable after reservation. |
| **INV-05** | Only the owner and authorised staff can view a booking. |
| **INV-06** | A held seat is released only on expiry with no successful payment, and only by the booking that holds it. |
| **INV-07** | A confirmed seat is never released by expiry. |
| **INV-08** | A journey never has more than 100 seats and is never overbooked. |
| **INV-09** | Inactive journeys are not searchable. |
| **INV-10** | A journey with bookings is never deleted. |
| **INV-11** | Duplicate provider notifications cause no duplicate state change, payment record or email. |
| **INV-12** | No cancellation or refund operation exists in the MVP. |
| **INV-13** | `CONFIRMED` and `EXPIRED` are terminal booking states. |

---

## 11. Edge cases

| ID | Edge case | Handling |
| --- | --- | --- |
| **EC-01** | Two passengers reserve the same seat simultaneously | At most one succeeds (BR-SA-03, INV-01). |
| **EC-02** | Hold expires exactly as payment succeeds | If success is validated before expiry evaluation → confirm; otherwise expire and flag (BR-PAY-07, BR-PAY-08). |
| **EC-03** | Duplicate payment success notification | Idempotent: one state change, one email (BR-BL-06). |
| **EC-04** | Payment notification arrives out of order (failed after success) | A recorded success prevails; later failure ignored (FR-054). |
| **EC-05** | Success notification after booking expired | Approved (FR-051, BR-PAY-08): no auto-confirm, no refund; recorded and flagged for manual review. |
| **EC-06** | Payment fails, then passenger tries again | Not supported in MVP (BR-PAY-09); the booking stays unconfirmed and expires. |
| **EC-07** | Passenger books multiple tickets | Allowed; no per-person cap (BR-SA-12). |
| **EC-08** | Journey fully booked | Reservation fails; no waitlist (BR-SA-05). |
| **EC-09** | Operator reduces seat count below seats in use | Refused [P] (BR-JM-09). |
| **EC-10** | Operator changes fare after a booking exists | Existing booking keeps original fare (BR-JM-08). |
| **EC-11** | Operator deactivates a journey with bookings | Bookings unaffected; journey hidden from search (BR-JM-07). |
| **EC-12** | Journey deletion attempted | Refused for any journey; no delete operation (BR-JM-10). |
| **EC-13** | Passenger requests a foreign or nonexistent booking | Refused without revealing existence (BR-PERM-02). |
| **EC-14** | Email delivery fails | Booking state unaffected; failure observable (BR-BL-08, NFR-13). |
| **EC-15** | Invalid search inputs | Validation error, well-formed empty or rejected result (FR-17). |
| **EC-16** | Duplicate registration email | Refused (FR-02). |
| **EC-17** | Booking for a past journey | Undefined [P] (BR-JM-11). |
| **EC-18** | Travel date across time zones | Undefined — no approved rule. |
| **EC-19** | Admin changes own role / removes last admin | Forbidden (FR-008, BR-ADM-06); refused without changing any role. |
| **EC-20** | Seat already held by an expired booking | Expiry releases it before reuse (BR-SA-06, BR-SA-07). |
| **EC-21** | Multiple successful payments for one booking | No automatic refund; flagged [P] (BR-PAY-10). |
| **EC-22** | Operator/admin acts on a booking they do not own | Allowed to view all; cannot change booking state directly (BR-ADM-02). |

---

## 12. Rules requiring approval before design

1. **Hold duration** (`HOLD_MINUTES`) value (FR-024).
2. **Seat selection method** — passenger-chosen vs system-assigned (BR-SA-13).
3. **Journey validation details** — origin≠destination, departure/arrival order, past journeys, currency (BR-JM-02, 04, 05, 11).
4. **Seat-count reduction floor and capacity-update procedure** (BR-JM-09).
5. **Whether search requires authentication** (matrix note ¹).
6. **Time-zone handling for travel date** (EC-18).
7. **Whether any cancellation/refund scope change is desired** — this would require revising the approved overview and requirements first.

Resolved by approval and recorded in SRS §8.3: late success after expiry (FR-051),
no payment retry (BR-PAY-09), no journey deletion (BR-JM-10), admin self-role/last-admin
guard (BR-ADM-06), duplicate/out-of-order notification policy (FR-054).

---

## 13. Traceability

| Approved requirement area | Rules in this document |
| --- | --- |
| Accounts and roles (FR-01–09) | §2, BR-PERM-01–04 |
| Journey management (FR-10–14) | §3, BR-JM-01–11 |
| Search and availability (FR-15–18) | BR-SA-04, BR-JM-06, EC-15 |
| Reservation (FR-19–27) | §4, §5, BR-SA-01–13, BR-BL-01–09 |
| Payments (FR-028–FR-037, FR-049–FR-051, FR-054) | §6, BR-PAY-01–10 |
| Emails (FR-38–42) | BR-BL-08, EC-14 |
| Visibility (FR-43–45) | §2, BR-PERM-02, BR-ADM-02 |
| Invariants (NFR-01–08) | §10 |

---

*End of business-rules document. Cancellation and refund sections record approved
exclusions; no new cancellation or refund policy has been invented.*
