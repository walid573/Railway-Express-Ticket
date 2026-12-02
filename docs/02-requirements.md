# Railway Express Tickets — Software Requirements Specification (SRS)

| Field | Value |
| --- | --- |
| Document | `02-requirements.md` |
| Basis | Approved `docs/01-overview.md`; cross-checked against `docs/03-business-rules.md` and `docs/04-user-flows.md` |
| Status | Approved baseline |
| Date | 2026-11-30 |
| Scope | Requirements only — **no technology selection, no code** |

> This SRS defines the problem domain, functional and non-functional requirements,
> roles and permissions, constraints, assumptions, external dependencies and
> acceptance criteria. It deliberately makes no technology choices. Real-world
> railway policies are cited only to establish vocabulary and to show where the
> project **deliberately differs**; no official policy is adopted or invented.
> Detailed behavioural rules live in `docs/03-business-rules.md` and detailed
> workflows in `docs/04-user-flows.md`; this document does not duplicate them.
> This is the **single authoritative SRS** for the project.

---

## 1. Domain analysis

### 1.1 Core domain concepts

| Concept | Meaning in this project |
| --- | --- |
| **Train / service** | A scheduled railway service identified by a code, with an origin, destination, departure and arrival time. |
| **Journey / trip** | A specific occurrence of a train on a specific travel date. Seat inventory is scoped to this occurrence. |
| **Station** | An origin or destination used in search. No intermediate-stop or through-ticket modelling. |
| **Seat** | A numbered place on a train, from 1 to 100. All seats are equivalent (no class). |
| **Availability** | The count of seats not currently held or confirmed for a journey. |
| **Passenger** | A registered user who searches and books. Booking holder and passenger are the same person in MVP. |
| **Reservation / booking** | A held seat for one passenger on one journey, created before payment and confirmed only after payment succeeds. One booking = one seat = one ticket. |
| **Ticket / confirmation** | The confirmed result of a paid booking, evidenced by a confirmed booking record and an email. No physical ticket or QR code is in scope. |
| **Fare** | A single amount per journey, set by an operator. No fare types, classes, discounts or dynamic pricing. |
| **Reservation hold** | A temporary claim on a seat that expires if not paid. The hold duration is not yet decided. |

### 1.2 Vocabulary verified against authoritative references

| Concept | Verified statement | Source |
| --- | --- | --- |
| Ticket purpose | A train ticket is issued by a railway operator and enables the bearer to travel on the operator's network. | [A1] |
| Train-specific tickets | Some tickets are valid on a specified date and train and are sold in limited numbers, subject to availability, first come first served. | [A2] |
| Seat reservation | A reservation associates a ticket with a specific coach and seat number; passengers are told not to sit in a reserved seat. | [A3] |
| Reservation timing | Reservations can normally be made well in advance and often close before departure; busy periods sell quickly. | [A3] |
| Duplicate bookings | At least one operator prohibits duplicate and impossible bookings and may cancel overlapping reservations. | [A4] |
| Cancellation/refund as a real domain feature | Real operators publish dedicated cancellation/refund and ticket-change processes. | [A2], [A5] |
| Enquiry functions | A national railway reservation portal exposes PNR enquiry, seat availability, fare enquiry, reserved-train schedules, quota codes and refund rules. | [A6] |

These facts describe other railways. They inform vocabulary only and are **not**
rules of this project.

### 1.3 Policies present in real railways but explicitly NOT adopted

| Real-world feature | Evidence it exists | Project position |
| --- | --- | --- |
| Cancellation and refund | [A2], [A5], [A6] | Out of scope. No cancellation or refund operation. |
| Waiting list / RAC | Background terminology [B1] | Out of scope. No waitlist or queue promotion. |
| Quotas and Tatkal-style schemes | [A6] | Out of scope. One general pool of 100 seats. |
| Ticket classes / berth types | [A3], [B1] | Out of scope. All seats equivalent. |
| Duplicate/impossible booking controls | [A4] | Not adopted; multiple tickets per person are allowed by design. |
| Through-tickets / multi-leg journeys | [A1] | Out of scope. Single-leg origin→destination only. |
| Fare types | [A2] | Out of scope. One fixed fare per trip. |

No numeric policy (hold duration, refund fee, chart time) has been adopted from any source.

---

## 2. User roles and permissions

### 2.1 Roles

