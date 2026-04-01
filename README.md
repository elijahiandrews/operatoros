README.md


# OperatorOS

OperatorOS is a full-stack background operations system that executes routine business tasks end-to-end, routes true exceptions to humans, preserves a complete audit trail, and improves safely over time.

## Current structure

- docs/ = product and architecture specifications
- apps/web = manager and employee web interface
- services/api = backend API
- services/worker = background execution engine
- packages/types = shared domain contracts
- packages/database = schema and DB access
- packages/rules = deterministic business logic
- packages/agents = bounded agent logic
- packages/integrations = external system adapters
- packages/ui = shared frontend components
- infra/ = deployment and environment setup

## Build principle

OperatorOS starts as a modular monorepo with a web app, API, worker, shared packages, and a relational database.