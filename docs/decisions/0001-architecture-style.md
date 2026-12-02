# ADR-0001 — Architecture Style

| Field | Value |
| --- | --- |
| Status | Approved baseline |
| Date | 2026-11-30 |
| Basis | SRS SC-01, NFR-001, NFR-010, NFR-015 |

## Context
The project is a short portfolio/showcase with a 100-seat-per-journey cap and a
small team. Booking correctness requires atomic seat changes and strong consistency
between booking state and seat state (NFR-001, NFR-015). No scaling requirement was approved.

## Decision
Use a **modular monolith**: one logical backend service with clear modules
(HTTP, services, domain rules, persistence, adapters). Do not split into
independently deployed microservices.

## Alternatives considered
- **Microservices** — rejected: distributed consistency would complicate the core
  invariants, add operational overhead, and provide no user benefit at this scale.
- **Function-per-domain deployment** — rejected: same coordination problems without
  a stated need; a single API function is sufficient.

## Consequences
- Positive: simpler implementation, local transactions, easier demonstration and testing.
- Negative: no independent scaling; module boundaries must be maintained by discipline.
- Future: revisit only if an approved requirement demands independent deployment.

No code is authorised by this ADR.
