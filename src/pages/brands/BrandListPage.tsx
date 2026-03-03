import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listBrands } from "../../services/brandService";
import type { Brand } from "../../types/brand";
import { useAuth } from "../../contexts/AuthContext";

export function BrandListPage() {
  const { logout } = useAuth();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function run() {
      setErr(null);
      setLoading(true);
      try {
        setBrands(await listBrands());
      } catch (e: unknown) {
        setErr(e instanceof Error ? e.message : "Failed to load brands");
      } finally {
        setLoading(false);
      }
    }
    void run();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter((b) => b.name.toLowerCase().includes(q));
  }, [brands, search]);

  return (
    <div className="grid">
      <div className="row" style={{ marginBottom: 16, justifyContent: "space-between" }}>
        <div>
          <div className="h1">Brands</div>
          <div className="sub">Manage brands and their models</div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <Link className="btn btnPrimary" to="/brands/new">
            + Add Brand
          </Link>
          <button className="btn" onClick={() => void logout()}>
            Logout
          </button>
        </div>
      </div>

      <div className="card">
        <div className="cardInner">
          <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
            <input
              className="input"
              placeholder="Search brands…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading && <div style={{ color: "var(--muted)" }}>Loading…</div>}
          {err && <div style={{ color: "crimson" }}>{err}</div>}

          {!loading && !err && (
            <div style={{ display: "grid", gap: 12 }}>
              {filtered.map((b) => (
                <Link
                  key={b.id}
                  to={`/brands/${b.id}`}
                  style={{
                    textDecoration: "none",
                    border: "1px solid rgba(255,255,255,0.10)",
                    background: "rgba(255,255,255,0.04)",
                    borderRadius: 16,
                    padding: 14,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 14,
                        border: "1px solid rgba(255,255,255,0.10)",
                        background: "rgba(0,0,0,0.18)",
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      <img
                        src={b.logoUrl}
                        alt={b.name}
                        style={{ width: 40, height: 40, objectFit: "contain" }}
                      />
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 900, color: "var(--text)" }}>{b.name}</div>
                      <div style={{ fontSize: 12, color: "rgba(255,255,255,0.65)" }}>{b.id}</div>
                    </div>

                    <div style={{ color: "rgba(255,255,255,0.6)" }}>›</div>
                  </div>
                </Link>
              ))}

              {filtered.length === 0 && (
                <div style={{ color: "var(--muted)" }}>No brands match your search.</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}