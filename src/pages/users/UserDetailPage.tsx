import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getUser,
  listOrdersForUserFromSubcollection,
} from "../../services/userService";
import type { UserDoc } from "../../types/user";
import type { OrderDoc } from "../../types/order";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase/firebase";

type UserWithId = { id: string } & UserDoc;
type OrderWithId = { id: string } & OrderDoc;
type AddressDoc = {
  fullName?: string;
  phone?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  pincode?: string;
  landmark?: string;
};

function formatDate(value: any) {
  try {
    if (value?.toDate && typeof value.toDate === "function") {
      return value.toDate().toLocaleString();
    }
    if (typeof value === "number") {
      return new Date(value).toLocaleString();
    }
    return "—";
  } catch {
    return "—";
  }
}

function formatCurrency(value: unknown) {
  const amount = typeof value === "number" ? value : Number(value ?? 0);
  return `₹${Number.isFinite(amount) ? amount.toFixed(2) : "0.00"}`;
}

function getOrderItemCount(order: OrderDoc) {
  const items = order.items;
  if (!Array.isArray(items)) return 0;
  return items.reduce((sum, item) => sum + (item.qty ?? item.quantity ?? 0), 0);
}

function getOrderPreviewNames(order: OrderDoc) {
  const items = order.items;
  if (!Array.isArray(items) || items.length === 0) return "No items";
  const names = items
    .map((item) => (item.name || item.productName || "").trim())
    .filter(Boolean);
  if (names.length === 0) return "No items";
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]}, ${names[1]}`;
  return `${names[0]}, ${names[1]} +${names.length - 2} more`;
}

function getStatusColor(status?: string) {
  switch ((status || "").toLowerCase()) {
    case "delivered":
      return { bg: "rgba(34,197,94,0.16)", color: "#86efac" };
    case "assigned":
      return { bg: "rgba(59,130,246,0.16)", color: "#93c5fd" };
    case "otp_ready":
      return { bg: "rgba(245,158,11,0.16)", color: "#fcd34d" };
    case "cancelled":
      return { bg: "rgba(239,68,68,0.16)", color: "#fca5a5" };
    case "processing":
      return { bg: "rgba(168,85,247,0.16)", color: "#d8b4fe" };
    default:
      return { bg: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.9)" };
  }
}

// ✅ Helper to convert address (string or object) to readable string
function getAddressString(order: OrderDoc): string {
  const addr = order.address;
  if (typeof addr === "string") return addr;
  if (addr && typeof addr === "object") {
    const obj = addr as any;
    const parts = [
      obj.line1,
      obj.line2,
      obj.city,
      obj.state,
      obj.pincode,
    ].filter(Boolean);
    return parts.join(", ");
  }
  return "—";
}

export function UserDetailPage() {
  const { userId } = useParams();
  const [user, setUser] = useState<UserWithId | null>(null);
  const [orders, setOrders] = useState<OrderWithId[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageFailed, setImageFailed] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<AddressDoc | null>(
    null,
  );

  const profile = user?.profile ?? {};
  const profileImageUrl = user?.profile?.photoUrl?.trim() || "";
  const avatarSource = profile.name || profile.email || user?.id || "U";
  const avatarText =
    avatarSource
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "U";

  useEffect(() => setImageFailed(false), [profileImageUrl]);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const u = await getUser(userId);
        let o: OrderWithId[] = [];
        try {
          o = await listOrdersForUserFromSubcollection(userId, 100);
        } catch (err) {
          console.error("Orders query failed (index may be building)", err);
        }
        setOrders(o);
        setUser(u);
        // ❌ removed duplicate setOrders(o) here
        const selectedAddressId = u?.selectedAddressId;
        if (selectedAddressId) {
          const addressSnap = await getDoc(
            doc(db, "users", userId, "addresses", selectedAddressId),
          );
          if (addressSnap.exists())
            setSelectedAddress(addressSnap.data() as AddressDoc);
          else setSelectedAddress(null);
        } else {
          setSelectedAddress(null);
        }
      } catch (error) {
        console.error(error);
        setSelectedAddress(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [userId]);

  const totalSpent = useMemo(
    () =>
      orders.reduce(
        (sum, order) => sum + (order.total ?? order.totalAmount ?? 0),
        0,
      ),
    [orders],
  );
  const totalItemsOrdered = useMemo(
    () => orders.reduce((sum, order) => sum + getOrderItemCount(order), 0),
    [orders],
  );

  if (loading)
    return (
      <div style={{ padding: 20, color: "var(--muted)" }}>Loading user…</div>
    );
  if (!user)
    return <div style={{ padding: 20, color: "crimson" }}>User not found.</div>;

  return (
    <div style={{ padding: 20 }}>
      <div className="card" style={{ overflow: "hidden", marginBottom: 18 }}>
        <div
          className="cardInner"
          style={{
            display: "grid",
            gridTemplateColumns: "120px 1fr",
            gap: 18,
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: 110,
              height: 110,
              minWidth: 110,
              borderRadius: "50%",
              overflow: "hidden",
              border: "2px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.06)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: 32,
            }}
          >
            {profileImageUrl && !imageFailed ? (
              <img
                src={profileImageUrl}
                alt="Profile"
                onError={() => setImageFailed(true)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            ) : (
              <span>{avatarText}</span>
            )}
          </div>
          <div>
            <div className="h1">{profile.name || "Unnamed User"}</div>
            <div className="sub" style={{ marginTop: 8 }}>
              {profile.email || "—"}
            </div>
            <div className="sub" style={{ marginTop: 4 }}>
              {profile.phone || "—"}
            </div>
            <div className="sub" style={{ marginTop: 4 }}>
              UID: {user.id}
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 14,
        }}
      >
        <div className="card">
          <div className="cardInner" style={{ display: "grid", gap: 8 }}>
            <div style={{ fontWeight: 900 }}>Profile Details</div>
            <div>
              Name: <b>{profile.name || "—"}</b>
            </div>
            <div>
              Email: <b>{profile.email || "—"}</b>
            </div>
            <div>
              Phone: <b>{profile.phone || "—"}</b>
            </div>
            <div>
              <div>Selected address:</div>
              {selectedAddress ? (
                <div style={{ marginTop: 4 }}>
                  <div>
                    <b>{selectedAddress.fullName || "—"}</b>
                  </div>
                  <div>{selectedAddress.phone || "—"}</div>
                  <div>{selectedAddress.line1 || "—"}</div>
                  {selectedAddress.line2 && <div>{selectedAddress.line2}</div>}
                  <div>
                    {selectedAddress.city || "—"},{" "}
                    {selectedAddress.state || "—"} -{" "}
                    {selectedAddress.pincode || "—"}
                  </div>
                  {selectedAddress.landmark && (
                    <div>{selectedAddress.landmark}</div>
                  )}
                </div>
              ) : (
                <b>—</b>
              )}
            </div>
            <div>
              Joined: <b>{formatDate(user.createdAt)}</b>
            </div>
            <div>
              Last updated: <b>{formatDate(user.updatedAt)}</b>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="cardInner" style={{ display: "grid", gap: 8 }}>
            <div style={{ fontWeight: 900 }}>Order Insights</div>
            <div>
              Total orders: <b>{orders.length}</b>
            </div>
            <div>
              Total spent: <b>{formatCurrency(totalSpent)}</b>
            </div>
            <div>
              Total items ordered: <b>{totalItemsOrdered}</b>
            </div>
            <div>
              Wishlist items: <b>{user.wishlist?.length ?? 0}</b>
            </div>
            <div>
              Cart items:{" "}
              <b>{Array.isArray(user.cart) ? user.cart.length : 0}</b>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="cardInner">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div style={{ fontWeight: 900 }}>Orders by this user</div>
            <div className="badge">{orders.length}</div>
          </div>
          {orders.length === 0 ? (
            <div style={{ marginTop: 12, color: "var(--muted)" }}>
              No orders found.
            </div>
          ) : (
            <div style={{ marginTop: 14, display: "grid", gap: 12 }}>
              {orders.map((order) => {
                const statusStyle = getStatusColor(order.status);
                const itemCount = getOrderItemCount(order);
                const previewNames = getOrderPreviewNames(order);
                const addressString = getAddressString(order); // ✅ use helper
                const building = order.buildingName;
                const landmark = order.landmark;
                const notes = order.deliveryNotes;
                return (
                  <Link
                    key={order.id}
                    to={`/orders/${order.id}`}
                    style={{
                      textDecoration: "none",
                      color: "rgba(255,255,255,0.92)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: 16,
                      padding: 14,
                      display: "grid",
                      gap: 10,
                      background: "rgba(255,255,255,0.02)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: 12,
                        flexWrap: "wrap",
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 900, fontSize: 16 }}>
                          {previewNames}
                        </div>
                        <div
                          style={{
                            color: "var(--muted)",
                            fontSize: 13,
                            marginTop: 4,
                          }}
                        >
                          {itemCount} item{itemCount === 1 ? "" : "s"} •{" "}
                          {formatCurrency(order.total ?? order.totalAmount)}
                        </div>
                      </div>
                      <div
                        style={{
                          padding: "6px 10px",
                          borderRadius: 999,
                          fontSize: 12,
                          fontWeight: 800,
                          textTransform: "capitalize",
                          background: statusStyle.bg,
                          color: statusStyle.color,
                        }}
                      >
                        {order.status || "unknown"}
                      </div>
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: 10,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                          Payment
                        </div>
                        <div style={{ marginTop: 4 }}>
                          {order.paymentMethod || "—"}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                          Ordered On
                        </div>
                        <div style={{ marginTop: 4 }}>
                          {formatDate(order.createdAt)}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                          Delivery To
                        </div>
                        <div style={{ marginTop: 4 }}>
                          {order.buyerName || profile.name || "—"}
                        </div>
                        <div
                          style={{
                            color: "var(--muted)",
                            fontSize: 13,
                            marginTop: 2,
                          }}
                        >
                          {building && <span>{building}, </span>}
                          {landmark && <span>{landmark}, </span>}
                          {addressString} {/* ✅ now safe */}
                          {notes && (
                            <div style={{ marginTop: 4, fontStyle: "italic" }}>
                              Note: {notes}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {order.items && order.items.length > 0 && (
                      <div>
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                          Items
                        </div>
                        <div style={{ marginTop: 6, display: "grid", gap: 6 }}>
                          {order.items.slice(0, 3).map((item, idx) => (
                            <div
                              key={idx}
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                gap: 12,
                                fontSize: 13,
                                color: "rgba(255,255,255,0.88)",
                              }}
                            >
                              <div style={{ flex: 1 }}>
                                {item.name ||
                                  item.productName ||
                                  "Unnamed product"}
                              </div>
                              <div>
                                Qty: {item.qty ?? item.quantity ?? 0} •{" "}
                                {formatCurrency(item.unitPrice ?? item.price)}
                              </div>
                            </div>
                          ))}
                          {order.items.length > 3 && (
                            <div
                              style={{ fontSize: 12, color: "var(--muted)" }}
                            >
                              +{order.items.length - 3} more item(s)
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}