import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "OperatorOS - Overview",
  description: "Revenue Recovery Overview",
};

async function getMetrics() {
  try {
    const res = await fetch("http://127.0.0.1:3001/metrics/recovery", { cache: "no-store" });
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
}

async function getActiveWorkItems() {
  try {
    const res = await fetch("http://127.0.0.1:3001/work-items/active", { cache: "no-store" });
    if (!res.ok) return [];
    return await res.json();
  } catch (e) {
    return [];
  }
}

async function getAuditEvents() {
  try {
    const res = await fetch("http://127.0.0.1:3001/audit", { cache: "no-store" });
    if (!res.ok) return [];
    return await res.json();
  } catch (e) {
    return [];
  }
}

export default async function DashboardPage() {
  const metrics = await getMetrics();
  const allItems = await getActiveWorkItems();
  const rawEvents = await getAuditEvents();
  const events = Array.isArray(rawEvents) ? rawEvents.slice(0, 5) : [];

  const activeStatuses = [
    "RECEIVED", "NORMALIZED", "CLASSIFIED", "ENRICHED", "PLANNED",
    "EXECUTING", "WAITING", "BLOCKED", "HUMAN_REVIEW", "APPROVED", "REJECTED"
  ];

  const activeCasesList = allItems.filter((i: any) => activeStatuses.includes(i.status));

  const formatCurrency = (val: any) => `$${(val ?? "0.00")}`;

  return (
    <div style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
      <header style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.875rem", fontWeight: "bold", color: "#0f172a" }}>Overview</h1>
        <p style={{ color: "#64748b" }}>Real-time state of revenue recovery operations.</p>
      </header>

      {/* Primary Metrics */}
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.5rem", marginBottom: "2rem" }}>
        <div style={{ padding: "1.5rem", border: "1px solid #e2e8f0", borderRadius: "12px", backgroundColor: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
          <h2 style={{ margin: 0, fontSize: "0.875rem", fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.025em" }}>Revenue At Risk</h2>
          <p style={{ fontSize: "2.5rem", margin: "0.5rem 0", fontWeight: "bold", color: "#d97706" }}>
            {formatCurrency(metrics?.currentAtRiskDollars)}
          </p>
          <div style={{ fontSize: "0.875rem", color: "#64748b" }}>{activeCasesList.length} cases active</div>
        </div>

        <div style={{ padding: "1.5rem", border: "1px solid #e2e8f0", borderRadius: "12px", backgroundColor: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
          <h2 style={{ margin: 0, fontSize: "0.875rem", fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.025em" }}>Total Recovered</h2>
          <p style={{ fontSize: "2.5rem", margin: "0.5rem 0", fontWeight: "bold", color: "#059669" }}>
            {formatCurrency(metrics?.totalRecoveredDollars)}
          </p>
          <div style={{ fontSize: "0.875rem", color: "#059669", fontWeight: 600 }}>+{metrics?.recoveredToday ?? 0} today</div>
        </div>

        <div style={{ padding: "1.5rem", border: "1px solid #e2e8f0", borderRadius: "12px", backgroundColor: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
          <h2 style={{ margin: 0, fontSize: "0.875rem", fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.025em" }}>Escalated</h2>
          <p style={{ fontSize: "2.5rem", margin: "0.5rem 0", fontWeight: "bold", color: "#dc2626" }}>
            {formatCurrency(metrics?.totalEscalatedDollars)}
          </p>
          <div style={{ fontSize: "0.875rem", color: "#64748b" }}>{metrics?.escalatedCases ?? 0} needing review</div>
        </div>
      </section>

      {/* Value Context Row */}
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
        <div style={{ backgroundColor: "#f8fafc", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ fontSize: "1.5rem" }}>⏳</div>
          <div>
            <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>Average Days Overdue</div>
            <div style={{ fontSize: "1.25rem", fontWeight: "bold" }}>{metrics?.avgDaysOverdue ?? 0} Days</div>
          </div>
        </div>
        <div style={{ backgroundColor: "#f8fafc", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ fontSize: "1.5rem" }}>🚩</div>
          <div>
            <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>Oldest Outstanding</div>
            <div style={{ fontSize: "1.25rem", fontWeight: "bold" }}>{metrics?.oldestInvoiceId} ({metrics?.oldestInvoiceDays}d)</div>
          </div>
        </div>
        <div style={{ backgroundColor: "#f8fafc", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ fontSize: "1.5rem" }}>💰</div>
          <div>
            <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>Largest Outstanding Risk</div>
            <div style={{ fontSize: "1.25rem", fontWeight: "bold" }}>${metrics?.largestRiskDollars} ({metrics?.largestRiskId})</div>
          </div>
        </div>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "2rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          {/* Why it Matters Panel */}
          <section style={{ padding: "1.5rem", backgroundColor: "#0f172a", color: "#fff", borderRadius: "12px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" }}>
            <h3 style={{ margin: 0, fontSize: "1.125rem", color: "#3b82f6", marginBottom: "1rem" }}>What OperatorOS is doing right now</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
              <div style={{ borderLeft: "2px solid #1e293b", paddingLeft: "1rem" }}>
                <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>{activeCasesList.length}</div>
                <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Active recovery cases</div>
              </div>
              <div style={{ borderLeft: "2px solid #1e293b", paddingLeft: "1rem" }}>
                <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>{metrics?.automatedActionsCount ?? 0}</div>
                <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Automated actions taken</div>
              </div>
              <div style={{ borderLeft: "2px solid #1e293b", paddingLeft: "1rem" }}>
                <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>{metrics?.humanInterventionsAvoided ?? 0}h</div>
                <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Manual work avoided</div>
              </div>
            </div>
            <p style={{ marginTop: "1.5rem", fontSize: "0.875rem", color: "#94a3b8", lineHeight: 1.5 }}>
              OperatorOS is autonomously identifying, analyzing, and following up on overdue invoices. 
              Each action is logged and tracked to ensure the highest recovery velocity without manual intervention.
            </p>
          </section>

          {/* Active Queue Summary */}
          <section style={{ padding: "1.5rem", backgroundColor: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", borderBottom: "1px solid #f1f5f9", paddingBottom: "1rem" }}>
              <h3 style={{ margin: 0, fontSize: "1.125rem" }}>Active Recovery Queue</h3>
              <span style={{ fontSize: "0.75rem", color: "#64748b", backgroundColor: "#f1f5f9", padding: "4px 8px", borderRadius: "4px" }}>LIVE</span>
            </div>
            
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
              <thead>
                <tr style={{ textAlign: "left", color: "#64748b", borderBottom: "1px solid #f1f5f9" }}>
                  <th style={{ padding: "0.75rem", fontWeight: 500 }}>Case ID</th>
                  <th style={{ padding: "0.75rem", fontWeight: 500 }}>Customer</th>
                  <th style={{ padding: "0.75rem", fontWeight: 500 }}>Status</th>
                  <th style={{ padding: "0.75rem", fontWeight: 500 }}>Amount</th>
                  <th style={{ padding: "0.75rem", fontWeight: 500 }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {activeCasesList.length === 0 ? (
                  <tr><td colSpan={5} style={{ padding: "2rem", textAlign: "center", color: "gray" }}>No active recovery work.</td></tr>
                ) : activeCasesList.slice(0, 10).map((item: any) => (
                  <tr key={item.id} style={{ borderBottom: "1px solid #f8fafc" }}>
                    <td style={{ padding: "0.75rem" }}>
                      <Link href={`/cases/${item.id}`} style={{ color: "#3b82f6", textDecoration: "none", fontWeight: 600 }}>
                        {item.intakePayload?.invoiceData?.id ?? item.id.slice(-6).toUpperCase()}
                      </Link>
                    </td>
                    <td style={{ padding: "0.75rem", color: "#475569" }}>{item.intakePayload?.invoiceData?.customerName ?? "Unknown"}</td>
                    <td style={{ padding: "0.75rem" }}>
                      <span style={{ fontSize: "0.75rem", padding: "2px 6px", borderRadius: "4px", backgroundColor: "#f1f5f9", color: "#475569" }}>
                        {item.status}
                      </span>
                    </td>
                    <td style={{ padding: "0.75rem", fontWeight: 500 }}>${(item.amountAtRisk / 100).toFixed(2)}</td>
                    <td style={{ padding: "0.75rem" }}>
                      <Link href={`/cases/${item.id}`} style={{ color: "#64748b", textDecoration: "none", fontSize: "0.8rem" }}>View details &rarr;</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        {/* Sidebar Mini Feed */}
        <aside>
          <section style={{ padding: "1.5rem", backgroundColor: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
            <h3 style={{ margin: 0, fontSize: "1.125rem", marginBottom: "1.5rem", borderBottom: "1px solid #f1f5f9", paddingBottom: "1rem" }}>Recent Activity</h3>
            <ul style={{ listStyle: "none", padding: 0, fontSize: "0.85rem" }}>
              {events.map((event: any) => (
                <li key={event.id} style={{ marginBottom: "1.25rem", position: "relative", paddingLeft: "1.25rem" }}>
                  <div style={{ position: "absolute", left: 0, top: "4px", width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#3b82f6" }}></div>
                  <div style={{ fontWeight: 600, color: "#1e293b" }}>{event.type.replace(/_/g, " ")}</div>
                  <div style={{ color: "#64748b", scale: "0.95", transformOrigin: "left" }}>Case: {event.workItemId.slice(-6).toUpperCase()}</div>
                  <div style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: "2px" }}>
                    {new Date(event.occurredAt).toLocaleTimeString()}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
