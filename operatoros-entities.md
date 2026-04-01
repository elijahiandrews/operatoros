operatoros-entities.md

# OperatorOS Entities

## Core entities

### WorkItem
Represents one executable unit of business work.

### Case
Represents the parent business situation that may contain one or more WorkItems.

Examples:
- one delinquent customer account
- one disputed freight invoice
- one insurance submission packet
- one Shopify order with fulfillment issues

### Task
Represents a smaller atomic step assigned to an agent, service, or human.

### Document
Represents an email, invoice, POD, BOL, remittance, claim form, policy doc, packing slip, screenshot, spreadsheet, or attachment.

### Counterparty
Represents customer, vendor, broker, carrier, insurer, patient, internal department, or marketplace.

### Action
Represents a proposed or executed operation.

Examples:
- send statement
- place follow-up call task
- create deduction case
- route claim intake
- hold shipment
- request corrected invoice
- refund customer
- create ERP note

### Exception
Represents non-routine state that requires recovery or review.

### Approval
Represents a human or policy gate for controlled actions.

### AuditEvent
Represents a timestamped, immutable record of what happened.

### Queue
Represents operational work distribution bucket.

Examples:
- AR_FOLLOWUP
- DISPUTES
- POD_MISSING
- AP_EXCEPTIONS
- INSURANCE_TRIAGE
- ORDER_HOLDS

### IntegrationAccount
Represents one connected external system or mailbox.

Examples:
- NetSuite production
- QuickBooks subsidiary A
- Truckstop mailbox
- Gmail collections inbox
- Shopify brand store






