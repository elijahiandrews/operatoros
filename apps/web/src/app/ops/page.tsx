"use client";

import { useState } from "react";

export default function OpsPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleAction = async (endpoint: string) => {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch(`http://127.0.0.1:3001/admin/${endpoint}`, { method: "POST" });
      if (!res.ok) throw new Error("Action failed");
      setMessage(`Success: Demo ${endpoint} finished.`);
    } catch (e: any) {
      setMessage(`Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const [invData, setInvData] = useState({
    invoiceId: `DEMO-${Math.floor(Math.random() * 1000)}`,
    customerName: "New Testing Corp",
    customerEmail: "test@example.com",
    amountCents: 50000,
    dueDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("http://127.0.0.1:3001/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...invData, amountCents: Number(invData.amountCents) })
      });
      if (!res.ok) throw new Error("Invoice creation failed");
      setMessage("Success: Invoice created. Detection scanner will pick it up soon.");
    } catch (e: any) {
      setMessage(`Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
      <header style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.875rem", fontWeight: "bold", color: "#0f172a" }}>Operations & Demo</h1>
        <p style={{ color: "#64748b" }}>Control center for seeding and resetting demo data.</p>
      </header>

      <div style={{ display: "grid", gap: "2rem" }}>
        {/* Reset / Seed Section */}
        <section style={{ padding: "1.5rem", backgroundColor: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <h3 style={{ margin: 0, marginBottom: "1rem" }}>Environment Management</h3>
          <p style={{ fontSize: "0.875rem", color: "#64748b", marginBottom: "1.5rem" }}>
            Re-baseline the demo environment by wiping current data or seeding a realistic set of test cases.
          </p>
          <div style={{ display: "flex", gap: "1rem" }}>
            <button 
              onClick={() => handleAction("seed")} 
              disabled={loading}
              style={{ padding: "0.75rem 1.5rem", backgroundColor: "#3b82f6", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 }}
            >
              Seed Demo Data
            </button>
            <button 
              onClick={() => handleAction("reset")} 
              disabled={loading}
              style={{ padding: "0.75rem 1.5rem", backgroundColor: "#fff", color: "#dc2626", border: "1px solid #dc2626", borderRadius: "8px", cursor: "pointer", fontWeight: 600 }}
            >
              Reset All Data
            </button>
          </div>
        </section>

        {/* Invoice Creation Section */}
        <section style={{ padding: "1.5rem", backgroundColor: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <h3 style={{ margin: 0, marginBottom: "1rem" }}>Create Overdue Invoice</h3>
          <p style={{ fontSize: "0.875rem", color: "#64748b", marginBottom: "1.5rem" }}>
            Manually inject a new invoice into the system to test detection and recovery flows.
          </p>
          <form onSubmit={handleCreateInvoice} style={{ display: "grid", gap: "1rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <input 
                placeholder="Invoice ID" 
                value={invData.invoiceId} 
                onChange={e => setInvData({...invData, invoiceId: e.target.value})}
                style={{ padding: "0.75rem", borderRadius: "8px", border: "1px solid #e2e8f0" }}
              />
              <input 
                placeholder="Customer Name" 
                value={invData.customerName} 
                onChange={e => setInvData({...invData, customerName: e.target.value})}
                style={{ padding: "0.75rem", borderRadius: "8px", border: "1px solid #e2e8f0" }}
              />
            </div>
            <input 
              placeholder="Customer Email" 
              value={invData.customerEmail} 
              onChange={e => setInvData({...invData, customerEmail: e.target.value})}
              style={{ padding: "0.75rem", borderRadius: "8px", border: "1px solid #e2e8f0" }}
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <input 
                type="number" 
                placeholder="Amount (in cents)" 
                value={invData.amountCents} 
                onChange={e => setInvData({...invData, amountCents: Number(e.target.value)})}
                style={{ padding: "0.75rem", borderRadius: "8px", border: "1px solid #e2e8f0" }}
              />
              <input 
                type="date" 
                value={invData.dueDate} 
                onChange={e => setInvData({...invData, dueDate: e.target.value})}
                style={{ padding: "0.75rem", borderRadius: "8px", border: "1px solid #e2e8f0" }}
              />
            </div>
            <button 
              type="submit" 
              disabled={loading}
              style={{ padding: "0.75rem 1.5rem", backgroundColor: "#0f172a", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, marginTop: "0.5rem" }}
            >
              Inject Invoice
            </button>
          </form>
        </section>

        {message && (
          <div style={{ 
            padding: "1rem", 
            backgroundColor: message.startsWith("Error") ? "#fee2e2" : "#dcfce7",
            color: message.startsWith("Error") ? "#991b1b" : "#166534",
            borderRadius: "8px",
            fontSize: "0.875rem",
            fontWeight: 500
          }}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
}
