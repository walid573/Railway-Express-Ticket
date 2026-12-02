# ADR-0003 — Database

| Field | Value |
| --- | --- |
| Status | Approved baseline |
| Date | 2026-11-30 |
| Basis | Stakeholder database choice; SRS NFR-001, NFR-007, NFR-015; AS-04 |

## Context
The stakeholder selected MongoDB. Booking invariants require atomic seat allocation,
exclusive holds, idempotent notification handling and safe expiry. Capacity is capped
at 100 seats per journey and inventory is whole-journey (AS-04).

## Decision
Use a **single MongoDB Atlas database configured as a replica set**. Application code
uses atomic document updates, a unique-index backstop for active bookings per seat,
and multi-document transactions where booking and seat changes must commit together.
A thin repository layer keeps persistence concerns out of services.

## Alternatives considered
- **Standalone MongoDB** — rejected: transactions are unavailable, weakening consistency.
- **Relational database** — rejected: not the stakeholder-selected database; would also
  require a new architecture decision.
- **Multiple databases** — rejected: unnecessary for the showcase.

## Consequences
- Positive: transactions and atomic updates support the core invariants; flexible documents.
- Negative: careful index design is required; no relational joins.
- Operational: Atlas replica set must be available before implementation.

## Design validation note

The physical schema, indexes and transaction boundaries are specified in
`docs/06-database-design.md`. Items still TBD there — capacity-change procedure,
notification outcome mapping, manual-review representation and BetterAuth schema mapping —
do not change this decision and require no new technology or dependency.

No code is authorised by this ADR.
