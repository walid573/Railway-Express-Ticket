# Google Stitch Prompts — Railway Express Tickets

| Field | Value |
| --- | --- |
| Document | `docs/design/google-stitch-prompts.md` |
| Status | Working aid — not an approved design baseline |
| Basis | `docs/09-ui-spec.md`, `docs/04-user-flows.md`, ADR-0009, Stitch prompt guide |
| Scope | Copy-paste prompts for visual design exploration only |

**Use:** paste one prompt block at a time into [Google Stitch](https://stitch.withgoogle.com).
Each block follows Stitch's three layers: **Anatomy** (structure), **Vibe** (aesthetic),
**Content** (data). Start with Prompt 1, then refine one screen at a time. Stitch tends to
rebuild a layout if you ask for several changes in one prompt — keep edits small and save a
screenshot after each good result.

> Generated HTML/CSS is a **visual reference only**. It is not the approved stack: the client
> is Next.js with shadcn components (ADR-0009), and no application code is authorised yet.
> Do not paste Stitch output into `client/`.

## Non-negotiable constraints in every prompt

- Showcase app; test-mode payments only; no real passengers or money.
- No cancellation, refund, waitlist, QR code or boarding-pass control.
- Never show "confirmed" until a verified payment notification; a provider return URL is not
  proof. Failed payment has no retry. Late success is flagged, not auto-confirmed.
- Maximum 100 seats per journey; one seat per booking; no seat classes or per-person cap.
- Leave unresolved items as TBD: hold duration, seat-selection method, search authentication,
  email wording, payment polling timeout, time zone, capacity messaging.
- 360 px first, WCAG 2.2 AA, visible focus, text plus colour for status, 44×44 px touch targets.
- Avoid generated-page defaults: cream-and-terracotta, acid green, gradients, glass panels,
  emoji, uppercase micro-labels, rows of identical icon cards, soft grey shadows, tracked-out
  eyebrows, and "→" appended to links.

---

## Prompt 1 — Global theme and shell

> Design a calm, precise, civic transit booking web app called Railway Express Tickets.
> Anatomy: a plain header with a wordmark, links Search / My bookings / Sign in, one primary
> action, and a main area with equal outer margins; a single column at 360 px and a 1200 px
> max width on desktop. Vibe: trustworthy, quiet, timetable-inspired, ink-and-paper clarity —
> not generic SaaS. Content: a portfolio showcase for railway seat booking with test-mode
> payments only. Use a flat palette: deep blue #1D4ED8 for actions, near-white #F8FAFC
> background, dark ink #0F172A text, and one restrained field colour for status. Use a clean
> humanist system sans-serif, sentence-case labels, visible focus rings and 44 px touch
> targets. No gradients, glass, shadows at rest, emoji or decorative serif.

## Prompt 2 — Search home (P1)

> On the search home screen, place one large, confident headline that says what this is, then a
> single three-field form for origin, destination and travel date with a "Search journeys"
> button. Add one short plain note: seat-only booking, no cancellation or refund. Make a
> timetable-and-seat-grid motif the one memorable visual detail and keep everything else
> quiet. Use a three-column form on desktop and stacked fields at 360 px. Show inline
> validation and an announced error message; no placeholder marketing copy.

## Prompt 3 — Journey results (P4)

> Design the journey results screen as a real timetable-like list, not a card grid. Each row
> shows service code, route, departure and arrival times, fare and seats remaining, with a
> "Select" action. Fully booked rows show a disabled "No seats available" action. Show a
> skeleton list in the same row shape while loading, and an empty state: "No journeys match
> these details." with a "Change search" action. Keep status and availability as text, not
> colour alone. No filters that were not requested.

## Prompt 4 — Reserve seat (P5)

> Design the seat reservation screen: a seat grid where each seat is a real button with an
> accessible name like "Seat 12, available", plus passenger name, passenger email, a fare
> summary, a hold notice with a placeholder duration marked TBD, and a "Reserve" button. On a
> seat conflict, show "That seat was just taken. Choose another." and return focus to the
> picker. Disable the button while submitting so a double click cannot create two bookings.
> No per-person limit, no seat classes and no waitlist.

## Prompt 5 — Payment checkout and return (P6)

> Design a payment checkout screen with an order summary — fare, currency, booking reference —
> and one "Pay" button. There is no amount input and no card form; the provider hosts payment.
> After returning from the provider, show a pending panel reading "Payment being verified"
> with a quiet progress indication and a "Check again" fallback. Never show "confirmed" from
> the return URL. Show confirmed, expired and unverified states honestly. No refund or cancel
> control.

## Prompt 6 — Registration and login (P2/P3)

> Design a quiet two-screen registration and login pair. Registration: email, password, confirm
> password (8–128 characters), submit and a link to sign in. Login: email, password, submit and
> a registration link. Failed login shows one generic message with no field hint. Use labelled
> fields, visible focus, errors announced next to their inputs, and standard password
> autocomplete. No social login, no complexity meter, no uppercase micro-labels.

## Prompt 7 — My bookings (P7)

> Design the "My bookings" screen as a scannable list with status text badges — RESERVED,
> PAYMENT_FAILED, CONFIRMED, EXPIRED — plus journey, seat, fare and a "View" action. Empty
> state: "You have no bookings yet." with a "Search journeys" action. Use a captioned table on
> desktop and stacked cards on mobile. A foreign or missing booking shows "We couldn't find
> that item.", never a forbidden page with details.

## Prompt 8 — Booking detail as ticket (P8)

> Design the booking detail screen as the ticket: journey, seat, fare, owner details, status,
> and reservation, expiry and confirmation timestamps, with a plain note that no cancellation
> or refund is available. Confirmed is the only ticket state; no QR code, no boarding pass and
> no print-first treatment. RESERVED shows "Pay now"; CONFIRMED and EXPIRED are terminal and
> offer no changes. Do not show email delivery status.

## Prompt 9 — Staff journey management (A2–A4)

> Design the staff journey management screen: a dense but readable table with code, route,
> travel date, fare, capacity, seats available, active flag, and Edit and Deactivate actions.
> There is no Delete action. Add a journey editor form with grouped fields, inline validation
> and a conflict message: "Capacity cannot be reduced below seats already in use." Show only
> real fields from the form; no invented analytics cards or vanity numbers.

## Prompt 10 — Staff bookings and users (A5–A6)

> Design a read-only staff "All bookings" table with filters for journey id and status, showing
> owner, journey, seat, amount, status and timestamps, with no state-change controls. Then
> design an admin-only "User management" table with email, role select and a save confirmation
> dialog. Show disabled "Not available" actions for changing your own role and removing the
> last admin. These screens are hidden from passengers entirely.

## Prompt 11 — Accessibility and anti-default refinement

> Refine all screens: one h1 per screen, logical heading order, visible focus ring, full
> keyboard completion of search → reserve → pay → view, errors linked to inputs and announced,
> status conveyed by text plus colour, 4.5:1 text contrast, 44×44 px targets, reduced motion,
> and a 360 px layout with no horizontal scroll. Remove any gradients, glass panels, emoji,
> uppercase micro-labels and rows of identical icon cards. Keep the timetable-and-seat-grid
> motif as the single memorable thing.

## Small follow-up refinements (one at a time)

> Change the primary action colour to #1D4ED8 and keep every other colour unchanged.

> Make all buttons and labels sentence case; remove any tracked-out uppercase labels.

> Make the seat grid the single memorable element; remove all other decoration from that screen.

> Keep mobile at one column with 16 px gutters; desktop content max width 1200 px with equal
> outer margins.

> On the results screen, add a "No seats available" disabled action to fully booked rows only.

> On the payment pending panel, change "Payment being verified" to use plain sentence case and
> keep the "Check again" fallback text unchanged.

---

## Handoff check

Before treating any Stitch output as a design decision, confirm: 360 px works, WCAG 2.2 AA
checks pass, no phantom feature is shown, no TBD was silently resolved, and the visual language
matches `docs/09-ui-spec.md` §4.1. Record which screens were generated and which prompts
produced them; do not import generated code into the repository.
