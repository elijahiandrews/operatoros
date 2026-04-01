
# OperatorOS Tech Stack

## Locked choices for v1

### Runtime and language
- Node.js 24.x
- TypeScript across the entire repo

### Monorepo
- pnpm workspaces
- Turborepo

### Frontend
- Next.js App Router
- TypeScript
- Shared UI components from packages/ui

### Backend API
- Fastify
- TypeScript
- REST-first API for v1
- RBAC enforced in API layer

### Worker and workflow engine
- Temporal TypeScript SDK
- Separate worker service from API service
- Long-running workflows, retries, waiting states, timers, and recovery live here

### Agent layer
- Google ADK for TypeScript
- Agents are bounded tools inside workflows, not free-roaming controllers
- Agent outputs must be schema-validated and policy-checked

### Database
- PostgreSQL
- Prisma ORM
- Prisma Migrate

### Deployment
- Cloud Run for web, api, and worker containers
- Cloud SQL for PostgreSQL

### Auth
- Session-based authentication
- Role-based access control
- Use a Next.js-compatible auth library
- Do not build custom auth from scratch in v1

## Stack rules

1. Keep OperatorOS all-TypeScript.
2. Do not introduce Python unless a later document-extraction or ML need truly forces it.
3. Do not use Cloud Tasks as the primary workflow engine.
4. Do not split into microservices in v1.
5. Keep web, api, and worker as separate deployable units inside one monorepo.
6. Keep business rules outside the UI.
7. Keep agent prompts and tool contracts in packages/agents.
8. Keep database schema ownership in packages/database.
9. All long-running operational logic must live in Temporal workflows and activities.
10. All production actions must be idempotent and auditable.