| Role | Account source | Permission summary |
| --- | --- | --- |
| **Passenger** | Open self-registration | Search, reserve, pay for own booking, view own bookings, receive emails. |
| **Operator** | Seeded staff account | Passenger abilities + create/update/deactivate journeys + view all bookings. No user management. |
| **Admin** | Seeded staff account | Operator abilities + list users + change roles. |
| **Unauthenticated** | N/A | Register, log in, and possibly search; no booking or staff access. |

A role is system-assigned; staff accounts are never self-registered. The detailed
operation-by-operation matrix is in `docs/03-business-rules.md` §2 and is not
duplicated here.

### 2.2 Permission summary

| Capability | Unauthenticated | Passenger | Operator | Admin |
| --- | --- | --- | --- | --- |
| Register / log in | Register / login | Login | Login | Login |
| Search trips | Pending approval | Yes | Yes | Yes |
| Reserve a seat | No | Yes | Yes¹ | Yes¹ |
| Pay for own booking | No | Yes | Yes¹ | Yes¹ |
| View own bookings | No | Yes | Yes | Yes |
| View all bookings | No | No | Yes | Yes |
| Manage journeys | No | No | Yes | Yes |
| List users / change roles | No | No | No | Yes |
| Cancel / refund / waitlist | No | No | No | No |

¹ Staff inherit passenger abilities. Every booking access is scoped to ownership
unless the viewer is authorised staff. Insufficient-role requests are refused
without disclosing protected data.

---

## 3. Functional requirements

Each requirement has a unique ID and an acceptance criterion that can be verified
by test or demonstration.

### 3.1 Accounts and roles

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| **FR-001** | A person can register as a passenger with an email address and password. | Valid input creates an account with the passenger role; password must be 8–128 characters; missing fields are rejected. |
| **FR-002** | Registration rejects duplicate email addresses and invalid email formats. | A second registration with the same email is refused; malformed email is refused. |
| **FR-003** | A registered user can log in and obtain an authenticated session. | Correct credentials yield a session; wrong credentials yield a generic failure. |
| **FR-004** | Operator and admin accounts exist as seeded accounts during setup. | Both staff account types are present after setup; neither can be self-registered. |
| **FR-005** | Every booking or staff request is associated with an authenticated user and role. | Requests without an identity are refused; a client-supplied role is ignored. |
| **FR-006** | A passenger can view only bookings owned by them. | A foreign or nonexistent booking id is refused as not found. |
| **FR-007** | An operator can view all bookings but cannot change user roles. | Operator sees all bookings; a role-change attempt is refused. |
| **FR-008** | An admin can list users and change a user's role. | Admin can list users and apply a valid role change; no other role can; an admin cannot change their own role or remove the last admin. |
| **FR-009** | A request without the required role is refused without disclosing protected data. | Forbidden and nonexistent resources produce indistinguishable refusals. |
| **FR-047** | An invalid or expired authenticated session is refused and requires re-authentication. | An expired session cannot access a booking; access is restored after login. |

### 3.2 Journey management (operator/admin)

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| **FR-010** | An operator can create a journey with origin, destination, departure, arrival, fare and seat count. | Staff can create a complete journey; a passenger attempt is refused. |
| **FR-011** | A journey may contain at most 100 seats. | A count of 100 is accepted; 101 is refused. |
| **FR-012** | An operator can update a journey's schedule, fare, seat count or active status. | Changes are reflected in staff views; existing booking fares are unchanged (FR-023). |
| **FR-013** | Inactive journeys are not returned in passenger search results. | After deactivation the journey is absent from search; existing bookings are unaffected. |
| **FR-014** | No journey deletion is available in the MVP. | No delete action exists for any role; a deletion attempt is refused. |

### 3.3 Search and availability

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| **FR-015** | A user can search journeys by origin, destination and travel date. | Valid inputs return matching active journeys. |
| **FR-016** | Results show matching journeys, fare and seats remaining. | Each result displays those fields; the count matches actual seat state. |
| **FR-017** | Search inputs are validated and a well-formed empty result is returned when nothing matches. | Invalid inputs are rejected; no matches yields an empty but valid response. |
| **FR-018** | Availability is derived from actual seat state, not a stored guess. | After hold, confirmation or expiry, the displayed count changes accordingly. |

