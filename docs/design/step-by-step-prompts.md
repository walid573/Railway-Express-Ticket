# Design Prompts — Railway Express Tickets

| Field | Value |
| --- | --- |
| Document | `docs/design/step-by-step-prompts.md` |
| Status | Working aid — **not** an approved design baseline |
| Basis | `docs/09-ui-spec.md`, `docs/04-user-flows.md`, `docs/07-api-spec.yaml`, `docs/02-requirements.md`, ADR-0009 |
| Scope | Ordered, copy-paste prompts that produce **design artifacts only** — no application code |

Feed one step at a time and keep each output as the input to the next. Outputs are markdown
specifications, token tables, copy decks and ASCII wireframes — never code or new dependencies.

## Rules that apply to every prompt

- Read `AGENTS.md`, the relevant `TASKS.md` task, and only the documents named in that step.
- `docs/02-requirements.md` and `docs/03-business-rules.md` are authoritative; `docs/09-ui-spec.md`
  defines screens, tokens and UAC-01…15; `docs/plan.md` is unapproved and must be ignored.
- Use **shadcn** components and the approved token groups in `09-ui-spec.md` §4.1. Add no styling
  library, framework, icon set, font service or other dependency.
- No cancellation, refund, waitlist, live payment, QR code or boarding-pass control. Never show
  "confirmed" before a verified payment notification; never trust a provider return URL.
- Design for 360 px first and WCAG 2.2 AA: visible focus, keyboard order, text plus colour for
  status, 44×44 px targets, announced errors, `prefers-reduced-motion`.
- Leave every SRS/UI TBD item as TBD. Invent no railway policy, numeric value, email wording or
  payment-provider capability.
- Be concise: report decisions and evidence, not narration.

---

## Step 0 — Preflight brief

**Read:** `AGENTS.md`, `docs/01-overview.md`, `docs/09-ui-spec.md` §1–2, `TASKS.md`.

> Summarise this project in at most 10 lines: purpose, users and roles, approved stack, the
> primary passenger task, the screen inventory (P1–P8, A1–A6), and all current TBD items that
> affect design. State that this is a design-artifact exercise with no code. Do not propose new
> features or resolve TBD items.

**Output:** short brief. **Gate:** no code, no invented policy, no resolved TBD.

## Step 1 — Subject inventory and art direction

**Read:** `docs/01-overview.md`, `docs/09-ui-spec.md` §4.1.

> List 8–12 things that belong to *this* railway showcase and no generic booking app: the
> timetable, route, seat number, fare snapshot, hold, ticket-by-email, 100-seat cap, test-mode
> payment, staff-seeded roles, and the no-cancellation constraint. Write one sentence of the
> form "On this screen, **[subject artefact]** becomes **[layout device]**." Then propose a
> compact design plan: 4–6 named hex values mapped to the approved colour token roles, a type
> scale using the approved family and sizes, one layout concept with an ASCII wireframe, and
> one memorable element. State which generic defaults you rejected and why.

**Output:** idea sentence, direction summary, token proposal, wireframe. **Gate:** re-check the
plan against `09-ui-spec.md` §4.1; verify contrast for text and UI; keep the boldness in one
element.

## Step 2 — Information architecture and navigation

**Read:** `docs/09-ui-spec.md` §2, `docs/04-user-flows.md`.

> Produce the navigation map and screen flow from the approved diagram. Specify header links
> for signed-out passengers, signed-in passengers, operators and admins, including when the
> staff link appears. Define behaviour for 401 (re-authentication dialog preserving form data)
> and 403 (generic access notice, no protected data). One `h1` per screen.

**Output:** role-by-role navigation table and flow diagram. **Gate:** staff-only links hidden and
server-refused for passengers (UAC-08); no invented screens.

## Step 3 — Design system and shadcn mapping

**Read:** `docs/09-ui-spec.md` §4.1–4.2, §8.

> Create a token table (colour, status, focus, typography, spacing, radius, elevation, motion)
> using the approved example values as the starting point. Map every component in §4.2 to a
> shadcn primitive and list its required states. Add an audit checklist for keyboard access,
> focus visibility, status text-plus-colour, contrast and reduced motion.

**Output:** token table, component-mapping table, audit checklist. **Gate:** no new library;
shadcn audit explicitly required before release.

## Step 4 — Copy deck

**Read:** `docs/09-ui-spec.md` §5.2–5.4, §9, `docs/03-business-rules.md` §5–6.

> Write user-facing copy for: primary actions, the four empty states, all error mappings from
> §5.3, status badges, the pending-payment panel, and the no-cancellation notice. Use sentence
> case, active voice and plain verbs; say exactly what happens. Do not invent email content,
> booking terms, provider messages or a phone number. Keep status honest: "Payment being
> verified", never "confirmed" while `RESERVED`.

**Output:** copy deck keyed by screen and state. **Gate:** no apology, no vague failure, no
invented content; errors do not expose internals.

## Step 5 — Responsive framework

**Read:** `docs/09-ui-spec.md` §3.

