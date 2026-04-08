import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getOrder } from "../../services/orderService";
import type { OrderDoc } from "../../types/order";

export function OrderDetailPage() {
  const { userId, orderId } = useParams();
  const [order, setOrder] = useState<({ id: string } & OrderDoc) | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || !orderId) return;

    (async () => {
      try {
        const data = await getOrder(userId, orderId);
        setOrder(data);
      } finally {
        setLoading(false);
      }
    })();
  }, [userId, orderId]);

  if (loading) {
    return <div style={{ padding: 20, color: "var(--muted)" }}>Loading order…</div>;
  }

  if (!order) {
    return <div style={{ padding: 20, color: "crimson" }}>Order not found.</div>;
  }

  return (
    <div style={{ padding: 20 }}>
      <div className="h1">Order {order.id}</div>
      <div className="sub" style={{ marginTop: 6 }}>
        User: {userId}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 18 }}>
        <div className="card">
          <div className="cardInner" style={{ display: "grid", gap: 8 }}>
            <div style={{ fontWeight: 900 }}>Summary</div>
            <div>Status: <b>{order.status || "—"}</b></div>
            <div>Total: <b>₹{order.totalAmount ?? 0}</b></div>
            <div>Payment method: <b>{order.paymentMethod || "—"}</b></div>
            <div>Payment status: <b>{order.paymentStatus || "—"}</b></div>
          </div>
        </div>

        <div className="card">
          <div className="cardInner" style={{ display: "grid", gap: 8 }}>
            <div style={{ fontWeight: 900 }}>Shipping Address</div>
            <div><b>{order.shippingAddress?.fullName || "—"}</b></div>
            <div>{order.shippingAddress?.phone || "—"}</div>
            <div>{order.shippingAddress?.line1 || "—"}</div>
            <div>{order.shippingAddress?.line2 || ""}</div>
            <div>
              {order.shippingAddress?.city || ""} {order.shippingAddress?.state || ""} {order.shippingAddress?.pincode || ""}
            </div>
            <div>{order.shippingAddress?.landmark || ""}</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="cardInner">
          <div style={{ fontWeight: 900 }}>Items</div>

          {order.items?.length ? (
            <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 14,
                    padding: 12,
                  }}
                >
                  <div style={{ fontWeight: 900 }}>{item.productName || item.productId || "Item"}</div>
                  <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>
                    Qty: {item.quantity ?? 0} • ₹{item.price ?? 0}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ marginTop: 12, color: "var(--muted)" }}>No items.</div>
          )}
        </div>
      </div>
    </div>
  );
}