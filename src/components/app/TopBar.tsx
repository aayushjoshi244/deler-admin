import { Bell, Search, Settings2 } from "lucide-react";

export function TopBar() {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 18px",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        background: "var(--panel)",
      }}
    >
      <div style={{ flex: 1, maxWidth: 520 }}>
        <div style={{ position: "relative" }}>
          <Search size={16} style={{ position: "absolute", left: 12, top: 12, opacity: 0.7 }} />
          <input className="input" placeholder="Search anything…" style={{ paddingLeft: 36 }} />
        </div>
      </div>

      <button className="btn btnPrimary">+ New</button>

      <button className="btn" title="Notifications">
        <Bell size={16} />
      </button>

      <button className="btn" title="Settings">
        <Settings2 size={16} />
      </button>

      <div
        title="Admin"
        style={{
          width: 34,
          height: 34,
          borderRadius: 999,
          background: "rgba(255,255,255,0.10)",
          border: "1px solid rgba(255,255,255,0.10)",
          display: "grid",
          placeItems: "center",
          fontWeight: 900,
        }}
      >
        A
      </div>
    </header>
  );
}