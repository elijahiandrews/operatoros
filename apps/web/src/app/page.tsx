export default function HomePage() {
  return (
    <main
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        gap: "1rem",
        padding: "2rem",
      }}
    >
      <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: 0 }}>OperatorOS</h1>
      <p style={{ color: "#94a3b8", margin: 0 }}>
        Background operations system — scaffold ready.
      </p>
      <a
        href="/api/health"
        style={{ color: "#38bdf8", textDecoration: "underline" }}
      >
        API health →
      </a>
    </main>
  );
}
