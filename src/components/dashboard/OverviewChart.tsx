import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const data = [
  { name: "Jan", v: 12 },
  { name: "Feb", v: 18 },
  { name: "Mar", v: 16 },
  { name: "Apr", v: 26 },
  { name: "May", v: 32 },
  { name: "Jun", v: 29 },
  { name: "Jul", v: 41 },
  { name: "Aug", v: 48 },
];

export function OverviewChart() {
  return (
    <div className="card">
      <div className="cardInner">
        <div className="row" style={{ marginBottom: 10 }}>
          <div>
            <div style={{ fontWeight: 900 }}>Overview</div>
            <div style={{ color: "var(--muted)", fontSize: 12 }}>Monthly performance</div>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <span className="badge">Revenue</span>
            <span className="badge" style={{ opacity: 0.7 }}>
              Orders
            </span>
            <span className="badge" style={{ opacity: 0.7 }}>
              Profit
            </span>
          </div>
        </div>

        <div style={{ height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ left: -10, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="name" stroke="rgba(255,255,255,0.45)" />
              <YAxis stroke="rgba(255,255,255,0.45)" />
              <Tooltip
                contentStyle={{
                  background: "rgba(15,23,42,0.95)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: 12,
                  color: "rgba(255,255,255,0.9)",
                }}
              />
              <Area type="monotone" dataKey="v" stroke="rgba(34,197,94,0.9)" fill="rgba(34,197,94,0.18)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}