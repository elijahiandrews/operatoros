README.md


# OperatorOS

OperatorOS is a governed execution system that detects work, contacts real people, moves cases forward across channels, escalates uncertainty, and proves business outcomes without crossing ethical or operational boundaries

## Current repo structure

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
