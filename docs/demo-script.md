# OperatorOS: Stakeholder Demo Script

## 1. Opening Narrative (The Story)
**Goal:** Contextualize the problem and solution in under 30 seconds.

> "Today, accounts receivable teams spend 40% of their time manually chasing overdue invoices—sending emails, checking bank portals, and updating spreadsheets. This manual 'drift' leads to millions of dollars sitting at risk simply because a human hasn't gotten to the follow-up yet.
>
> OperatorOS eliminates this drift by autonomously detecting overdue debt and executing the entire recovery loop—from normalization and analysis to automated reminders—without a human ever touching a keyboard. Let’s look at the system in action."

## 2. Setup & Reset
Before starting, ensure the system is in a clean state.

```bash
# Terminal 1: Clear and seed the demo baseline
npx tsx packages/database/src/reset-demo.ts
npx tsx packages/database/src/seed-demo.ts

# Terminal 2: Start all services
pnpm dev
```

## 3. Opening the Dashboard
Open your browser to: `http://localhost:3000/dashboard`

**Talking Points:**
- **Current Revenue At Risk**: Highlight the exposure.
- **Value Context Row**: Point out the **Average Days Overdue** and **Largest Sink**. This builds immediate trust by showing the system understands the "State of the AR".
- **Impact Panel**: Point out the **"What OperatorOS is doing right now"** panel. Highlight the "Manual work avoided" metric—this is the direct ROI.
- Observe the **Recent Activity** sidebar. It shows the heartbeat of the system.

## 4. The Live "Magic" Moment
Demonstrate how the system autonomously reacts to new business data.

### 4.1 Create a New Overdue Invoice
Run this command or use the form on `/ops`:

```bash
curl -X POST http://localhost:3001/invoices \
  -H "Content-Type: application/json" \
  -d '{
    "invoiceId": "LIVE-DEMO-99",
    "customerName": "New Stakeholder Corp",
    "customerEmail": "demo@example.com",
    "amountCents": 500000,
    "dueDate": "2026-03-20T00:00:00Z"
  }'
```

### 4.2 Witness Detection
- Wait ~30 seconds for the detection engine to scan.
- Refresh the dashboard.
- **Observe:** "Current Revenue At Risk" increases by $5,000.
- **Observe:** A new entry appears in "Recent Activity" (`WORK_ITEM_CREATED`).

## 5. Witness Recovery
The system is now running a Temporal workflow to recover this money.

### 5.1 Temporal Visibility
- Open `http://localhost:8233` (Temporal UI).
- Show the active workflow `AR_OVERDUE_RECOVERY` for `LIVE-DEMO-99`.
- Explain that the system is currently "Waiting" between retry attempts.

### 5.2 Simulate Payment
Now, simulate the customer paying the invoice after receiving our bridge email.

```bash
curl -X PATCH http://localhost:3001/invoices/LIVE-DEMO-99/pay
```

### 5.3 Automated Closure
- Wait ~10 seconds.
- Refresh the dashboard.
- **Observe:** "Current Revenue At Risk" drops by $5,000.
- **Observe:** "Total Recovered" increases by $5,000.
- **Observe:** The invoice moves from the "Active" list to the "Terminal Case History".

## 6. Summary for Stakeholders
- **Autonomous Recovery:** We went from "Unknown Risk" to "Money in Bank" with zero human touches.
- **Auditability:** Every step (reminders, payment checks) is logged for compliance.
- **Transparency:** The dashboard provides real-time ground truth of the company's cash flow exposure.
