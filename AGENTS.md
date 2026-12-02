# AGENTS.md — Working Agreement

Read only the docs relevant to the task; make small verifiable changes; report files changed,
checks run and remaining issues. Do not narrate routine steps.

## 1. Context and approved architecture

Showcase app; test-mode payments only, no real passengers or money. Approved (ADR-0001…0009):
Next.js + shadcn **pure client**; Express + strict TypeScript server (one logical service);
MongoDB Atlas replica set; BetterAuth JWT bearer tokens; SSLCommerz test adapter; two
independent repos (`client/`, `server/`), two Vercel projects, no monorepo.

Authority: `docs/02-requirements.md` and `docs/03-business-rules.md`; approved architecture in
`docs/05-architecture.md` + `docs/decisions/`; baselines `06` DB, `07` API, `08` security/tests,
`09` UI; sequencing `10-roadmap.md` + `TASKS.md`. `docs/plan.md` is unapproved — ignore it.

**Before work:** read the matching `TASKS.md` task and only the docs it references; check status
and dependencies; never start `BLOCKED` — report its gate ID. Ask before scope, requirement or
architecture changes. Open SRS §9 items are TBD; invent no policy or provider capability.
Planning only: no code or deployment without explicit approval.

## 2. Coding standards and TypeScript

Strict TypeScript; no `any` at boundaries; derive types from schemas; validate all input at the
boundary. Server owns domain logic and authority; client is a pure consumer — no duplicated
rules. Small modules, adapters for providers, project ESLint/Prettier when scaffolds exist.
No new dependency or technology without approval.

## 3. Security and validation

Server derives role, ownership, fare and payment truth; client values are ignored. Verify JWT
signature, expiry, issuer and audience; 401 invalid, 403 insufficient role, 404 for
foreign/nonexistent resources. Track only `.env.example`; no secrets in source, client, logs or
responses; redact PII. Verify webhooks against the raw body before ledger insertion; reject
unverified, forged or mismatched payloads.

## 4. Database consistency

Atlas transactions and atomic updates. Seat allocation uses CAS `AVAILABLE → HELD` with
expected `version`; partial unique index is the backstop. All writes use expected status +
version; zero modified count means conflict. Expiry checks stored success, releases only the
owning booking, never a confirmed seat. Fare snapshot immutable. Notification ledger dedupes
by id and records an outcome. Follow `docs/06-database-design.md`; no provider call inside a
transaction.

## 5. Booking and payment invariants

One booking = one seat = one ticket; at most 100 seats; no per-person cap; whole-journey
inventory. Confirm only on a verified, matching provider notification — never a client
assertion. No retry after `PAYMENT_FAILED`. Late success: flag, no auto-confirm, no refund.
Duplicates: one state change, one email, success prevails. No cancellation, refund, waitlist,
live payment, QR code or physical ticket.

## 6. Testing and documentation

Tests plus evidence required. Gates: typecheck, lint/format, contract tests in both repos,
unit/integration on a test replica set, auth/IDOR, concurrent reservation, webhook idempotency,
seven E2E scenarios. `COMPLETED` means green evidence and synchronised docs, not mere code.
Keep `06`, `07`, `10-roadmap.md` and `TASKS.md` in sync; update only status in `TASKS.md`, with
`BLOCKED` naming its gate.

## 7. Git and commit conventions

Use `type(scope): subject` (`feat`, `fix`, `docs`, `test`, `chore`, `refactor`) and reference
`TASK-###`. Keep commits atomic; run relevant checks first. Never commit `.env*`, secrets,
credentials or generated output. No force-push, history rewrite, destructive operation or
deployment without explicit approval. Documentation stays at the root; `client/` and `server/`
remain independent.
