import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listOrders } from "../../services/orderService";
import type { OrderDoc } from "../../types/order";

type AdminOrderRow = { id: string } & OrderDoc;

export function OrderListPage() {
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await listOrders(300);
        setOrders(data as AdminOrderRow[]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return <div style={{ padding: 20, color: "var(--muted)" }}>Loading orders…</div>;
  }

  return (
    <div style={{ padding: 20 }}>
      <div className="h1">Orders</div>
      <div className="sub" style={{ marginTop: 6 }}>
        Total orders: {orders.length}
      </div>

      <div style={{ marginTop: 16, display: "grid", gap: 12 }}>
        {orders.map((o) => (
          <Link
            key={o.id}
            to={`/orders/${o.id}`}
            style={{
              textDecoration: "none",
              color: "rgba(255,255,255,0.92)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 16,
              padding: 14,
              background: "rgba(255,255,255,0.02)",
            }}
          >
            <div style={{ fontWeight: 900, fontSize: 16 }}>{o.orderId || o.id}</div>
            <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>
              Status: {o.status || "—"} • Payment: {o.paymentMethod || "—"}
            </div>
            <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>
              Total: ₹{o.total ?? 0}
            </div>
          </Link>
        ))}

        {orders.length === 0 && (
          <div style={{ color: "var(--muted)", marginTop: 12 }}>No orders found.</div>
        )}
      </div>
    </div>
  );
}