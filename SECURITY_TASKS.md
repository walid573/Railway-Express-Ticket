# Security task list — Railway Express server APIs

Last updated: 2026-12-11
Scope: `railway-express-tickets-server/src` (APIs under `/api/v1`)

How to use: work top to bottom. Tick a box only when the fix is deployed and the
verification step passes, then add a short note with the commit hash and date.

**Progress: 2 done / 16 open (18 total)**

## Done

- [x] **SEC-001 — Critical — Unauthenticated admin role change / user enumeration**
  - Was: `PATCH /admin/users/:id/role` and `GET /admin/users(:id)` had no auth; anyone could self-promote to admin and read raw user documents (possibly `passwordHash`).
  - Fixed in `5b9ab82`: all `/admin/*` routes behind `authMiddleware() + requireRole(ADMIN)`; `validate(updateUserRoleSchema)`; `serializeUser` whitelist; user-id filter handles Better Auth string ids; deleted unused `admin.routes.ts`.
  - Verified: no token → 401, passenger → 403, admin → 200; invalid role → 400; response has no `passwordHash`.

- [x] **SEC-002 — Critical — Unauthenticated payment init / listing**
  - Was: `GET /payments` returned all payment docs; `POST /payments/init` accepted arbitrary `bookingIds` from anonymous callers.
  - Fixed in `5b9ab82`: listing is admin-only; init requires any valid session plus booking ownership (admin override); `validate(paymentInitSchema)` caps 1–100 valid ObjectIds; deleted unused `bookings.routes.ts`.
  - Verified: no token → 401, other user's booking → 403, invalid id → 400, own booking → 200, admin list → 200.

## High — do next

- [ ] **SEC-003 — Seat double-booking race (TOCTOU)**
  - Where: `modules/bookings/bookings.controller.ts:135-153`, `modules/bookings/bookings.service.ts:24-31,38-59`; no `createIndex` anywhere; atomic primitive exists in `modules/availability/availability.service.ts:32-53` but is unused here.
  - Fix: unique partial index on active bookings `{journeyId, seatNumber}`, or reserve via atomic `findOneAndUpdate` on seats inside a transaction; catch duplicate-key → `409`.
  - Verify: fire N concurrent requests for the same seat — exactly one `201`, rest `409`; no duplicate active bookings in DB.

- [ ] **SEC-004 — Bulk passenger PII on booking list endpoints**
  - Where: `modules/bookings/routes.ts:12,14`, `modules/bookings/bookings.controller.ts:32-35,83-91`; `serializeBooking` returns `passengerName`, `passengerEmail`, `userId`.
  - Fix: `GET /bookings` admin/operator only; scope `GET /bookings/journey/:id` to the caller's bookings unless staff; whitelist response fields.
  - Verify: passenger cannot read another passenger's name/email via either route; staff still can.

- [ ] **SEC-005 — Payment callback replay / no idempotency**
  - Where: `modules/payments/payment.routes.ts:91-122,133-165`, `payment.service.ts:36-41`, `modules/bookings/bookings.service.ts:95-101`, empty `shared/middleware/idempotency.ts`.
  - Fix: persist processed `val_id`/`tran_id` with a unique index; conditional updates (`REQUIRES_PAYMENT → SUCCEEDED` only); no resurrection of `FAILED`/`CANCELED`.
  - Verify: replay the same callback twice → one state change; duplicate acknowledged without a second update.

- [ ] **SEC-006 — Amount/currency not verified; client-supplied `tran_id` fallback**
  - Where: `modules/payments/payment.routes.ts:104,109-114,147,152-157`.
  - Fix: require gateway `tran_id` (never read it from `req.body`); compare gateway amount/currency with stored payments before any update; mismatch → no state change.
  - Verify: tampered body `tran_id` ignored; mismatched amount/currency leaves payment and booking statuses unchanged.

- [ ] **SEC-007 — No rate limiting; unmetered Gemini calls**
  - Where: `shared/middleware/rateLimit.ts:5-11` (no-op), `modules/chat/chat.routes.ts:16-36,46-63,75-94`, `routes/index.ts:24`.
  - Fix: real per-IP + per-account limiter on `/auth`, `/api/auth/*`, `/payments/init` and chat; hard chat body cap (e.g. 2,000 chars); remove or protect the public `/chat/general` GET and `/chat/stream` demo endpoints; budget/alert on Gemini spend.
  - Verify: exceeding the limit returns `429`; oversized chat body returns `400`; demo endpoints are not anonymously callable.

## Medium

- [ ] **SEC-008 — Stale privileged JWT / no revocation**
  - Where: `config/auth.ts:54-61` (role in payload, `JWT_EXPIRES_IN` default `7d`), `shared/utils/jwt.ts:25-47`, `shared/middleware/auth.ts:50-54`.
  - Fix: check current role from DB in `authMiddleware` or use a token-version claim; short-lived tokens; revocation list.
  - Verify: demoted operator/admin loses access immediately, not after token expiry.

