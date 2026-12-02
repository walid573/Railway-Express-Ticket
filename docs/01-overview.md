# Railway Express Tickets — Project Overview

| Field | Value |
| --- | --- |
| Document | `01-overview.md` |
| Status | Requirements clarified; **technology decisions intentionally excluded** |
| Date | 2026-11-30 |
| Project type | Portfolio / showcase |

> This document describes **what** the project is and **why**, not how it will be
> built. Technology choices are deliberately not made here and remain unapproved.

---

## 1. Purpose

This is a **portfolio / showcase** project that demonstrates an end-to-end railway
ticket booking experience: a passenger searches for a train, reserves a seat, pays
in test mode, and receives confirmation emails. It is intended to be shown to
others as evidence of working software — not to serve real passengers or process
real money.

Implications of this purpose:
- Correctness still matters: a broken booking flow would undermine the showcase.
- Only **test-mode payments** are used; no real charges are ever made.
- Complexity should stay low so the flow is reliable and easy to demonstrate.
- A hosted, publicly accessible deployment is desirable so others can try it.

---

## 2. Target users

| User | Responsibilities | Account origin |
| --- | --- | --- |
| **Passenger** | Search trips, view availability, reserve a seat, pay, view own bookings, receive confirmation emails | Open self-registration |
| **Operator** | Create and update trips (routes, times, fares, seats); view all bookings | Seeded staff account |
| **Admin** | Everything an operator can do, plus basic user management (list users, change roles) | Seeded staff account |
| **External actors** | Payment status notifications (test mode); delivery of two confirmation emails | N/A |

All users are human demonstrators except the external actors. Role distinctions
exist to showcase authorization, not to model a real organization.

---

## 3. Scope

### 3.1 In scope (MVP)
- User accounts with three roles: passenger, operator, admin.
- Passenger self-registration; operator/admin accounts are seeded.
- Operator creates and updates trips.
- Passenger search by **origin, destination, and travel date**; results show
  matching trains, fares, and seats remaining.
- Reservation of one seat per booking; **no limit** on tickets per passenger.
- Immediate payment in **test mode only**; a booking is confirmed only after a
  successful payment.
- **Two emails**: one when the reservation is made, one after successful payment.
- Passenger views own bookings; operator views all bookings; admin manages users
  and roles.
- Simple hosted deployment suitable for a showcase.

### 3.2 Out of scope
- Cancellation.
- Refunds.
- Waitlist.
- Per-person ticket limits.
- Seat classes (all seats are equivalent).
- More than **100 seats per train**.
- Segment-level seat reuse (a seat resold after a passenger alights).
- Real/live payments.
- Formal data retention or archival policy.

---

## 4. Limitations and accepted constraints

1. **Capacity cap** — at most 100 seats per train/date.
2. **One booking = one seat = one ticket** — a passenger who wants several seats
   makes several bookings.
3. **Reservation lifetime is unspecified** — a hold must expire eventually, but the
   duration is not yet decided.
4. **No cancellation or refund exists** — a passenger who reserves the wrong date
   or train has no self-service recovery path; expiry is the only way a held seat
   returns to availability.
5. **Late payment success** — if a payment succeeds after a reservation has expired,
   there is no automatic refund. How this is handled operationally is not decided.
6. **Email content is unspecified** — only the timing and count (two emails) are
   known; exact recipients, subject lines, and fields are not defined.
7. **Search result fields are only partially specified** — fares and seats remaining
   are known; any other displayed fields are not defined.
8. **Admin user management is "basic"** — list users and change roles; no further
   detail is defined.
9. **Data lifecycle is undefined** — no retention, cleanup, or archival requirement
   was stated.
10. **No decision on session/token refresh behaviour** for logged-in users.

---

## 5. Major risks

| # | Risk | Why it matters for a showcase |
| --- | --- | --- |
| R1 | **Double booking under concurrency** | Two passengers racing for the same seat could both receive a "confirmed" booking — an immediately visible, credibility-damaging failure. |
| R2 | **Money taken without a ticket** | A payment that succeeds after a reservation expires leaves a paid passenger without a seat, and no refund mechanism exists. |
| R3 | **Ownership and role leakage** | Passengers seeing others' bookings, or non-staff reaching operator/admin functions, would undermine the authorization story. |
| R4 | **Irreversible user mistakes** | With no cancellation or refund, a wrong-date booking cannot be fixed by the user. |
| R5 | **External dependency failure** | Payment notifications and email delivery are outside the project's control; delayed or duplicated notifications must not corrupt booking state. |
| R6 | **Passenger PII exposure** | Names, emails, and booking history must not be visible to other users or leaked in logs. |
| R7 | **Scope creep** | Three roles, two emails, and admin management conflict with the goal of a "simple" demonstrate-able project. |
| R8 | **Seeded staff credentials** | Demo operator/admin accounts must not be trivial to guess or exposed publicly. |
| R9 | **Demo data fragility** | With no retention policy, accidental data loss or a full database reset could break a live demonstration. |

*Mitigation strategies belong in a later design document; this overview identifies
risks only.*

---

## 6. Success criteria

The MVP is considered successful when the following can be demonstrated reliably
end to end:

1. Operator creates a trip with a route, schedule, fare, and up to 100 seats.
2. Passenger registers, searches by origin/destination/date, and sees matching
   trains with fares and seats remaining.
3. Passenger reserves a seat and receives the first email.
4. Passenger pays in test mode; on success the booking is confirmed and the second
   email is sent.
5. Passenger can view only their own bookings; operator can view all bookings.
6. Admin can list users and change roles.
7. A passenger cannot book the same seat twice, and neither can two passengers
   racing for it.
8. The flow is reachable through a simple hosted deployment.

---

## 7. Resolved requirements

| Topic | Decision |
| --- | --- |
| Nature | Portfolio / showcase |
| Payments | Immediate, test mode only; no real money |
| Account creation | Passenger self-registration; operator/admin seeded |
| Trip data | Created and updated by operator |
| Search | Origin + destination + date |
| Email | Two emails: at reservation and after payment |
| Operator rights | Manage trips; view all bookings |
| Admin rights | Operator rights + basic user/role management |
| Scope limits | No cancellation, refund, waitlist, seat class, per-person cap, or >100 seats/train |
| Success | End-to-end demo works |

---

## 8. Still open (do not assume)

These items remain undefined and must be settled before a design is approved:

1. Reservation hold duration before expiry.
2. Exact email recipients, content, and fields for each of the two emails.
3. Full set of fields shown in search results beyond fare and seats remaining.
4. Exact behaviour for admin user management beyond listing users and changing roles.
5. Handling of a payment that succeeds after its reservation has expired (given no
   refunds).
6. Session/token refresh behaviour.
7. Data lifecycle after the showcase period.
8. All technology and deployment decisions, including platform-specific details.

---

*End of overview. No technology has been selected and no implementation code has
been written in this phase.*