### 3.4 Reservation

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| **FR-019** | An authenticated passenger can reserve one available seat on one journey and date. | Unauthenticated requests are refused; an available seat produces a hold. |
| **FR-020** | A reservation is for exactly one seat and one passenger; no per-person ticket limit applies. | A booking never contains more than one seat; repeated bookings by one passenger are allowed. |
| **FR-021** | A held or confirmed seat cannot be held or confirmed for anyone else during the hold period. | A second reservation of the same seat is refused while it is held or confirmed. |
| **FR-022** | Two simultaneous requests for the same seat result in at most one successful reservation. | Concurrent requests yield exactly one success and one failure. |
| **FR-023** | A reservation records the fare applicable at reservation time. | Later journey fare changes do not alter the booking amount. |
| **FR-024** | A reservation has a limited lifetime and expires if not paid; the duration is configurable and undecided. | Each booking carries an expiry derived from the configured duration. |
| **FR-025** | On expiry, the seat becomes available again if no successful payment exists. | After expiry the seat is available and the booking is terminal. |
| **FR-026** | There is no waitlist; a fully booked journey fails rather than queuing. | A request for a full journey fails and creates no queued entry. |
| **FR-027** | There is no cancellation operation in the MVP. | No role has a cancellation action; no cancelled state exists. |
| **FR-046** | There is no refund operation in the MVP. | No role has a refund action; no refund state or workflow exists. |
| **FR-048** | Booking detail shows journey, seat, fare and current status to an authorised viewer. | Owner and authorised staff see those fields; others are refused. |
| **FR-052** | A confirmed booking is final; its journey, seat and status cannot be modified. | After confirmation no modification action is available. |

### 3.5 Payment and confirmation

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| **FR-028** | Payment is required immediately to confirm a reservation. | An unpaid reservation is never confirmed. |
| **FR-029** | Payment is processed in test mode only; no real funds are moved. | No live payment credentials or real charges are used. |
| **FR-030** | The amount is determined by the system from the stored fare, never by the client. | A client-supplied amount is ignored; the stored amount is used. |
| **FR-031** | Confirmation occurs only after a validated successful payment notification. | No other event can move a booking to confirmed. |
| **FR-032** | A client assertion of success is never sufficient to confirm. | A forged client success message has no effect. |
| **FR-033** | Payment notifications are verified as originating from the payment provider before use. | An unverified notification is ignored. |
| **FR-034** | Duplicate payment notifications cause no duplicate state change or email. | Repeated delivery yields one state change and one email. |
| **FR-035** | A failed payment leaves the reservation unconfirmed; expiry releases the seat. | Failure results in an unconfirmed unpaid state; expiry releases the seat. |
| **FR-036** | If a payment is already successful when expiry is evaluated, the booking is confirmed rather than expired. | A validated success prevents expiry. |
| **FR-037** | Handling of a successful payment received after expiry is resolved by FR-051. | See FR-051; no silent confirmation and no automatic refund. |
| **FR-049** | Payment may be initiated only for a booking owned by the caller and in an unpaid state. | Foreign, confirmed, expired or PAYMENT_FAILED bookings are refused for payment. |
| **FR-050** | A notification whose amount or payment reference does not match the stored record is ignored. | Mismatched notifications cause no state change. |
| **FR-051** | A validated success notification received after the booking is EXPIRED must not auto-confirm; it is recorded and flagged for manual review, with no automatic refund. | Such a notification leaves the booking EXPIRED, creates a flag/audit record and causes no refund. |
| **FR-054** | Duplicate and out-of-order payment notifications are deduplicated; a recorded success prevails over a later failure; success after a terminal state is flagged, with no automatic refund. | Duplicate id causes one processing; a success then failure yields CONFIRMED; a late success is flagged without state change or refund. |

### 3.6 Email notifications

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| **FR-038** | A first email is sent when a reservation is created. | The email is sent to the passenger after a hold is created. |
| **FR-039** | A second email is sent when payment succeeds and the booking is confirmed. | The email is sent only after confirmation. |
| **FR-040** | Emails are sent to the booking passenger's email address. | The recipient equals the stored passenger email. |
| **FR-041** | Exact email content and fields are not approved; only timing and count are. | No content-specific acceptance criterion is asserted. |
| **FR-042** | Email failure must not corrupt booking state. | A delivery failure leaves the booking state unchanged and is observable. |

