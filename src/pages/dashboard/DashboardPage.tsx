// src/pages/dashboard/DashboardPage.tsx
import { useEffect, useState } from "react";
import {
  getDashboardStats,
  type DashboardStats,
} from "../../services/dashboardService";
import {
  ShoppingCart,
  Users,
  Eye,
  RefreshCw,
  Package,
  Tags,
  AlertTriangle,
} from "lucide-react";
import { StatCard } from "../../components/dashboard/StatCard";
import { OverviewChart } from "../../components/dashboard/OverviewChart";
import { useAuth } from "../../contexts/AuthContext";
import { subscribePendingProducts } from "../../services/productService";
import type { ProductDoc } from "../../types/product";

export function DashboardPage() {
  const { loading: authLoading, isAdmin } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const vendorProductsFlatCount = stats
    ? String(stats.vendorProductsFlat)
    : loading
      ? "…"
      : "0";
  const categoriesCount = stats
    ? String(stats.categories)
    : loading
      ? "…"
      : "0";

  const [pendingProducts, setPendingProducts] = useState<
    Array<{ id: string } & ProductDoc>
  >([]);

  useEffect(() => {
    const unsub = subscribePendingProducts(setPendingProducts);
    return () => unsub();
  }, []);

  async function loadStats() {
    setError(null);
    setLoading(true);
    try {
      const s = await getDashboardStats();
      setStats(s);
    } catch (err: unknown) {
      console.error("Failed to load dashboard stats", err);
      setError(err instanceof Error ? err.message : "Failed to load stats");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) return;
    void loadStats();
  }, [authLoading, isAdmin]);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await loadStats();
    } finally {
      setRefreshing(false);
    }
  }

  // safe getters with fallbacks while loading
  const brandsCount = stats ? String(stats.brands) : loading ? "…" : "0";
  const modelsCount = stats ? String(stats.models) : loading ? "…" : "0";
  const vendorsCount = stats ? String(stats.vendors) : loading ? "…" : "0";
  const usersCount = stats ? String(stats.users) : loading ? "…" : "0";
  const publicProductsCount = stats
    ? String(stats.publicProducts)
    : loading
      ? "…"
      : "0";

  if (authLoading) {
    return (
      <div style={{ padding: 20, color: "var(--muted)" }}>Checking access…</div>
    );
  }

  if (!isAdmin) {
    return <div style={{ padding: 20, color: "crimson" }}>Not authorized.</div>;
  }
  return (
    <div className="grid" style={{ padding: 20 }}>
      <div
        className="row"
        style={{ alignItems: "center", justifyContent: "space-between" }}
      >
        <div>
          <div className="h1">Dashboard</div>
          <div className="sub">
            Welcome back. Here’s what’s happening today.
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <button className="btn btnPrimary" type="button">
            + New Order
          </button>

          <button
            className="btn"
            onClick={() => void handleRefresh()}
            title="Refresh stats"
            style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
            disabled={refreshing}
          >
            <RefreshCw size={14} />
            {refreshing ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </div>

      {/* Top stat row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 14,
          marginTop: 18,
        }}
      >
        {/* Card 1: Brands (used to show 'Total Revenue' previously) */}
        <StatCard title="Users" value={usersCount} icon={<Users size={16} />} />

        <StatCard
          title="Vendors"
          value={vendorsCount}
          icon={<ShoppingCart size={16} />}
        />

        <StatCard
          title="Vendor Products"
          value={vendorProductsFlatCount}
          icon={<Package size={16} />}
        />

        <StatCard
          title="Public Products"
          value={publicProductsCount}
          icon={<Package size={16} />}
        />

        <StatCard title="Brands" value={brandsCount} icon={<Eye size={16} />} />

        <StatCard
          title="Models"
          value={modelsCount}
          icon={<Tags size={16} />}
        />

        <StatCard
          title="Categories"
          value={categoriesCount}
          icon={<Tags size={16} />}
        />
        <StatCard
          title="Pending Products"
          value={String(pendingProducts.length)}
          icon={<AlertTriangle size={16} />} />
      </div>

      {/* Main content area */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: 14,
          marginTop: 18,
        }}
      >
        {/* Chart / big column */}
        <div>
          <div className="card">
            <div className="cardInner">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 12,
                }}
              >
                <div>
                  <div style={{ fontWeight: 900, fontSize: 18 }}>Overview</div>
                  <div style={{ color: "var(--muted)", fontSize: 13 }}>
                    Monthly performance
                  </div>
                </div>
                <div style={{ color: "var(--muted)", fontSize: 13 }}>
                  {loading
                    ? "Loading stats…"
                    : error
                      ? "Stats unavailable"
                      : `Brands: ${brandsCount} • Models: ${modelsCount}`}
                </div>
              </div>

              <OverviewChart />
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="grid">
          <div className="card">
            <div className="cardInner">
              <div style={{ fontWeight: 900 }}>Traffic Sources</div>
              <div
                style={{ color: "var(--muted)", fontSize: 12, marginTop: 4 }}
              >
                Where visitors come from
              </div>

              <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
                <div className="row">
                  <span>Direct</span>
                  <span className="badge">35%</span>
                </div>
                <div className="row">
                  <span>Organic</span>
                  <span className="badge">28%</span>
                </div>
                <div className="row">
                  <span>Referral</span>
                  <span className="badge">22%</span>
                </div>
                <div className="row">
                  <span>Social</span>
                  <span className="badge">15%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="cardInner">
              <div style={{ fontWeight: 900 }}>Monthly Goals</div>
              <div
                style={{ color: "var(--muted)", fontSize: 12, marginTop: 4 }}
              >
                Track progress toward targets
              </div>

              <div style={{ marginTop: 14, display: "grid", gap: 12 }}>
                <Goal
                  label="Brands (target 200)"
                  value={`${Math.round((Number(brandsCount || 0) / 200) * 100) || 0}%`}
                />
                <Goal
                  label="Models (target 2000)"
                  value={`${Math.round((Number(modelsCount || 0) / 2000) * 100) || 0}%`}
                />
                <Goal
                  label="Vendors (target 500)"
                  value={`${Math.round((Number(vendorsCount || 0) / 500) * 100) || 0}%`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div style={{ marginTop: 12, color: "crimson" }}>
          Error loading dashboard: {error}
        </div>
      )}
    </div>
  );
}

/** small Goal helper - unchanged logic but included here for completeness */
function Goal({ label, value }: { label: string; value: string }) {
  const pct = Math.max(
    0,
    Math.min(100, parseInt(value.replace("%", ""), 10) || 0),
  );
  return (
    <div>
      <div className="row" style={{ marginBottom: 6 }}>
        <div style={{ color: "var(--muted)" }}>{label}</div>
        <div className="badge">{value}</div>
      </div>
      <div
        style={{
          height: 10,
          borderRadius: 999,
          background: "rgba(255,255,255,0.08)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            background: "rgba(34,197,94,0.85)",
          }}
        />
      </div>
    </div>
  );
}
