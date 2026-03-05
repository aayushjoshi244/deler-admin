import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Tags,
  Boxes,
  ShoppingCart,
  Users,
  Settings,
  LogOut,
  Store,
  Layers,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

function Item({ to, label, Icon }: { to: string; label: string; Icon: any }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      style={({ isActive }) => ({
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 12px",
        borderRadius: 14,
        textDecoration: "none",
        fontWeight: 800,
        color: isActive ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.70)",
        background: isActive ? "rgba(37,99,235,0.22)" : "transparent",
        border: isActive
          ? "1px solid rgba(37,99,235,0.35)"
          : "1px solid transparent",
      })}
    >
      <Icon size={18} />
      {label}
    </NavLink>
  );
}

export function Sidebar() {
  const { logout, isAdmin } = useAuth();

  return (
    <aside
      style={{
        padding: 16,
        borderRight: "1px solid rgba(255,255,255,0.08)",
        background: "var(--panel2)",
      }}
    >
      <div className="card">
        <div className="cardInner">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                display: "grid",
                placeItems: "center",
                background: "rgba(34,197,94,0.18)",
                border: "1px solid rgba(34,197,94,0.25)",
              }}
            >
              <LayoutDashboard size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 900 }}>Deler Admin</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>
                Dashboard
              </div>
            </div>
          </div>

          {isAdmin && (
            <div style={{ marginTop: 14, display: "grid", gap: 6 }}>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--muted2)",
                  letterSpacing: 1,
                  margin: "6px 0 2px",
                }}
              >
                OVERVIEW
              </div>
              <Item to="/" label="Dashboard" Icon={LayoutDashboard} />
              <Item to="/brands" label="Brands & Models" Icon={Tags} />

              <div
                style={{
                  fontSize: 11,
                  color: "var(--muted2)",
                  letterSpacing: 1,
                  margin: "10px 0 2px",
                }}
              >
                COMMERCE
              </div>
              <Item to="/vendors" label="Vendors" Icon={Store} />
              <Item to="/products" label="Products" Icon={Boxes} />
              <Item to="/categories" label="Categories" Icon={Layers} />
              <Item to="/orders" label="Orders" Icon={ShoppingCart} />
              <Item to="/users" label="Users" Icon={Users} />
              <Item to="/settings" label="Settings" Icon={Settings} />

              <button
                className="btn"
                style={{ marginTop: 12, width: "100%" }}
                onClick={() => void logout()}
              >
                <LogOut size={16} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
