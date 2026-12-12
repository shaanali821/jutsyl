# JUTSYL Backend (planned)

This folder reserves the backend boundary for the production API. The current web and Android clients are scaffolds and use local demo content only.

## Recommended first implementation
- Runtime: Node.js 20+ with TypeScript and Fastify (or another maintained REST framework).
- Database: PostgreSQL; start from \`db/schema.sql\`.
- Migrations: use a migration tool and commit each migration.
- File storage: S3-compatible storage or Firebase Storage; store keys, not raw PDFs, in PostgreSQL.
- Authentication: public read endpoints; server-enforced admin roles for writes.
- Validation: validate request and response payloads against shared schemas.
- Tests: unit tests for academic mapping and rights rules, integration tests for access control and review workflow.

## Required endpoints
See [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md) for the initial API list. Do not expose create/update/review endpoints without authentication, authorization, rate limits, and audit logging.

## Local setup
Backend implementation is not yet wired to a running database. Before adding deployment configuration, choose the hosting provider, secrets management, and storage provider. Keep credentials in environment variables or a secrets manager, never in Git.
