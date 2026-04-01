operatoros-core-spec.md

# OperatorOS Core Spec

## 1) Product definition

OperatorOS is a full-stack background operations system that executes routine business work end-to-end, routes true exceptions to humans, preserves a complete audit trail, and improves safely over time.

OperatorOS is not a chatbot.
OperatorOS is not a dashboard-only analytics tool.
OperatorOS is not a loose set of automations.

OperatorOS is an execution system.

---

## 2) Core promise

For any supported workflow, OperatorOS must be able to:

1. ingest work
2. classify work
3. gather required context
4. decide next action
5. execute that action
6. verify the result
7. retry, reroute, or escalate on failure
8. log everything

Every domain module must conform to this pattern.

---

## 3) Universal workflow lifecycle

Every unit of work in OperatorOS is called a Work Item.

Every Work Item moves through this lifecycle:

- RECEIVED
- NORMALIZED
- CLASSIFIED
- ENRICHED
- PLANNED
- EXECUTING
- WAITING
- BLOCKED
- EXCEPTION
- HUMAN_REVIEW
- APPROVED
- REJECTED
- COMPLETED
- FAILED
- CANCELLED

Definitions:

- RECEIVED: raw item entered system
- NORMALIZED: raw input converted into standard structure
- CLASSIFIED: system identified type, priority, domain, and intent
- ENRICHED: system pulled related data from internal/external systems
- PLANNED: next best action chosen
- EXECUTING: action in progress
- WAITING: awaiting external response or scheduled follow-up
- BLOCKED: required dependency missing
- EXCEPTION: confidence too low, rule conflict, missing data, or action failure
- HUMAN_REVIEW: routed to human queue
- APPROVED: human approved next action
- REJECTED: human denied proposed action
- COMPLETED: work finished successfully
- FAILED: unrecoverable failure after retries
- CANCELLED: manually or system cancelled

---

## 4) Work Item schema

Every Work Item must include:

- id
- domain
- workflow_type
- source_system
- source_reference_id
- status
- priority
- severity
- customer_account_id
- counterparty_id
- related_document_ids
- assigned_queue
- assigned_human_id
- assigned_agent_id
- intake_payload
- normalized_payload
- extracted_fields
- enrichment_data
- proposed_action
- approved_action
- execution_result
- confidence_score
- sla_deadline_at
- next_action_at
- retry_count
- parent_work_item_id
- root_case_id
- created_at
- updated_at
- completed_at
- audit_trace_id

Rules:

- no workflow exists outside a Work Item
- every state change must be recorded
- every automated action must include a reason
- every human decision must include identity and timestamp

---

## 5) Shared operating primitives

OperatorOS uses these primitives across all modules:

### Intake
Captures incoming work from email, EDI, portal events, APIs, uploads, forms, spreadsheets, webhooks, and manual entry.

### Normalization
Transforms inconsistent source data into canonical internal format.

### Classification
Identifies what the item is, what process it belongs to, urgency, likely route, and whether automation is allowed.

### Enrichment
Pulls related data from ERP, TMS, CRM, WMS, policy system, e-commerce platform, carrier portals, payment systems, prior cases, and SOP knowledge.

### Planning
Chooses next best action using deterministic rules first, then agent reasoning only within allowed bounds.

### Execution
Performs system actions such as:
- sending emails
- creating or updating tickets
- posting notes
- generating tasks
- updating ERP/TMS/OMS records
- requesting documents
- scheduling follow-ups
- routing cases
- proposing approvals

### Verification
Confirms the intended result actually happened.

### Recovery
Retries, reroutes, substitutes, or escalates when something fails.

### Escalation
Routes only non-routine or low-confidence work to humans with full context attached.

### Learning
Captures outcomes, overrides, and error patterns for later improvement without changing production behavior automatically.

---

## 6) Automation policy

OperatorOS must follow this execution hierarchy:

1. deterministic rules
2. constrained agent decisioning
3. human review

OperatorOS must never use freeform agent autonomy where deterministic rules are sufficient.

OperatorOS may automate only when:
- required fields are present
- confidence meets threshold
- policy permits action
- no contradiction exists in retrieved data
- verification path exists

OperatorOS must escalate when:
- confidence below threshold
- money movement or financial commitment exceeds limit
- customer message could create legal/compliance risk
- document extraction ambiguous on critical field
- system action fails repeatedly
- conflicting records exist
- rule engine and agent recommendation disagree

---

## 7) Confidence framework

Each planned action must include:

- confidence_score: 0.00 to 1.00
- confidence_reason
- evidence_sources
- blocking_unknowns

Suggested policy:

- 0.95+ auto-execute if policy allows
- 0.80–0.94 execute only for low-risk actions
- below 0.80 human review required

High-risk actions always require stronger controls.

High-risk examples:
- promise of payment terms
- write-off suggestion
- refund release
- claim liability admission
- insurance routing with sensitive data
- invoice correction affecting accounting record
- order cancellation/refund above threshold

---

## 8) Exception framework

An exception exists when routine flow breaks.

Exception categories:
- missing data
- conflicting data
- external dependency unavailable
- integration failure
- low confidence
- policy conflict
- SLA breach risk
- duplicate record risk
- unclear ownership
- communication failure
- financial discrepancy

Each exception must include:
- exception_type
- machine_summary
- likely_causes
- attempted_recovery_steps
- recommended_next_actions
- required_human_role
- due_by
- attached_evidence

---

## 9) Human-in-the-loop design

Humans are used for:
- approvals
- exception resolution
- judgment-heavy edge cases
- policy overrides
- training feedback
- customer-sensitive communication review where needed

Humans should never need to reconstruct context manually.

Every human review screen must show:
- what happened
- why the system chose this path
- what it already tried
- what evidence it used
- what decision is needed now
- what happens after approval/rejection

---

## 10) Self-healing definition

OperatorOS is self-healing only if it does all of the following:

- detects failure automatically
- categorizes failure cause
- retries with bounded logic
- uses fallback paths where available
- preserves idempotency
- prevents duplicate execution
- escalates with context if recovery fails
- tracks recurring failure patterns

Self-healing does not mean uncontrolled autonomy.

---

## 11) Audit and traceability

Every Work Item must produce a full audit trace containing:

- intake event
- extracted fields
- rule evaluations
- prompts sent to agents
- tools called
- actions proposed
- approvals
- executed actions
- resulting system state changes
- communication artifacts
- retry attempts
- final disposition

Audit logs must be immutable and queryable.

---

## 12) Domain model strategy

OperatorOS supports multiple business domains, but all domains use the same workflow spine.

Initial domains:
- accounts receivable and collections
- freight brokerage back office
- AP / invoice exception management
- insurance intake / routing
- e-commerce operations for owned brands

Each domain may add its own entities and rules.
No domain may bypass the core lifecycle, audit model, or escalation model.

---

## 13) SLA model
Every Work Item must carry:
- queue SLA
- first-touch SLA
- resolution SLA
- next-action deadline
- aging bucket

System must continuously detect:
- overdue items
- aging risk
- stuck states
- excessive retries
- queue overload
- dependency bottlenecks

---

## 14) Success criteria
OperatorOS is working only if it can reliably:
- reduce manual touches
- complete routine workflows end-to-end
- surface exceptions cleanly
- maintain auditability
- improve turnaround time
- prevent silent failures
- support management visibility across queues and modules

---

## 15) Non-negotiables
- every action must be explainable
- every workflow must be resumable
- every critical side effect must be idempotent
- every exception must be owned
- every module must use the shared workflow spine
- every agent action must stay inside policy boundaries