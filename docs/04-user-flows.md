# Railway Express Tickets — Passenger and Administrator Workflows

| Field | Value |
| --- | --- |
| Document | `04-user-flows.md` |
| Basis | Approved `docs/01-overview.md`, `docs/02-requirements.md`, `docs/03-business-rules.md` |
| Status | Approved baseline |
| Date | 2026-11-30 |
| Scope | Workflow design only — **no technology selection, no code** |

> Notes on scope:
> - Payment steps are described provider-neutrally. SSLCommerz is the stakeholder's
>   chosen provider, but its exact mechanics are still pending (see §10).
> - `HOLD_MINUTES` is a placeholder for the reservation hold duration, which is not
>   yet decided.
> - **Cancellations and refunds are out of scope.** The "cancellation" workflow
>   below shows how an attempted cancellation is handled, not a cancellation feature.
> - A "ticket" in this project means the confirmed booking record and the second
>   email; no physical ticket, QR code or boarding pass is in scope.

---

## 1. Passenger authentication

```mermaid
flowchart TD
    Start["Passenger opens the application"] --> AuthCheck{"Already authenticated?"}
    AuthCheck -- Yes --> Search["Go to train search"]
    AuthCheck -- No --> Choice{"New or returning user?"}

    Choice -- New --> Register["Register: email and password"]
    Register --> RegCheck{"Email valid and unique?"}
    RegCheck -- No --> RegFail["Show validation error"] --> Register
    RegCheck -- Yes --> Role["System assigns passenger role"] --> Login

    Choice -- Returning --> Login["Log in with credentials"]
    Login --> LoginCheck{"Credentials valid?"}
    LoginCheck -- No --> LoginFail["Show generic authentication failure"] --> Login
    LoginCheck -- Yes --> Session["Authenticated session issued"] --> Search

    Search --> Access{"Accessing own booking or staff function?"}
    Access -- Own booking --> Allowed["Allowed"]
    Access -- Staff function --> Denied["Refused: insufficient role"]
    Access -- Booking of another user --> Hidden["Refused as not found: no existence leak"]
```

Failure paths:
- Duplicate or malformed email → registration refused; no account created.
- Wrong credentials → generic failure message; no hint about which field was wrong.
- Session expired → treated as unauthenticated; user re-authenticates.
- Unauthenticated reservation attempt → refused before any seat is held.

---

## 2. Train search and seat selection

```mermaid
flowchart TD
    Start["Passenger starts search"] --> Input["Enter origin, destination, travel date"]
    Input --> Validate{"Inputs valid?"}
    Validate -- No --> Invalid["Show validation error"] --> Input
    Validate -- Yes --> Query["Search active journeys on that date"]
    Query --> Found{"Any matches?"}
    Found -- No --> Empty["Show well-formed empty result"] --> Input
    Found -- Yes --> Results["List trip, schedule, fare, seats available"]
    Results --> Pick{"Seats available on chosen trip?"}
    Pick -- No --> Full["Reservation not possible; no waitlist"] --> Input
    Pick -- Yes --> Select["Select one available seat"]
    Select --> Hold["Proceed to temporary reservation"]

    Results --> Inactive["Inactive journeys are never shown"]
```

Notes and alternatives:
- Availability is derived from current seat state, not a stored counter.
- The approved requirements say the passenger reserves "one available seat" but do
  not say whether the passenger chooses the exact seat or the system assigns it.
  The diagram assumes **passenger selection**; the system-assignment alternative is
  an unresolved design input (§10).
- No seat class, quota or waitlist is offered.

---

## 3. Temporary reservation (seat hold)

```mermaid
flowchart TD
    Start["Seat selected"] --> Check{"Seat still AVAILABLE?"}
    Check -- No --> Lost["Reservation failed: seat no longer available"] --> Reselect["Choose another seat or journey"]
    Check -- Yes --> Create["Create booking: one passenger, one seat, one journey"]
    Create --> Lock["Lock fare at reservation time"]
    Lock --> Hold["Seat becomes HELD for this booking"]
    Hold --> Timer["Hold valid for HOLD_MINUTES"]
    Timer --> Email["Send first email: reservation created"]
    Email --> Pay["Proceed to payment"]

    Hold --> Expiry{"Hold elapsed before payment?"}
    Expiry -- Yes --> Release["Seat becomes AVAILABLE; booking EXPIRED"]
    Expiry -- No --> Pay

    Pay --> Ownership["Only the booking owner may continue"]
```

Failure paths:
- Concurrent reservation of the same seat → at most one succeeds.
- Hold expires while the passenger is away → seat released; booking terminal.
- Email delivery failure → booking state unchanged; failure is observable to staff.
- A foreign or nonexistent booking → refused as not found.

---

## 4. Payment and confirmation

