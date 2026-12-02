# Railway Ticket Booking System — Responsive UI/UX Specification

| Field | Value |
| --- | --- |
| Document | `09-ui-spec.md` |
| Status | Approved baseline |
| Date | 2026-12-02 |
| Basis | `docs/04-user-flows.md` (approved flows), `docs/02-requirements.md`, `docs/07-api-spec.yaml`, `docs/05-architecture.md` |
| Scope | Screen design, components, navigation and UI acceptance — **no application code** |

> This document specifies the user interface only. It references the approved flows
> rather than duplicating their diagrams. Business rules and scope are unchanged.
> ADR-0009 approves **shadcn** components and **BetterAuth-backed JWT login**; the
> client is an independent repository deployed as its own Vercel project. Items still
> **TBD** in the SRS remain open here.

---

## 1. Principles

1. **Task-first** — the primary passenger task (search → reserve → pay → ticket) is reachable in the fewest steps.
2. **Honest state** — never display "confirmed" until a verified payment notification has been processed; pending states are explicit.
3. **No phantom features** — no cancellation, refund, waitlist, QR code or boarding pass UI (SRS SC-06).
4. **Mobile-first responsiveness** — all screens usable at 360 px width and progressively enhanced on larger viewports.
5. **Accessible by default** — keyboard, screen reader, focus, contrast and error announcement support.
6. **Safe repeats** — disable duplicate submissions and reuse idempotency keys for retried commands.

---

## 2. Information architecture and navigation

```mermaid
flowchart TD
    Home["Search home"] --> Results["Journey results"]
    Home --> Register["Register"]
    Home --> Login["Log in"]
    Register --> Login
    Login --> Search2["Search"]
    Login --> MyBookings["My bookings"]
    Login --> Staff{"Role is operator/admin?"}
    Staff -- No --> Search2
    Staff -- Yes --> Dashboard["Staff dashboard"]
    Results --> Reserve["Reserve seat"]
    Reserve --> Payment["Payment checkout"]
    Payment --> Return["Payment return / pending"]
    Return --> Booking["Booking detail / ticket"]
    MyBookings --> Booking
    Dashboard --> Journeys["Journey management"]
    Dashboard --> AllBookings["All bookings"]
    Dashboard --> Users["User management (admin only)"]
```

Navigation rules:
- Header shows brand, primary links and session state; staff see an additional "Staff" link only when their verified role permits it.
- Passenger links: **Search**, **My bookings**, **Sign in/Sign out**.
- Staff links: **Dashboard**, **Journeys**, **All bookings**, **Users** (admin only).
- Search may be public; whether login is required is **TBD** (SRS §9).
- A 401 response opens a re-authentication dialog and preserves the current form data.
- A 403 response is shown as a generic access notice; no protected data is rendered.

---

## 3. Responsive framework

| Breakpoint | Width | Layout behaviour |
| --- | --- | --- |
| `xs` | 360–639 px | Single column; stacked form fields; tables become cards; sticky bottom primary action on long forms. |
| `sm` | 640–767 px | Single column with wider gutters; card grids use two columns where safe. |
| `md` | 768–1023 px | Two-column forms; side navigation collapses to a drawer; tables retain horizontal scroll. |
| `lg` | 1024–1279 px | Side navigation visible; content max-width 1200 px. |
| `xl` | ≥1280 px | Same as `lg` with wider gutters; dense admin tables allowed. |

Grid: 12-column at `md`+, 4-column below. Gutters: 16 px mobile, 24 px tablet, 32 px desktop. Content max width: 1200 px. Touch targets: minimum 44×44 px.

---

## 4. Design system

### 4.1 Design tokens (proposed values)