- [ ] **SEC-009 — Information disclosure in errors and logs**
  - Where: `modules/chat/chat.routes.ts:30-35,66-71` returns raw `error.message`; `app.ts` has no global error handler; unvalidated ObjectIds throw; `modules/payments/payment.routes.ts:21,37,79,92,97,115,125,130,134,140,158,162` logs bodies/`val_id`/`tran_id`/gateway URL; `chat.routes.ts:86` logs stream events.
  - Fix: generic error envelope + correlation id, `NODE_ENV=production`, redact logs (existing `src/shared/utils/logger.ts` / pino).
  - Verify: malformed ObjectId and forced Gemini error return a generic body; no `val_id`, `tran_id`, gateway URL or token appears in logs.

- [ ] **SEC-010 — IPN returns 200 before verification**
  - Where: `modules/payments/payment.routes.ts:133-165` (`res.sendStatus(200)` at line 135, `res.redirect` after headers sent).
  - Fix: validate first, then respond `200` only after an idempotent state update; invalid input → `400`/`401`; no redirect from IPN.
  - Verify: arbitrary POST to `/payments/ipn` no longer returns `200`; valid callback returns `200` once and is a no-op on retry.

- [ ] **SEC-011 — Public availability endpoint leaks other users' hold data**
  - Where: `modules/availability/routes.ts:6-7`, `availability.controller.ts:10-14`, `availability.model.ts:7-16` (`heldByBookingId`, `holdExpiresAt`, `version`).
  - Fix: project only `seatNumber` and `status` for public responses, or require auth.
  - Verify: anonymous response contains no booking ids or hold timestamps.

- [ ] **SEC-012 — Unvalidated journey/availability input and RegExp ReDoS**
  - Where: `modules/journeys/journeys.service.ts:25-26` (`new RegExp(req.query.origin/destination, 'i')`), `journeys.controller.ts:15-16`, `availability.controller.ts:4-14`.
  - Fix: validate ObjectId params with the existing schema; escape or length-bound search terms instead of passing them to `RegExp`.
  - Verify: malformed id → `400`; pathological regex input returns promptly with `400`/empty result.

- [ ] **SEC-013 — Security headers, CORS config and production entrypoint**
  - Where: `app.ts:8-26` has no `helmet()` despite it being a dependency; `.env.example` documents `CLIENT_ORIGIN` while local `.env` uses `CLIENT_HOST_URL`; `src/api/server.ts` is empty so `npm start` starts nothing.
  - Fix: `app.use(helmet())`, one canonical CORS env with fail-fast in production, working production entrypoint.
  - Verify: security headers present; CORS allows only the configured origin; `npm start` serves the API.

## Low

- [ ] **SEC-014 — JWT verification hardening**
  - Where: `shared/utils/jwt.ts:13-20,25-47`; signing defaults in `config/auth.ts:52-54`.
  - Fix: explicit `algorithms` allowlist, require `exp`/`typ`, one shared issuer/audience config, startup assertion that signing and verification settings match.
  - Verify: token signed with a different algorithm/issuer is rejected.

- [ ] **SEC-015 — `Cache-Control: no-store` on token response**
  - Where: `modules/auth/routes.ts:112-117`.
  - Fix: set `Cache-Control: no-store` (and `Pragma: no-cache`) on login/token responses.
  - Verify: response headers present.

- [ ] **SEC-016 — Operator journey input validation**
  - Where: `modules/journeys/journeys.controller.ts:46-60,66-78`, `journeys.routes.ts:19-25` (no `validate()`, client-supplied `fareMinor` including negatives, `currency`, `seatCapacity`).
  - Fix: Zod schemas on create/update; server-derived values where appropriate.
  - Verify: negative fare, bad currency and oversized seat capacity are rejected with `400`.

- [ ] **SEC-017 — Provider credential env typo / orphan payments**
  - Where: `modules/payments/payment.routes.ts:16` uses `SSLCOMMMERCE_STORE_PASS` (three M's); lines 70-78 insert payment rows even when gateway init fails.
  - Fix: canonical env name with migration/alias, fail fast if missing; only insert payment rows after a successful gateway response with a `GatewayPageURL`.
  - Verify: missing credentials fail at startup; failed init leaves no payment rows.

- [ ] **SEC-018 — Chat intent regex bounded, input cap still pending**
  - Where: `modules/chat/chat-data.ts` patterns were bounded to `{0,80}` in `5b9ab82`; the POST route still accepts bodies up to the `express.json()` default without an explicit cap.
  - Fix: enforce the 2,000-char cap from SEC-007 in the chat route (or via Zod validation).
  - Verify: oversized chat text returns `400` before any Gemini call.

## Accepted by design

- Operator and admin can see the **latest system-wide payment info** through chat. This was explicitly requested; role is server-verified so a passenger cannot escalate via chat text. Optional hardening: audit-log staff data access.
- Test-mode payments only; no real funds or passengers in this showcase app.

## Reference

Full review context and attack scenarios are in the conversation. Key files: `src/modules/admin/*`, `src/modules/payments/*`, `src/modules/bookings/*`, `src/modules/chat/*`, `src/shared/middleware/*`, `src/app.ts`, `src/routes/index.ts`.