```mermaid
sequenceDiagram
    participant P as Passenger
    participant C as Client
    participant S as Booking system
    participant PR as Payment provider

    P->>C: Choose to pay for reservation
    C->>S: Initiate payment for booking
    S->>S: Verify owner, booking state and stored fare
    alt Invalid owner or state
        S-->>C: Refused
        C-->>P: Show error
    else Valid
        S->>PR: Create test-mode payment for stored amount
        PR-->>S: Payment session reference
        S-->>C: Return session reference
        C-->>P: Continue to provider payment
        P->>PR: Complete test payment
        PR-->>S: Payment notification
        S->>S: Verify notification origin, reference and amount
        alt Verified success
            S->>S: Booking CONFIRMED; seat CONFIRMED
            S-->>P: Send second email: confirmation
        else Verified failure
            S->>S: Booking PAYMENT_FAILED; seat stays HELD until expiry
            S-->>P: Show payment failure
        else Unverified or duplicate notification
            S->>S: Ignore or acknowledge without state change
        end
    end
```

```mermaid
flowchart TD
    Start["Reservation awaiting payment"] --> Initiate["Initiate payment session"]
    Initiate --> Provider["Passenger completes test payment"]
    Provider --> Notify{"Verified notification received?"}
    Notify -- No --> Wait["Remain unpaid until hold expiry"]
    Wait --> Expire["EXPIRED; seat released"]
    Notify -- Yes --> Result{"Success or failure?"}
    Result -- Success --> Confirm["CONFIRMED; seat CONFIRMED; second email"]
    Result -- Failure --> Failed["PAYMENT_FAILED; seat held until expiry"]
    Failed --> Retry{"Retry allowed?"}
    Retry -->|Not approved| Expire
    Retry -->|Approved later| Initiate

    Notify -->|Success after expiry| Late["No auto-confirm; no refund; flag for manual review"]
```

Failure paths:
- Client claims payment succeeded → ignored; only verified notifications count.
- Duplicate notification → one state change and one email.
- Notification with mismatched amount or reference → ignored.
- Success notification after expiry → not auto-confirmed, no refund, flagged.
- Expiry check finds an already-successful payment → confirm rather than expire.
- Payment retry after failure → not supported in MVP; the booking expires.

---

## 5. Tickets and booking visibility

```mermaid
flowchart TD
    Start["Passenger opens bookings"] --> Auth{"Authenticated?"}
    Auth -- No --> Login["Log in"] --> Auth
    Auth -- Yes --> List["List only bookings owned by this user"]
    List --> Select["Open a booking"]
    Select --> Status{"Booking status?"}

    Status -- Confirmed --> Ticket["Ticket = confirmed booking plus confirmation email"]
    Status -- Awaiting payment --> PayPrompt["Offer payment while hold is active"]
    Status -- Payment failed --> Info["Show unpaid status; expiry will release seat"]
    Status -- Expired --> Final["Terminal; no ticket issued"]

    Ticket --> Detail["Show journey, seat, fare, owner"]
    Detail --> NoCancel["No cancellation action available"]
    PayPrompt --> Pay["Go to payment flow"]
```

Notes:
- A confirmed booking is the only ticket the system issues.
- No physical ticket, QR code, seat card, or boarding pass is in scope.
- Passengers never see another passenger's booking; the request is refused as not
  found rather than forbidden.

---

## 6. Cancellation — explicitly not available

This section covers cancellations by showing the **absence** of the feature, as
required by the approved scope. No cancellation rule, deadline or fee is invented.

```mermaid
flowchart TD
    Start["Passenger or staff considers cancellation"] --> Where{"Is a cancellation action available?"}
    Where -- No --> Unavailable["No cancellation operation exists for any role"]

    Unavailable --> State{"Current booking state?"}
    State -->|Awaiting payment| Option1["Wait for hold expiry; seat is released automatically"]
    State -->|Payment failed| Option2["Wait for hold expiry; seat is released automatically"]
    State -- Confirmed --> Option3["Booking is final; no self-service correction"]

    Option1 --> End1["Booking EXPIRED; no ticket issued"]
    Option2 --> End1
    Option3 --> End2["Booking remains CONFIRMED"]

    Start --> Wrong["Wrong date or journey booked"]
    Wrong --> Unavailable
```

Failure paths and consequences:
- An attempt to cancel a confirmed booking is refused; no endpoint or state exists.
- An operator or admin cannot cancel on a passenger's behalf.
- No refund is available under any path.
- If cancellation is added later, the overview and requirements must be revised and
  the rules in `docs/03-business-rules.md` §7 approved first.

---

## 7. Booking state machine

```mermaid
stateDiagram-v2
    [*] --> RESERVED: reserve available seat

    RESERVED --> PAYMENT_FAILED: verified payment failure
    RESERVED --> CONFIRMED: verified payment success
    RESERVED --> EXPIRED: hold elapsed without success

    PAYMENT_FAILED --> EXPIRED: hold elapsed

    CONFIRMED --> [*]
    EXPIRED --> [*]

    note right of CONFIRMED
        Terminal. Ticket issued.
        No cancellation or refund.
    end note

    note right of EXPIRED
        Terminal. Seat released.
        No ticket issued.
    end note
```