| Token group | Tokens | Example values |
| --- | --- | --- |
| Colour | `primary`, `on-primary`, `background`, `surface`, `text`, `text-muted`, `border` | `#1D4ED8`, `#FFFFFF`, `#F8FAFC`, `#FFFFFF`, `#0F172A`, `#475569`, `#CBD5E1` |
| Status | `success`, `success-bg`, `warning`, `warning-bg`, `danger`, `danger-bg`, `info` | `#166534`, `#DCFCE7`, `#92400E`, `#FEF3C7`, `#B91C1C`, `#FEE2E2`, `#1D4ED8` |
| Focus | `focus-ring` | `2px solid #2563EB`, 2 px offset |
| Typography | family | system UI stack: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` |
| Type scale | xs/sm/base/lg/xl/2xl | 12/14/16/20/24/32 px |
| Weights | regular/medium/semibold/bold | 400/500/600/700 |
| Spacing | 1–8 | 4/8/12/16/24/32/48/64 px |
| Radius | sm/md/lg/pill | 4/8/12/999 px |
| Elevation | none/low/medium | 0, `0 1px 2px rgba(15,23,42,.08)`, `0 8px 24px rgba(15,23,42,.12)` |
| Motion | fast/normal | 120/200 ms ease-out |

Example values are proposals for visual review; contrast must be verified (see §10). Status is never conveyed by colour alone.

### 4.2 Reusable components

Components are implemented with **shadcn** (ADR-0009), adapted to the tokens and
states below. Each component must pass a WCAG 2.2 AA audit before release.

| Component | Purpose | Key states |
| --- | --- | --- |
| `AppShell` | Header, main landmark, footer, skip link, optional staff sidebar. | Default, staff, signed-out. |
| `Button` / `IconButton` | Primary actions; icon-only controls with accessible names. | Default, hover, focus, disabled, loading. |
| `TextField` / `Select` / `DateField` | Form inputs with labels, hints and errors. | Default, focus, error, disabled. |
| `FormField` | Label + control + hint + inline error wrapper. | Default, invalid. |
| `Alert` | Inline informational/success/warning/error banner. | Info, success, warning, danger. |
| `StatusBadge` | Booking/payment/journey state with text and colour. | RESERVED, PAYMENT_FAILED, CONFIRMED, EXPIRED, active/inactive. |
| `Card` | Content grouping on dashboards and result lists. | Default, clickable. |
| `DataTable` | Responsive table with semantic headers; cards below `md`. | Loading, empty, error, paginated. |
| `Pagination` | Page navigation for lists. | Default, disabled edges. |
| `Skeleton` / `Spinner` | Loading placeholders and in-progress buttons. | Loading. |
| `EmptyState` | Illustration-free message plus primary next action. | No results/no bookings/no journeys. |
| `ErrorState` | Recoverable page/section error with retry. | 400/403/404/409/500. |
| `ConfirmDialog` | Confirmation for deactivation/deletion and role change. | Open, confirming, cancelled. |
| `StepIndicator` | Progress through reserve → pay → confirm. | Current, complete, upcoming. |
| `PaymentPendingPanel` | Explains asynchronous verification and polling. | Waiting, confirmed, timed out. |

---

## 5. Global interaction states

### 5.1 Loading
- Buttons show a spinner and are disabled while a command is in flight.
- Lists show skeleton rows preserving layout; forms keep user input.
- Search results show skeleton cards, not a blank page.
- Never submit the same idempotent command twice from a double click.

### 5.2 Empty
| Context | Message | Primary action |
| --- | --- | --- |
| No search results | "No journeys match these details." | "Change search" |
| No bookings | "You have no bookings yet." | "Search journeys" |
| No journeys (staff) | "No journeys have been created." | "Create journey" |
| No users (admin) | "No users found." | None / adjust filter |

### 5.3 Error mapping
| API code / status | User-facing message | Action |
| --- | --- | --- |
| `VALIDATION_ERROR` / 400 | Field-level message from `error.details`. | Correct input. |
| `UNAUTHENTICATED` / 401 | "Your session has ended." | Re-authenticate dialog; preserve form. |
| `FORBIDDEN` / 403 | "You don't have access to this page." | Return to safe page. |
| `NOT_FOUND` / 404 | "We couldn't find that item." | Back to list. |
| `SEAT_UNAVAILABLE` / 409 | "That seat was just taken. Choose another." | Refresh availability. |
| `DUPLICATE_EMAIL` / 409 | "An account with this email already exists." | Go to login. |
| `IDEMPOTENCY_CONFLICT` / 409 | "This request changed. Please review and retry." | Reload/confirm. |
| `EXPIRED_RESERVATION` / 409 | "This reservation has expired." | Start a new search. |
| `JOURNEY_HAS_BOOKINGS` / 409 | "This journey has bookings and cannot be deleted." | Close. |
| `CAPACITY_BELOW_IN_USE` / 409 | "Capacity cannot be reduced below seats already in use." | Adjust value. |
| `PAYMENT_VERIFICATION_FAILED` / 400 | "Payment could not be verified." | No retry in MVP; the reservation will expire. |
| `500` | "Something went wrong. Please try again." | Retry / support TBD. |

### 5.4 Pending/payment state
- After returning from the provider, the UI calls `getBooking` and shows "Payment being verified" while status is still `RESERVED`.
- Poll with backoff; stop after a configured timeout (TBD) and show current status with "Check again" rather than claiming success.
- The UI must not treat a return URL or query parameter as proof of payment.

---

## 6. Passenger screen specifications

### P1 — Search home
- **Purpose:** enter origin, destination and travel date.
- **Content:** three-field form, primary "Search journeys" button, short scope notice ("Seat-only booking; no cancellation or refund" — exact wording TBD).
- **Responsive:** fields full width below `md`; inline three-column at `lg`.
- **States:** validation errors inline; loading skeleton after submit; empty results redirect to P4 empty state.
- **API:** `searchJourneys`.
- **A11y:** labelled fields, `autocomplete` for nothing sensitive, date format hint, errors announced via `aria-live`.

### P2 — Register
- **Purpose:** create passenger account.
- **Content:** email, password, confirm password (approved policy: 8–128 characters), submit; link to P3.
- **States:** duplicate email error, validation errors, success → P3 with message.
- **API:** `registerPassenger`.
- **A11y:** password show/hide control with accessible label; client-side validation mirrors server rules.

### P3 — Log in
- **Purpose:** obtain a BetterAuth-issued JWT bearer token; staff use the same screen.
- **Content:** email, password, submit; registration link for passengers.
- **States:** generic failure message (no field hint); 401 re-auth dialog if invoked from another screen.
- **API:** `login`.
- **A11y:** no autocomplete for sensitive fields beyond standard `current-password`.

### P4 — Journey results
- **Purpose:** choose a journey.
- **Content:** cards/table with code, route, times, fare, seats available, active status hidden from passengers; "Select" action.
- **Responsive:** cards on mobile, table at `md`+.
- **States:** loading skeleton; empty state; error banner; fully booked rows show disabled action with "No seats available".
- **API:** `searchJourneys`, then `getSeatAvailability` on selection.
- **A11y:** semantic headings, row/card names include route and time for screen readers.

### P5 — Reserve seat
- **Purpose:** select a seat and submit passenger details.
- **Content:** available seat picker (assumes passenger selection; system assignment **TBD**), passenger name, passenger email, fare summary, hold notice ("Reservation held for HOLD_MINUTES" — value **TBD**), "Reserve" button.
- **Responsive:** seat grid wraps; summary sticky at `lg`.
- **States:** 409 seat taken → refresh picker; validation errors; loading; success → P6.
- **API:** `getSeatAvailability`, `createBooking` with `Idempotency-Key`.
- **A11y:** seat buttons have accessible names ("Seat 12, available"); focus remains on picker after conflict.

### P6 — Payment checkout and return
- **Purpose:** initiate test-mode payment and handle provider return.
- **Content:** order summary (fare, currency, booking ref), "Pay" button, pending panel after return.
- **Behaviour:** no amount input; no client-supplied status; provider-hosted flow only. Reuse the same idempotency key for retries of the same payment attempt.
- **States:** initiation failure, pending verification, confirmed, expired; no refund or cancel action.
- **API:** `initiatePayment`, `getBooking`.
- **A11y:** status changes announced; do not auto-redirect without user action.

### P7 — My bookings
- **Purpose:** list the signed-in passenger's bookings.
- **Content:** status badge, journey, seat, fare, date, "View" action.
- **States:** empty state; loading; error; 401 re-auth.
- **API:** `listOwnBookings`.
- **A11y:** table captions; status text not colour-only.

### P8 — Booking detail / ticket
- **Purpose:** show the confirmed result and current status.
- **Content:** journey, seat, fare, owner details, status, reservation/expiry/confirmation timestamps, and a note that no cancellation or refund is available (content **TBD**). Email delivery failures are observable in logs/metrics only; no staff email-status field is shown.
- **Ticket definition:** confirmed booking record + confirmation email only; no QR/boarding pass.
- **States:** `RESERVED` shows "Pay now"; `PAYMENT_FAILED` shows unpaid status; `EXPIRED` terminal; `CONFIRMED` terminal.
- **API:** `getBooking`.
- **A11y:** definition list for details; print stylesheet optional (TBD).

---

## 7. Administrator dashboard specifications

### A1 — Staff sign-in
Reuses P3. After login, role from the token determines navigation; no client-supplied role is honoured.

### A2 — Dashboard hub
- **Purpose:** role-aware landing page.
- **Content:** cards linking to Journey management, All bookings, and User management (admin only). Show only data available from approved APIs; no invented analytics.
- **States:** loading counts only if fetched; otherwise static navigation cards.
- **A11y:** each card is a real link/button with descriptive name.

### A3 — Journey management list
- **Purpose:** view, create, update, deactivate and (subject to approval) delete journeys.
- **Content:** table with code, route, date, fare, capacity, seats available, active flag, actions.
- **Actions:** Create, Edit, Deactivate/Activate. No delete action exists in MVP.
- **States:** 409 if journey has bookings or capacity below in-use; empty state; loading; error.
- **API:** `searchJourneys` (staff view), `createJourney`, `updateJourney`.
- **A11y:** table headers, keyboard-accessible row actions.

### A4 — Journey editor
- **Purpose:** create or edit a journey.
- **Content:** code, travel date, origin, destination, departure/arrival, fare, currency, capacity (1–100), active toggle.
- **Validation:** client mirrors API constraints; time-order and past-date rules **TBD**.
- **States:** inline errors; 409 capacity conflict; success returns to A3.
- **API:** `createJourney` / `updateJourney`.
- **A11y:** grouped fieldsets, date/time hints, error summary at top.

### A5 — All bookings
- **Purpose:** read-only staff view of bookings.
- **Content:** filter by journey id and status; table with owner, journey, seat, amount, status, timestamps.
- **States:** empty, loading, error; no state-change controls.
- **API:** `listAllBookings`.
- **A11y:** filter labels; status text; no PII beyond authorised staff scope.

### A6 — User management (admin only)
- **Purpose:** list users and change roles.
- **Content:** user table with email and role; role select per row; save action with `ConfirmDialog`.
- **Guardrails:** self-role-change and removal of last admin are forbidden (FR-008); show disabled action with "Not available".
- **States:** 403 for non-admin; 404 for missing user; 409 invalid/role conflict; success banner.
- **API:** `listUsers`, `changeUserRole`.
- **A11y:** role change is a labelled form control, not a colour-only badge.

---

## 8. Accessibility requirements

Target: **WCAG 2.2 AA** is approved. Language and browser-support expectations remain TBD.

- Semantic landmarks: `header`, `nav`, `main`, `footer`; skip-to-content link.
- Logical heading order; one `h1` per screen.
- All interactive elements keyboard reachable with visible focus ring.
- Form labels programmatically associated; errors linked via `aria-describedby` and announced via `aria-live="polite"`.
- Status conveyed by text plus colour; never colour alone.
- Minimum contrast 4.5:1 for normal text, 3:1 for large text and UI components (verify token values).
- Touch targets ≥44×44 px; no content trapped behind hover-only controls.
- Respect `prefers-reduced-motion`; no auto-refresh that moves focus.
- Tables use `caption`, `thead`, `th scope`; mobile card view preserves the same information.
- Date and time formats are explicit; time-zone rule **TBD**.

---

## 9. UI-specific security and consistency rules

- No sensitive data in URLs; booking references are opaque ids.
- Never render raw API error messages containing internal details; use the mapping in §5.3.
- Generate and store an `Idempotency-Key` per command attempt; reuse on retry.
- Disable submit while in flight to prevent duplicate reservations/payments.
- Do not expose provider credentials, webhook secrets or internal token in the client.
- Show 404, not 403, for foreign bookings (no existence leak).
- Do not offer cancellation, refund or waitlist controls; confirmed bookings are final.

---

## 10. UI acceptance criteria

| ID | Criterion |
| --- | --- |
| UAC-01 | All passenger and admin screens are usable at 360 px width without horizontal scrolling (tables become cards). |
| UAC-02 | Search, reserve, pay and booking-detail flows match the approved flows in `04-user-flows.md`. |
| UAC-03 | No screen displays "confirmed" until the verified payment path has updated booking status. |
| UAC-04 | Seat conflict shows a recoverable message and returns the user to the seat picker. |
| UAC-05 | Duplicate form submission creates at most one booking or payment attempt. |
| UAC-06 | Empty, loading and error states exist for every list and form. |
| UAC-07 | IDOR attempts produce a generic not-found screen, not a forbidden page with details. |
| UAC-08 | Staff-only navigation is hidden and server-refused for passengers. |
| UAC-09 | Keyboard-only users can complete search → reserve → pay → view booking. |
| UAC-10 | Form errors are announced and linked to their inputs. |
| UAC-11 | Status badges include text and meet contrast requirements. |
| UAC-12 | No cancellation, refund, waitlist, QR or boarding-pass control is present. |
| UAC-13 | Payment pending state polls booking status and does not trust the provider return URL. |
| UAC-14 | Session expiry preserves form data and offers re-authentication. |
| UAC-15 | Admin capacity/deletion conflicts display the specific recovery message from §5.3. |

---

## 11. TBD items affecting UI

1. Whether search requires authentication.
2. Passenger seat selection vs system-assigned seat.
3. Reservation hold duration (`HOLD_MINUTES`) display text.
4. Exact email wording and booking-terms notice.
5. Payment return URL behaviour and polling timeout.
6. Time-zone and date display rules.
7. Exact SSLCommerz checkout display requirements.
8. Journey capacity-update and reduction-floor messaging.
9. Authentication refresh strategy messaging.
10. BetterAuth version/config and shadcn component audit findings.

Resolved: shadcn as component library, BetterAuth with JWT, WCAG 2.2 AA, password policy (8–128 chars), admin role-change guards, and no journey deletion.

---

*End of UI/UX specification. No application code has been written and no approved
business rule or architecture has been changed.*
