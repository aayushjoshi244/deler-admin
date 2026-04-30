import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase/firebase";
import type { OrderDoc } from "../../types/order";

// Order statuses in sequence
const statusSteps = [
  { key: "PLACED", label: "Placed", icon: "🛒" },
  { key: "PROCESSING", label: "Processing", icon: "⚙️" },
  { key: "ASSIGNED", label: "Assigned", icon: "🚚" },
  { key: "OTP_READY", label: "OTP Ready", icon: "🔐" },
  { key: "OUT_FOR_DELIVERY", label: "Out for Delivery", icon: "📦" },
  { key: "DELIVERED", label: "Delivered", icon: "✅" },
];

export function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<({ id: string } & OrderDoc) | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;
    (async () => {
      try {
        const docRef = doc(db, "orders", orderId);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          setOrder({ id: snap.id, ...snap.data() } as any);
        } else {
          setOrder(null);
        }
      } catch (err) {
        console.error(err);
        setOrder(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [orderId]);

  if (loading) {
    return <div style={{ padding: 20, color: "var(--muted)" }}>Loading order…</div>;
  }

  if (!order) {
    return <div style={{ padding: 20, color: "crimson" }}>Order not found.</div>;
  }

  const currentStatus = order.status?.toUpperCase() || "PLACED";
  const currentIndex = statusSteps.findIndex(s => s.key === currentStatus);
  const isDelivered = currentStatus === "DELIVERED";
  const progressPercent = isDelivered ? 100 : ((currentIndex + 1) / statusSteps.length) * 100;

  return (
    <div style={{ padding: 20 }}>
      <div className="h1">Order {order.id}</div>
      <div className="sub" style={{ marginTop: 6 }}>
        Order ID: {order.orderId || order.id}
      </div>

      {/* Animated Status Timeline */}
      <div className="card" style={{ margin: "20px 0" }}>
        <div className="cardInner">
          <div style={{ fontWeight: 900, marginBottom: 16 }}>Order Status</div>

          {/* Progress bar */}
          <div
            style={{
              height: 6,
              background: "#2a2a2a",
              borderRadius: 3,
              marginBottom: 24,
            }}
          >
            <div
              style={{
                width: `${progressPercent}%`,
                height: "100%",
                background: isDelivered ? "#22c55e" : "#3b82f6",
                borderRadius: 3,
                transition: "width 0.5s ease-in-out",
              }}
            />
          </div>

          {/* Steps */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            {statusSteps.map((step, idx) => {
              const isCompleted = isDelivered || idx <= currentIndex;
              const isCurrent = idx === currentIndex && !isDelivered;
              const stepColor = isCompleted ? "#22c55e" : "#666";

              return (
                <div
                  key={step.key}
                  style={{
                    flex: 1,
                    textAlign: "center",
                    opacity: isCompleted ? 1 : 0.5,
                    transition: "opacity 0.3s",
                  }}
                >
                  <div
                    style={{
                      fontSize: 28,
                      filter: isCompleted ? "grayscale(0)" : "grayscale(1)",
                      transition: "filter 0.3s",
                      color: stepColor,
                    }}
                  >
                    {step.icon}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: isCurrent ? "bold" : "normal",
                      marginTop: 8,
                      color: isCurrent ? "#3b82f6" : stepColor,
                    }}
                  >
                    {step.label}
                  </div>
                  {isCurrent && (
                    <div style={{ fontSize: 10, color: "#3b82f6", marginTop: 4 }}>▼</div>
                  )}
                  {isDelivered && (
                    <div style={{ fontSize: 10, color: "#22c55e", marginTop: 4 }}>✓</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Cards for Summary, Address, Vendor, Customer, Items (unchanged) */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 18 }}>
        <div className="card">
          <div className="cardInner" style={{ display: "grid", gap: 8 }}>
            <div style={{ fontWeight: 900 }}>Summary</div>
            <div>Status: <b>{order.status || "—"}</b></div>
            <div>Total: <b>₹{order.total ?? 0}</b></div>
            <div>Payment method: <b>{order.paymentMethod || "—"}</b></div>
          </div>
        </div>

        <div className="card">
          <div className="cardInner" style={{ display: "grid", gap: 8 }}>
            <div style={{ fontWeight: 900 }}>Delivery Address</div>
            {order.buildingName && <div>Building: {order.buildingName}</div>}
            {order.landmark && <div>Landmark: {order.landmark}</div>}
            <div>{order.address || "—"}</div>
            {order.deliveryNotes && <div>Notes: {order.deliveryNotes}</div>}
          </div>
        </div>

        <div className="card">
          <div className="cardInner" style={{ display: "grid", gap: 8 }}>
            <div style={{ fontWeight: 900 }}>Vendor</div>
            <div>{order.vendorName || "—"}</div>
            <div>{order.vendorPhone || "—"}</div>
          </div>
        </div>

        <div className="card">
          <div className="cardInner" style={{ display: "grid", gap: 8 }}>
            <div style={{ fontWeight: 900 }}>Customer</div>
            <div>{order.buyerName || "—"}</div>
            <div>{order.buyerPhone || "—"}</div>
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
                  <div style={{ fontWeight: 900 }}>{item.name || item.productId || "Item"}</div>
                  <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>
                    Qty: {item.qty ?? 0} • ₹{item.unitPrice ?? 0}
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