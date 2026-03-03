import type { ReactNode } from "react";

export function StatCard(props: {
  title: string;
  value: string;
  delta?: string;
  deltaPositive?: boolean;
  icon: ReactNode;
}) {
  return (
    <div className="card">
      <div className="cardInner">
        <div className="row">
          <div style={{ color: "var(--muted)", fontWeight: 800 }}>{props.title}</div>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              display: "grid",
              placeItems: "center",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.10)",
            }}
          >
            {props.icon}
          </div>
        </div>

        <div style={{ marginTop: 10, fontSize: 26, fontWeight: 900 }}>{props.value}</div>

        <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 8 }}>
          <span
            className="badge"
            style={{
              color: props.deltaPositive === false ? "var(--danger)" : "rgba(34,197,94,0.95)",
              borderColor: "rgba(255,255,255,0.10)",
            }}
          >
            {props.delta}
          </span>
          <span style={{ color: "var(--muted)", fontSize: 12 }}>vs last month</span>
        </div>
      </div>
    </div>
  );
}