---

## 8. Administrator workflows

Administrator accounts inherit the operator capabilities. Operator-only workflows
are therefore the "journey management" portion below; user management is admin-only.
Staff accounts are seeded, not self-registered.

### 8.1 Journey management

```mermaid
flowchart TD
    Start["Administrator signs in"] --> Auth{"Valid staff credentials and role?"}
    Auth -- No --> Denied["Refused"] --> Start
    Auth -- Yes --> Menu{"Choose action"}

    Menu -- Create --> Create["Create journey: route, schedule, fare, seats"]
    Create --> V1{"Valid and seats between 1 and 100?"}
    V1 -- No --> Err1["Show validation error"] --> Create
    V1 -- Yes --> Active["Journey becomes active and searchable"]

    Menu -- Update --> Update["Update schedule, fare, seats or active flag"]
    Update --> V2{"Reduction below seats already held or confirmed?"}
    V2 -- Yes --> Err2["Refused"] --> Menu
    V2 -- No --> Applied["Change applied; existing booking fares unchanged"]

    Menu -- Deactivate --> Deact["Journey hidden from search; bookings unaffected"]

    Menu -- View bookings --> All["View all bookings read-only"]
    All --> NoState["Cannot change booking state directly"]

    Menu -- Cancel or refund --> NoCancel["Not available: no such operation for staff"]
```

### 8.2 User and role management

```mermaid
flowchart TD
    Start["Admin opens user management"] --> Role{"Role is admin?"}
    Role -- No --> Denied["Refused; no user data disclosed"]
    Role -- Yes --> List["List users"]
    List --> Pick["Select a user"]
    Pick --> Change["Change role within passenger, operator, admin"]

    Change --> Check{"Allowed target and actor?"}
    Check -->|Operator attempts this| Denied
    Check -->|Invalid role value| Invalid["Refused"] --> Change
    Check -->|Admin changing own role| Denied
    Check -->|Removing last admin| Denied
    Check -->|Valid| Applied["Role updated; effective on next request"]

    Applied --> Audit["Action observable for demo diagnosis"]
```

Failure paths:
- Operator accessing user management → refused.
- Invalid role value → refused.
- Self-role-change or removal of the last admin → refused (FR-008, BR-ADM-06).
- Staff cannot cancel bookings, issue refunds or move bookings to confirmed by direct action.

---

## 9. Consolidated failure-path catalogue

| Path | Passenger impact | System response |
| --- | --- | --- |
| Invalid registration | No account created | Validation error |
| Wrong credentials | Cannot continue | Generic auth failure |
| Session expired | Re-authenticate | Treated as unauthenticated |
| Invalid search input | No results | Validation error |
| No matching journeys | Empty result | Well-formed empty result |
| Journey inactive | Not visible | Excluded from search |
| Seat taken concurrently | Reservation fails | At most one holder wins |
| Fully booked journey | No booking | No waitlist |
| Hold expires | Seat released | Booking EXPIRED |
| Email fails | No email | Booking state unchanged; observable failure |
| Payment fails | No ticket | PAYMENT_FAILED; expiry releases seat |
| Unverified notification | No state change | Ignored / acknowledged |
| Duplicate notification | No duplicate email or state change | Idempotent acknowledgement |
| Success after expiry | No auto-confirmed ticket | Flagged; no refund |
| Cancellation attempted | Not available | No operation exists |
| Staff role denied | No data disclosed | Refused |

---

## 10. Unresolved design inputs

These must be settled before implementation; the diagrams use placeholders or the
conservative option where needed.

1. Reservation hold duration (`HOLD_MINUTES`).
2. Whether the passenger chooses a specific seat or the system assigns one.
3. Exact SSLCommerz session, notification and verification mechanics.
4. Journey validation details and time-zone rule for travel dates.
5. Whether search requires authentication (currently allowed without login).
6. Atomic journey capacity-update procedure and reduction floor.
7. Authentication refresh strategy.

---

## 11. Traceability

| Approved requirement | Workflow section |
| --- | --- |
| FR-01–FR-09 accounts and roles | §1, §8.2 |
| FR-10–FR-14 journey management | §8.1 |
| FR-15–FR-18 search and availability | §2 |
| FR-19–FR-27 reservation | §2, §3, §7 |
| FR-028–FR-037, FR-049–FR-051, FR-054 payments | §4, §7 |
| FR-38–FR-42 emails | §3, §4 |
| FR-43–FR-45 booking visibility | §5 |
| FR-27 no cancellation; no refund scope | §6, §8.1 |

---

*End of workflow document. No cancellation or refund workflow has been invented.*