### 3.7 Booking visibility

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| **FR-043** | A passenger can list and view their own bookings with current status. | Only records owned by the caller are returned. |
| **FR-044** | An operator can view all bookings with their status. | Operator sees all records but cannot change their state. |
| **FR-045** | Booking statuses are limited to the MVP workflow states. | No cancellation or refund status exists; exact names are a design detail. |

---

## 4. Non-functional requirements

Acceptance/verification column states how each requirement is checked; no numeric
targets are invented where none were approved.

| ID | Requirement | Acceptance / verification |
| --- | --- | --- |
| **NFR-001** | A seat must never be confirmed for two bookings, including under concurrency. | Concurrency test: two simultaneous reservations yield one winner. |
| **NFR-002** | No booking may be confirmed without a validated success notification. | Test that all non-notification paths leave the booking unconfirmed. |
| **NFR-003** | All external inputs are validated before use. | Invalid request and notification data are rejected at the boundary. |
| **NFR-004** | Identity, role, ownership, price and payment status decisions are server-side. | Client-supplied values for these are ignored. |
| **NFR-005** | Passenger PII is visible only to the owner and authorised staff. | Unauthorised access is refused; no PII in cross-user responses. |
| **NFR-006** | Provider credentials and secrets are not exposed to clients or stored in source control. | No secrets in client responses or source-controlled files. |
| **NFR-007** | Repeated notifications must not duplicate bookings, state changes, payments or emails. | Duplicate-delivery test shows one state change and one email. |
| **NFR-008** | Expiry is automatic and never releases a paid seat. | Expiry test with and without validated success. |
| **NFR-009** | The end-to-end flow must be reliable enough to demonstrate live without reset. | Repeated complete demonstrations succeed without manual repair. |
| **NFR-010** | The system must be understandable and modifiable by a small team. | Design review confirms no unnecessary abstraction or dependency. |
| **NFR-011** | Validation errors must be clear enough to recover from. | Demonstrator can correct each rejected input from its error message. |
| **NFR-012** | A deployed instance must be reachable at a public address. | A reviewer can access the running showcase. |
| **NFR-013** | Operational failures must be observable to staff. | Expiry, verification and email failures are visible in logs or metrics. |
| **NFR-014** | No destructive operation or deployment occurs without explicit approval. | No such action is taken in this phase. |
| **NFR-015** | Booking state and associated seat changes must be atomic from the user's perspective. | Failure injection leaves no partially held or partially released seat. |
| **NFR-016** | Logs must not contain passenger PII or provider credentials. | Log inspection finds no email addresses, names or secrets. |

No throughput, latency or scale SLA was approved; small scale is an assumption (AS-06).

---

## 5. Workflows

This SRS summarises behaviour only. Authoritative diagrams and failure paths are in
`docs/04-user-flows.md`; detailed rules are in `docs/03-business-rules.md`.

### 5.1 Passenger booking sequence

1. Authenticate (or search publicly if approved).
2. Search by origin, destination and date.
3. Select a journey with available seats.
4. Reserve one seat; hold created, fare locked, first email sent.
5. Pay in test mode.
6. On validated success: booking and seat confirmed, second email sent.
7. View the confirmed booking as the ticket.

Failure paths: no seats available; concurrent loss of seat; hold expiry; payment
failure; unverified or duplicate notification; success after expiry (FR-051: recorded
and flagged for manual review, no auto-confirmation and no automatic refund).

### 5.2 Staff sequence

1. Authenticate as operator or admin.
2. Operator creates or updates journeys and views all bookings.
3. Admin additionally lists users and changes roles.
4. No staff member can cancel, refund or directly change a booking's state.

### 5.3 Booking states

`RESERVED` → `CONFIRMED` on validated success; `RESERVED`/`PAYMENT_FAILED` →
`EXPIRED` on hold elapsed; `CONFIRMED` and `EXPIRED` are terminal. No cancelled state.

---

## 6. System boundaries and external dependencies

### 6.1 Inside the system

- Accounts, authentication and role assignment.
- Journey and seat data, including availability.
- Reservation lifecycle, hold expiry and seat release.
- Payment records and interpretation of verified notifications.
- Booking views for passengers and staff.
- Sending the two emails and recording that they were sent.

### 6.2 External dependencies