> Specify layout rules for `xs` (360–639), `sm`, `md`, `lg`, `xl`: column counts, gutters, max
> width, table-to-card behaviour, sticky actions and touch-target sizes. Give one ASCII
> wireframe at 360 px and one at desktop for a results list.

**Output:** breakpoint table and two wireframes. **Gate:** UAC-01 — usable at 360 px with no
horizontal scrolling.

## Step 6 — Passenger screens P1–P8

**Read:** `docs/09-ui-spec.md` §6, `docs/07-api-spec.yaml` paths `/journeys`, `/bookings`,
`/bookings/{bookingId}/payments`, `/auth/*`; `docs/04-user-flows.md` §§1–5.

> For each screen in turn — P1 Search home, P2 Register, P3 Log in, P4 Journey results,
> P5 Reserve seat, P6 Payment checkout/return, P7 My bookings, P8 Booking detail/ticket —
> produce a screen specification containing: purpose, approved content, API operations used,
> every loading/empty/error/success state, accessibility notes, and a 360 px plus desktop
> ASCII wireframe. For P5, assume passenger seat selection but mark system assignment TBD.
> For P6, show the pending panel and polling without treating the return URL as proof. For P8,
> define the ticket as the confirmed booking plus email; no QR or boarding pass.

**Output:** eight screen specs. **Gate:** UAC-02–07, UAC-13–14; every state exists; no phantom
features; duplicate submission disabled; idempotency key generated per attempt.

## Step 7 — Staff screens A1–A6

**Read:** `docs/09-ui-spec.md` §7, `docs/03-business-rules.md` §9, `docs/07-api-spec.yaml`
`/admin/*`.

> Specify A2 Dashboard hub, A3 Journey list, A4 Journey editor, A5 All bookings (read-only),
> and A6 User management (admin only); A1 reuses P3. Include role-aware navigation, the
> 409 messages for journey conflicts, the ConfirmDialog for role changes, and disabled actions
> for self-role-change and last-admin removal. Do not include a delete-journey action.

**Output:** five screen specs. **Gate:** UAC-08, UAC-12, UAC-15; no staff control changes
booking state directly; no invented analytics or counts.

## Step 8 — Global state matrix

**Read:** `docs/09-ui-spec.md` §5.

> Produce one matrix with rows for every screen and columns for loading, empty, validation
> error, 401, 403, 404, 409 conflict, 500 and success. Reference the exact user-facing message
> from the Step 4 copy deck. Define: button disabled while in flight, skeleton rows, seat
> conflict returning focus to the picker, 401 preserving form data, payment pending polling
> with backoff and a "Check again" fallback.

**Output:** state matrix. **Gate:** UAC-05/06/14; no screen shows a blank page while loading.

## Step 9 — Accessibility audit

**Read:** `docs/09-ui-spec.md` §8 and §10, `docs/08-quality-security.md` §6.

> Audit every spec from Steps 6–8 against WCAG 2.2 AA: landmarks, skip link, one `h1`, heading
> order, labels and `aria-describedby`, `aria-live` errors, focus ring, keyboard completion of
> search → reserve → pay → view, text-plus-colour status, 4.5:1 / 3:1 contrast, 44×44 px
> targets, table captions and mobile card equivalence, reduced motion. Report pass/fail per
> screen with a concrete fix for each failure.

**Output:** audit table. **Gate:** zero unresolved failures; UAC-09–11 verified.

## Step 10 — Security and consistency review

**Read:** `docs/09-ui-spec.md` §9, `AGENTS.md` §§3–5, `docs/07-api-spec.yaml` `Error`.

> Check every spec for: no secrets or provider/internal tokens in the client or URLs; no raw
> API errors; no client-supplied role, amount, status or owner; 404 for foreign bookings;
> idempotency keys generated per attempt and reused on retry; confirmed bookings immutable;
> no cancellation, refund or waitlist controls; no QR/boarding pass. Report findings with the
> affected screen and fix.

**Output:** review checklist. **Gate:** no finding left open; no business logic placed in the
client.

## Step 11 — Critique and refine

**Read:** outputs from Steps 1–10.

> Review the design as a stranger: at 1440, 768 and 390 px, can someone say within five seconds
> what the screen is and what to do? Check one dominant element per screen, equal outer margins,
> no empty half-screen, headings on every section, full content in every state, and no generic
> card/badge/gradient default. Critique the three biggest problems, revise the specs, and repeat
> at most three rounds. If browser inspection tooling is available, capture screenshots; if not,
> say so and review the wireframes explicitly.

**Output:** critique plus revised specs. **Gate:** three rounds maximum; report what changed.

## Step 12 — Handoff package

> Assemble the final package: preflight brief, subject/idea statement, token table, navigation
> map, shadcn component mapping, copy deck, breakpoint rules, all 14 screen specs, state matrix,
> accessibility audit, security review, critique rounds, and a register of unresolved TBD items
> with the document that owns each decision. Add a traceability row per screen to UAC IDs and
> FR IDs. Do not edit approved documents; put only this package under `docs/design/`.

**Output:** `docs/design/` handoff artifacts. **Gate:** no code, no deployment, no requirement
change; every TBD still owned by an approved decision gate.
