# Architecture Decision Records — Index

All ADRs are **Approved baselines**. They do not amend the authoritative SRS
(`docs/02-requirements.md`), which remains technology-neutral.

| ADR | Title | Status | Summary |
| --- | --- | --- | --- |
| [0001](0001-architecture-style.md) | Architecture style | Approved | Modular backend service instead of microservices. |
| [0002](0002-frontend-backend.md) | Frontend/backend separation | Approved | Next.js pure client; Express sole API owner; two independent repos. |
| [0003](0003-database.md) | Database | Approved | MongoDB Atlas replica set with atomic updates and transactions. |
| [0004](0004-authentication.md) | Authentication | Approved | BetterAuth configured for JWT bearer tokens; server-side role/ownership. |
| [0005](0005-payment-provider.md) | Payment provider | Approved | SSLCommerz test mode behind an adapter; verified notifications only. |
| [0006](0006-background-jobs.md) | Background jobs | Approved | Scheduled, idempotent expiry sweep; no in-process timers. |
| [0007](0007-deployment.md) | Deployment | Approved | Two Vercel projects; Next.js client + Express serverless function. |
| [0008](0008-technology-stack.md) | Technology stack | Approved | Consolidated stack recommendation and justification. |
| [0009](0009-stack-amendment.md) | Stack and repository amendment | Approved | BetterAuth+JWT, shadcn, two repos and two Vercel projects. |

See `docs/05-architecture.md` for diagrams, evaluation and traceability.