| Dependency | Purpose | Information exchanged | Failure impact | Related requirements |
| --- | --- | --- | --- | --- |
| Payment provider | Processes test-mode payments and sends status notifications. | Payment session reference, amount, success/failure notification. | No confirmation possible; bookings remain unpaid until expiry. | FR-028–FR-037, NFR-002 |
| Email delivery service | Delivers the two notifications. | Passenger email, booking details. | Passenger may not receive emails; booking state unaffected. | FR-038–FR-042 |
| Deployment platform | Hosts the publicly reachable showcase and supplies runtime configuration/secrets. | Configuration values, secrets. | Showcase unavailable; no booking flow. | NFR-012, NFR-006 |
| Seeded staff setup | Provides operator/admin accounts before the showcase. | Account identities and roles. | Staff workflows unavailable. | FR-004 |

The provider identity is a stakeholder decision recorded outside this SRS; these
requirements are provider-neutral and do not assume any vendor's API behaviour.

### 6.3 Explicit non-boundaries

- Station ticketing, ticket checking and boarding processes.
- Real money, refunds, disputes or chargebacks.
- Waitlists, quotas, charts, berth and class allocation.
- Multi-leg journeys, connections and intermediate stops.
- External timetable data ingestion; journeys are created in-system.
- Cancellation or modification of confirmed bookings.
- Data retention, archival or deletion policy.

---

## 7. System constraints

| ID | Constraint | Source |
| --- | --- | --- |
| **SC-01** | Portfolio/showcase purpose; no real passengers or real money. | Approved overview §1 |
| **SC-02** | Test-mode payments only. | Approved overview §7 |
| **SC-03** | Three roles with the permissions in §2. | Approved overview §2 |
| **SC-04** | One booking = one seat = one ticket; no per-person limit. | Approved overview §3–4 |
| **SC-05** | Maximum 100 seats per journey; no seat classes. | Approved overview §3–4 |
| **SC-06** | No cancellation, refund, waitlist or data-retention policy. | Approved overview §3.2 |
| **SC-07** | Search is by origin, destination and date. | Approved overview §7 |
| **SC-08** | Exactly two email events: reservation and confirmation. | Approved overview §7 |
| **SC-09** | No technology or vendor is selected by this SRS. | Approved overview §1 |
| **SC-10** | No official railway policy is adopted unless listed in §1.3. | This SRS |
| **SC-11** | A publicly reachable deployment is required. | Approved overview §6 |
| **SC-12** | No destructive operation or deployment without approval. | Project working rules |

---

## 8. Assumptions

### 8.1 Inherited from the approved overview

- Portfolio/showcase purpose; test-mode payments only.
- Three roles with the permissions in §2.
- One booking = one seat = one ticket; no per-person limit.
- Maximum 100 seats per train; no seat classes.
- No cancellation, refund, waitlist or data-retention policy.
- Search by origin, destination and date.
- Two emails: at reservation and after confirmation.

### 8.2 Introduced in this SRS (must be confirmed)

- **AS-01** A journey is a single-leg origin→destination service; no intermediate stops.
- **AS-02** The booking passenger is the account holder; booking for another person is unsupported.
- **AS-03** Fare is a single fixed amount per journey, with no discounts or fare types.
- **AS-04** Seat inventory is whole-journey; a seat is not resold after a passenger alights.
- **AS-05** Only the two stated email events exist; no password-reset email in MVP.
- **AS-06** The showcase runs at small scale; no throughput or latency targets.
- **AS-07** Status names are internal design detail, not approved business vocabulary.
- **AS-08** "No per-person limit" does not override seat-level exclusivity (FR-021, FR-022).
- **AS-09** These requirements are provider-neutral; payment specifics are supplied elsewhere.

### 8.3 Resolved by approval
- **Late success after expiry (FR-051):** no auto-confirm; record and flag for manual review; no automatic refund.
- **Payment retry:** not supported in MVP; a `PAYMENT_FAILED` booking expires (no `PAYMENT_FAILED → CONFIRMED` transition).
- **Journey deletion:** no deletion operation exists in MVP (FR-014).
- **Admin role change:** self-role-change and removal of the last admin are forbidden (FR-008).
- **Password policy:** 8–128 characters; no complexity rule approved; confirm password in UI.
- **Email observability:** failures are observable through logs/metrics only; no staff email-status endpoint.
- **Duplicate/out-of-order notifications (FR-054):** deduplicated; recorded success prevails; late success flagged; no automatic refund.
- **Accessibility target:** WCAG 2.2 AA.

