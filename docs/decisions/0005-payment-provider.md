# ADR-0005 — Payment Provider

| Field | Value |
| --- | --- |
| Status | Approved baseline |
| Date | 2026-11-30 |
| Basis | Stakeholder provider decision; SRS FR-028–FR-037, FR-046, FR-049–FR-050, AS-09 |

## Context
Payments are test-mode only and move no real money. Confirmation must depend on a
verified provider notification, never on a client assertion. The authoritative SRS is
provider-neutral and forbids invented vendor capabilities. The stakeholder stated
SSLCommerz as the provider; integration mechanics remain TBD (SRS §9 item 19).

## Decision
Integrate **SSLCommerz in test mode behind a provider-neutral payment adapter**.
The booking service depends on an interface for initiating payment and interpreting
verified notifications. Provider credentials stay server-side. A notification ledger
makes delivery idempotent, and notification amount/reference must match the stored
payment record. No refunds or live payments are supported.

## Alternatives considered
- **Stripe** — rejected by stakeholder decision recorded outside the SRS.
- **Direct provider calls from the client** — rejected: violates server-side authority
  and payment-trust requirements.

## Consequences
- Positive: vendor details are isolated; SRS remains provider-neutral; no invented capabilities.
- Negative: concrete integration design is blocked until the stakeholder supplies
  SSLCommerz mechanics (notification format, verification, test setup, redirect flow).
- Scope: no refund or cancellation capability is introduced.

No code is authorised by this ADR.
