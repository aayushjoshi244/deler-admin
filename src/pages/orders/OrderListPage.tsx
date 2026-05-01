import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listOrders } from "../../services/orderService";
import type { OrderDoc } from "../../types/order";

type AdminOrderRow = { id: string } & OrderDoc;
type PaymentFilter = "all" | "pending" | "released";

export function OrderListPage() {
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [filter, setFilter] = useState<PaymentFilter>("all");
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

  const filteredOrders = orders.filter((o) => {
    const isCompletedOrDelivered = o.status?.toUpperCase() === "COMPLETED" || o.status?.toUpperCase() === "DELIVERED";
    if (filter === "all") return true;
    if (filter === "pending") {
      return isCompletedOrDelivered && o.paymentReleased !== true;
    }
    if (filter === "released") {
      return isCompletedOrDelivered && o.paymentReleased === true;
    }
    return true;
  });

  if (loading) return <div style={{ padding: 20, color: "var(--muted)" }}>Loading orders…</div>;

  return (
    <div style={{ padding: 20 }}>
      <div className="h1">Orders</div>
      <div className="sub" style={{ marginTop: 6 }}>Total orders: {orders.length}</div>

      {/* Filter Chips */}
      <div style={{ display: "flex", gap: 10, marginTop: 16, marginBottom: 16 }}>
        <button
          onClick={() => setFilter("all")}
          style={{
            padding: "6px 14px",
            borderRadius: 999,
            border: "none",
            background: filter === "all" ? "#3b82f6" : "rgba(255,255,255,0.1)",
            color: filter === "all" ? "white" : "rgba(255,255,255,0.9)",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          All
        </button>
        <button
          onClick={() => setFilter("pending")}
          style={{
            padding: "6px 14px",
            borderRadius: 999,
            border: "none",
            background: filter === "pending" ? "#f59e0b" : "rgba(255,255,255,0.1)",
            color: filter === "pending" ? "white" : "rgba(255,255,255,0.9)",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Pending Payment
        </button>
        <button
          onClick={() => setFilter("released")}
          style={{
            padding: "6px 14px",
            borderRadius: 999,
            border: "none",
            background: filter === "released" ? "#22c55e" : "rgba(255,255,255,0.1)",
            color: filter === "released" ? "white" : "rgba(255,255,255,0.9)",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Payment Released
        </button>
      </div>

      <div style={{ marginTop: 16, display: "grid", gap: 12 }}>
        {filteredOrders.map((o) => (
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
              Status: {o.status || "—"} • Payment method: {o.paymentMethod || "—"}
            </div>
            <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>
              Total: ₹{o.total ?? 0}
            </div>

            {/* Payment status chip for completed/delivered orders */}
            {(o.status?.toUpperCase() === "COMPLETED" || o.status?.toUpperCase() === "DELIVERED") && (
              <div style={{ marginTop: 8 }}>
                <span
                  style={{
                    background: o.paymentReleased ? "#22c55e20" : "#f59e0b20",
                    color: o.paymentReleased ? "#22c55e" : "#f59e0b",
                    padding: "4px 8px",
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  {o.paymentReleased ? "✅ Payment Released" : "⏳ Payment Pending"}
                </span>
              </div>
            )}
          </Link>
        ))}

        {filteredOrders.length === 0 && (
          <div style={{ color: "var(--muted)", marginTop: 12 }}>
            {filter === "all" ? "No orders found." : `No orders with ${filter === "pending" ? "pending payment" : "released payment"}.`}
          </div>
        )}
      </div>
    </div>
  );
}