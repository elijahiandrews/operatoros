
# OperatorOS System Architecture

## 1) Architecture style

OperatorOS will start as a modular monorepo with:

- one web application
- one backend API service
- one background worker service
- one primary relational database
- one queue/event layer
- shared packages for types, rules, agents, integrations, and UI

This is intentionally not a microservices-first architecture.

Reason:
- lower complexity
- faster implementation
- easier testing
- easier debugging
- easier agent-assisted code generation
- simpler deployment
- clean path to later service extraction

---

## 2) Top-level components

### Web App
Used by managers and employees.

Responsibilities:
- login/session handling
- queue views
- case views
- work item views
- exception inbox
- approvals
- SLA dashboards
- audit trail viewing
- search and filters
- admin controls

### API Service
Primary backend entry point.

Responsibilities:
- expose REST/typed API endpoints
- handle auth and RBAC
- CRUD for cases, work items, tasks, approvals, exceptions
- serve dashboards and search
- accept intake requests from UI and integrations
- validate requests
- invoke rules and orchestration logic
- write audit events

### Worker Service
Background execution runtime.

Responsibilities:
- consume queued work
- execute workflow state transitions
- run deterministic rules
- trigger bounded agent steps
- call integrations
- perform retries and recovery
- schedule follow-ups
- detect stuck work
- escalate failures

### Database
Primary system of record.

Stores:
- users
- roles
- cases
- work items
- tasks
- documents
- counterparties
- exceptions
- approvals
- audit events
- workflow runs
- integration accounts
- domain records

### Queue/Event Layer
Handles asynchronous execution.

Used for:
- intake events
- workflow execution jobs
- retries
- scheduled follow-ups
- document extraction jobs
- outbound communication jobs
- SLA checks
- escalation triggers

---

## 3) Operating principle

The API should not do long-running execution directly.

The API should:
- validate
- persist
- enqueue
- return

The Worker should:
- process
- retry
- verify
- escalate
- log

---

## 4) Shared packages

### packages/types
Shared domain contracts and enums.

### packages/database
Schema, migrations, DB client, query helpers.

### packages/rules
Deterministic business rules and policy evaluation.

### packages/agents
Prompt templates, tool contracts, output schemas, confidence handling, validators.

### packages/integrations
Adapters for external systems.

### packages/ui
Shared components, tables, forms, status badges, queue widgets.

---

## 5) Core modules inside the backend

The API and Worker should share these logical modules:

- auth
- users
- roles
- cases
- work_items
- tasks
- documents
- exceptions
- approvals
- audit
- workflow
- rules
- integrations
- notifications
- reporting

Domain modules:
- accounts_receivable
- freight_ops
- ap_exceptions
- insurance_intake
- ecommerce_ops

---

## 6) Workflow execution pattern

Standard pattern:

1. intake creates or updates case/work item
2. API persists request
3. API enqueues job
4. Worker loads work item
5. Worker validates current state
6. Worker enriches context
7. Worker evaluates deterministic rules
8. Worker invokes agent step only when allowed
9. Worker proposes or executes action
10. Worker verifies result
11. Worker updates state
12. Worker writes audit event
13. Worker schedules next step, retry, or escalation

---

## 7) Agent usage policy

Agents are used only for bounded tasks such as:
- classification with structured output
- document extraction with schema validation
- communication drafting
- routing recommendation
- summarization for human review
- exception cause analysis
- next-best-action recommendation within policy bounds

Agents do not get unrestricted authority over production actions.

All agent outputs must be:
- schema-validated
- confidence-scored
- policy-checked
- audit-logged

---

## 8) Database approach

Use a relational database as the primary source of truth.

Reason:
- workflow/state-heavy system
- strong need for joins and auditability
- approvals, exceptions, ownership, and SLAs are relational
- easier consistency and reporting

Prefer:
- PostgreSQL

---

## 9) Initial deployment principle

Keep deployment simple at first:
- web app
- api service
- worker service
- postgres
- object storage for documents
- queue layer
- secrets management
- monitoring/logging

---

## 10) Success condition

This architecture is successful if it allows OperatorOS to:
- run routine operations end-to-end
- recover safely from common failures
- keep humans focused on exceptions
- support multiple domains on one workflow spine
- remain understandable as the system grows