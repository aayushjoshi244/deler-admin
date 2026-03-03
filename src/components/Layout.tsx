import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

function Item({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) => `navItem ${isActive ? "navItemActive" : ""}`}
    >
      {label}
    </NavLink>
  );
}

export function Layout() {
  const { logout } = useAuth();

  return (
    <div className="appShell">
      <aside className="sidebar">
        <div className="sidebarHeader">
          <div className="brandTitle">Deler Bhai Admin</div>
          <div className="brandSub">Catalog & operations</div>
        </div>

        <nav className="nav">
          <Item to="/" label="Brands" />
          <Item to="/vendors" label="Vendors" />
          <Item to="/products" label="Products" />
          <Item to="/orders" label="Orders" />
          <Item to="/users" label="Users" />
          <Item to="/settings" label="Settings" />
        </nav>

        <div className="sidebarFooter">
          <button className="btn btnGhost" style={{ width: "100%" }} onClick={() => void logout()}>
            Logout
          </button>
        </div>
      </aside>

      <main className="main">
        <div className="container">
          <div className="mainCard">
            <div className="mainInner">
              <Outlet />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}