import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getUser, listOrdersForUser } from "../../services/userService";
import type { UserDoc } from "../../types/user";
import type { OrderDoc } from "../../types/order";

export function UserDetailPage() {
  const { userId } = useParams();

  const [user, setUser] = useState<({ id: string } & UserDoc) | null>(null);
  const [orders, setOrders] = useState<Array<{ id: string } & OrderDoc>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    (async () => {
      try {
        const u = await getUser(userId);
        const o = await listOrdersForUser(userId, 100);
        setUser(u);
        setOrders(o);
      } finally {
        setLoading(false);
      }
    })();
  }, [userId]);

  if (loading) {
    return <div style={{ padding: 20, color: "var(--muted)" }}>Loading user…</div>;
  }

  if (!user) {
    return <div style={{ padding: 20, color: "crimson" }}>User not found.</div>;
  }

  const profile = user.profile ?? {};

  return (
    <div style={{ padding: 20 }}>
      <div className="h1">{profile.name || "Unnamed User"}</div>
      <div className="sub" style={{ marginTop: 6 }}>
        {profile.email || "—"} • {profile.phone || "—"}
      </div>
      <div className="sub" style={{ marginTop: 4 }}>UID: {user.id}</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 18 }}>
        <div className="card">
          <div className="cardInner" style={{ display: "grid", gap: 8 }}>
            <div style={{ fontWeight: 900 }}>Profile</div>
            <div>Name: <b>{profile.name || "—"}</b></div>
            <div>Email: <b>{profile.email || "—"}</b></div>
            <div>Phone: <b>{profile.phone || "—"}</b></div>
            <div>Selected address: <b>{user.selectedAddressId || "—"}</b></div>
          </div>
        </div>

        <div className="card">
          <div className="cardInner" style={{ display: "grid", gap: 8 }}>
            <div style={{ fontWeight: 900 }}>Stats</div>
            <div>Orders: <b>{orders.length}</b></div>
            <div>Wishlist items: <b>{user.wishlist?.length ?? 0}</b></div>
            <div>Cart items: <b>{Array.isArray(user.cart) ? user.cart.length : 0}</b></div>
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
            <div style={{ marginTop: 12, color: "var(--muted)" }}>No orders found.</div>
          ) : (
            <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
              {orders.map((o) => (
                <Link
                  key={o.id}
                  to={`/orders/${user.id}/${o.id}`}
                  style={{
                    textDecoration: "none",
                    color: "rgba(255,255,255,0.92)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 14,
                    padding: 12,
                  }}
                >
                  <div style={{ fontWeight: 900 }}>{o.id}</div>
                  <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>
                    {o.status || "—"} • ₹{o.totalAmount ?? 0}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}