---

## 9. Open questions

1. Reservation hold duration before expiry.
2. Exact payment-provider integration mechanics (provider identity, notification format and verification, session/redirect flow, test-mode setup); these requirements are provider-neutral.
3. Exact email recipients, subjects and fields.
4. Full set of search-result fields beyond fare and seats remaining.
5. What "basic user management" includes beyond listing users and changing roles.
6. Confirmation that operator/admin permissions are exactly as in §2.
7. Authentication refresh-token strategy (access-token-only until resolved).
8. Data lifecycle after the showcase period.
9. Whether the passenger chooses a specific seat or the system assigns one.
10. Whether search requires authentication.
11. Journey validation details (origin≠destination, departure before arrival, past journeys, currency) and time-zone handling.
12. Atomic journey capacity-update procedure and whether capacity may be reduced below seats in use.
13. Whether any cancellation/refund scope change is desired (requires revising the approved overview first).

---

## 10. Traceability

| Area | This SRS | Downstream documents |
| --- | --- | --- |
| Accounts and roles | FR-001–FR-009, FR-047 | `03` §2; `04` §1, §8.2 |
| Journey management | FR-010–FR-014 | `03` §3; `04` §8.1 |
| Search and availability | FR-015–FR-018 | `03` §4; `04` §2 |
| Reservation | FR-019–FR-027, FR-046, FR-048, FR-052 | `03` §4–5; `04` §3, §5–7 |
| Payments | FR-028–FR-037, FR-049–FR-051, FR-054 | `03` §6; `04` §4 |
| Emails | FR-038–FR-042 | `04` §3–4 |
| Visibility | FR-043–FR-045 | `03` §9; `04` §5 |
| Non-functional | NFR-001–NFR-016 | `03` §10 |
| Boundaries / dependencies | §6 | `04` §6 |

---

## 11. References

**Sources used (operator sites are authoritative for their own statements;
encyclopedia entries are secondary background only):**

- **[A1]** Wikipedia, *Train ticket* — background definition of a train ticket. https://en.wikipedia.org/wiki/Train_ticket *(secondary; vocabulary only)*
- **[A2]** National Rail, *Buying a Ticket* — train-specific tickets, limited availability, ticket types and change/refund processes. https://www.nationalrail.co.uk/tickets-railcards-and-offers/buying-a-ticket/ (accessed 2026-11-30)
- **[A3]** National Rail, *Seat Reservations* — reservations associate a ticket with a seat; passengers must not sit in reserved seats. https://www.nationalrail.co.uk/tickets-railcards-and-offers/buying-a-ticket/seat-reservations/ (accessed 2026-11-30)
- **[A4]** Amtrak, *Duplicate and Impossible Bookings* — that operator prohibits duplicate/impossible bookings. https://www.amtrak.com/planning-booking/tickets-reservations/duplicate-and-impossible-bookings (accessed 2026-11-30)
- **[A5]** National Rail, *Changing, Cancelling and Getting a Refund for Tickets*. https://www.nationalrail.co.uk/tickets-railcards-and-offers/buying-a-ticket/changing-cancelling-and-getting-a-refund-for-tickets/ (accessed 2026-11-30)
- **[A6]** Indian Railways Passenger Reservation Enquiry portal — exposes PNR, seat availability, fare, schedule, quota and refund functions. https://www.indianrail.gov.in/ (accessed 2026-11-30). *Refund-rules content could not be retrieved; no specific rule adopted.*
- **[B1]** Wikipedia, *Reservation against Cancellation* — background terminology only. https://en.wikipedia.org/wiki/Reservation_against_Cancellation

---

## 12. Identifier mapping

IDs were normalised to zero-padded three-digit form. Other documents still use the
earlier two-digit form; the mapping is a direct range correspondence.

| Legacy IDs | Current IDs |
| --- | --- |
| FR-01 … FR-45 | FR-001 … FR-045 |
| NFR-01 … NFR-14 | NFR-001 … NFR-014 |

Newly added IDs: FR-046, FR-047, FR-048, FR-049, FR-050, FR-051, FR-052, FR-054, NFR-015, NFR-016. (FR-053 is unused.)

---

*End of SRS. No technology has been selected and no code has been written.*
