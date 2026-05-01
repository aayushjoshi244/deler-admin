import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getOrderById, releasePayment } from "../../services/orderService";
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
  const [releasing, setReleasing] = useState(false);
  const [releaseError, setReleaseError] = useState<string | null>(null);

  const fetchOrder = async () => {
    if (!orderId) return;
    try {
      const data = await getOrderById(orderId);
      setOrder(data);
    } catch (err) {
      console.error(err);
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const handleReleasePayment = async () => {
    if (!orderId) return;
    setReleasing(true);
    setReleaseError(null);
    try {
      const success = await releasePayment(orderId);
      if (success) {
        await fetchOrder(); // refresh order data
      } else {
        setReleaseError("Failed to release payment. Try again.");
      }
    } catch (err: any) {
      setReleaseError(err.message || "Something went wrong");
    } finally {
      setReleasing(false);
    }
  };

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

  const isCompletedOrDelivered = (order.status?.toUpperCase() === "COMPLETED" || order.status?.toUpperCase() === "DELIVERED");
  const paymentReleased = order.paymentReleased === true;

  return (
    <div style={{ padding: 20 }}>
      <div className="h1">Order {order.id}</div>
      <div className="sub" style={{ marginTop: 6 }}>
        Order ID: {order.orderId || order.id}
      </div>

      {/* Status Timeline */}
      <div className="card" style={{ margin: "20px 0" }}>
        <div className="cardInner">
          <div style={{ fontWeight: 900, marginBottom: 16 }}>Order Status</div>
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
                  }}
                >
                  <div
                    style={{
                      fontSize: 28,
                      filter: isCompleted ? "grayscale(0)" : "grayscale(1)",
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
                  {isCurrent && <div style={{ fontSize: 10, color: "#3b82f6", marginTop: 4 }}>▼</div>}
                  {isDelivered && <div style={{ fontSize: 10, color: "#22c55e", marginTop: 4 }}>✓</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Summary & Address Cards */}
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

      {/* Payment Status Card (only for completed/delivered orders) */}
      {isCompletedOrDelivered && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="cardInner" style={{ display: "grid", gap: 12 }}>
            <div style={{ fontWeight: 900 }}>Payment Status</div>
            <div>
              <span
                style={{
                  background: paymentReleased ? "#22c55e20" : "#f59e0b20",
                  color: paymentReleased ? "#22c55e" : "#f59e0b",
                  padding: "4px 12px",
                  borderRadius: 999,
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                {paymentReleased ? "✅ Payment Released" : "⏳ Payment Pending"}
              </span>
              {paymentReleased && order.paymentReleasedAt && (
                <span style={{ marginLeft: 12, fontSize: 12, color: "var(--muted)" }}>
                  Released on {new Date(order.paymentReleasedAt).toLocaleDateString()}
                </span>
              )}
            </div>

            {!paymentReleased && (
              <button
                onClick={handleReleasePayment}
                disabled={releasing}
                style={{
                  background: "#3b82f6",
                  color: "white",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: 8,
                  cursor: releasing ? "not-allowed" : "pointer",
                  opacity: releasing ? 0.6 : 1,
                  fontWeight: 600,
                }}
              >
                {releasing ? "Releasing..." : "Release Payment"}
              </button>
            )}
            {releaseError && <div style={{ color: "crimson", fontSize: 13 }}>{releaseError}</div>}
          </div>
        </div>
      )}

      {/* Items Card */}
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