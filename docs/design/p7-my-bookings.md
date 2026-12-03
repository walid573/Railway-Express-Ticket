# P7 — My Bookings — Screen Design

| Field | Value |
| --- | --- |
| Document | `docs/design/p7-my-bookings.md` |
| Status | Working design artifact — not an approved baseline and not application code |
| Basis | `docs/09-ui-spec.md` §6 P7, §5, §8–§10; `docs/07-api-spec.yaml`; `docs/03-business-rules.md` |
| Scope | Layout, states, copy, accessibility and traceability for the owner booking list |

Paste the Stitch prompt in `docs/design/google-stitch-prompts.md` (Prompt 7) into
[Google Stitch](https://stitch.withgoogle.com) for visual exploration. Generated HTML/CSS is a
visual reference only — the approved client uses shadcn (ADR-0009); nothing here is committed
as application code.

## 1. Purpose and data

The signed-in passenger sees **only their own bookings**, fetched with `GET /bookings`
(`listOwnBookings`). Owner identity comes from the verified JWT, never from a request field.

Display only approved `Booking` fields: status, journey summary (code, route, travel date),
seat number, fare snapshot (`amountMinor` + `currency`) and reservation date. A `View` action
opens P8 booking detail. No cancellation, refund, waitlist or state-change action exists.

## 2. Desktop layout — captioned table

```
My bookings                                              [Sign out]
Your bookings
┌────────────────────────────────────────────────────────────────────────┐
│ Status        │ Journey                  │ Seat │ Fare       │ Date   │ Action │
├───────────────┼──────────────────────────┼──────┼────────────┼────────┼────────┤
│ CONFIRMED     │ RC 12  Delhi → Jaipur    │ 14   │ 1250 INR   │ 12 Dec │ View   │
│ RESERVED      │ RC 18  Delhi → Jaipur    │ 07   │ 1250 INR   │ 14 Dec │ View   │
│ PAYMENT_FAILED│ RC 21  Mumbai → Pune     │ 03   │ 900 INR    │ 15 Dec │ View   │
│ EXPIRED       │ RC 09  Delhi → Jaipur    │ 22   │ 1250 INR   │ 10 Dec │ View   │
└───────────────┴──────────────────────────┴──────┴────────────┴────────┴────────┘
```

- `<caption>Your bookings</caption>`, `<thead>` with `th scope="col"`, one `h1` = "My bookings".
- Status is a **text badge** with a restrained tone; colour is never the only signal.
- Equal outer margins, 1200 px max content width, 24–32 px gutters, 16 px minimum at `xs`.
- No stored or invented fields; no analytics, no pagination control (strategy TBD, AS-06).

## 3. Mobile layout — stacked cards at 360 px

```
My bookings

┌──────────────────────────────────────────┐
│ CONFIRMED                                │
│ RC 12 · Delhi → Jaipur                   │
│ 12 Dec · Seat 14                         │
│ 1250 INR                                 │
│ [ View ]                                 │
└──────────────────────────────────────────┘
┌──────────────────────────────────────────┐
│ RESERVED                                 │
│ RC 18 · Delhi → Jaipur                   │
│ 14 Dec · Seat 07                         │
│ 1250 INR                                 │
│ [ View ]                                 │
└──────────────────────────────────────────┘
```

- Cards preserve exactly the table information; no horizontal scrolling at 360 px.
- One primary `View` action per card, minimum 44×44 px touch target.
- Sentence case, no coloured-only status, no icon-only controls without accessible names.

## 4. States and copy

| State | Treatment | User-facing copy |
| --- | --- | --- |
| Loading | Skeleton rows/cards in the final shape; preserve navigation. | No separate text needed. |
| Empty | One quiet block with a single action. | "You have no bookings yet." + "Search journeys" |
| Error 500 | Banner with retry; list left intact. | "Something went wrong. Please try again." |
| 401 | Re-authenticate dialog; preserve current screen and any form data. | "Your session has ended." |
| 403 | Generic notice, no protected data rendered. | "You don't have access to this page." |
| Foreign / missing booking | Generic not-found screen with a route back to the list. | "We couldn't find that item." |

Status badges read `RESERVED`, `PAYMENT_FAILED`, `CONFIRMED`, `EXPIRED` — the approved MVP
states only. No cancelled or refunded state is shown.

## 5. Interaction and security rules

- `View` navigates to P8 for an owner-scoped booking id; a foreign or random id yields the
  not-found copy above, never a forbidden page with details (FR-006, FR-009, AC-SEC-03).
- No client-supplied owner, status, amount or role is rendered or used for a decision.
- No provider secrets, internal tokens or raw API error details appear in the UI.
- No cancellation, refund or waitlist control; confirmed bookings are final (UAC-12).
- Status changes are reported by the server; the list never invents a confirmation.

## 6. Accessibility checklist

- One `h1`, logical heading order, skip link via `AppShell`, semantic `table`/`caption`/`th`.
- All controls keyboard reachable with visible focus ring; errors announced via `aria-live`.
- Status text plus colour; contrast ≥4.5:1 for text and ≥3:1 for UI components.
- 44×44 px targets; no hover-only content; `prefers-reduced-motion` respected.
- Mobile card view carries the same information as the desktop table.
- Verifies UAC-01, UAC-06, UAC-07, UAC-09, UAC-10, UAC-11 and AC-SEC-03.

## 7. Open items

Search authentication, exact result-field set, time-zone/date display and token values remain
TBD in `docs/09-ui-spec.md` §11. Do not resolve them in a visual design.
