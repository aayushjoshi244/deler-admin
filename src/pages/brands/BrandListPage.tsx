import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listBrands } from "../../services/brandService";
import type { Brand } from "../../types/brand";
import { useAuth } from "../../contexts/AuthContext";

export function BrandListPage() {
  const { logout } = useAuth();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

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

  return (
    <div style={{ padding: 16 }}>
      <div className="row" style={{ marginBottom: 16 }}>
        <div>
          <div className="h1">Brands</div>
          <div className="sub">Manage brands and their models</div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <Link className="btn btnPrimary" to="/brands/new">
            + Add Brand
          </Link>
        </div>
      </div>

      <div className="card">
        <div className="cardInner">
          <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
            <input className="input" placeholder="Search brands…" />
          </div>

          <div style={{ display: "grid", gap: 12 }}>
            {brands.map((b) => (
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
                    <div style={{ fontWeight: 900 }}>{b.name}</div>
                    <div
                      style={{ fontSize: 12, color: "rgba(255,255,255,0.65)" }}
                    >
                      {b.id}
                    </div>
                  </div>

                  <div style={{ color: "rgba(255,255,255,0.6)" }}>›</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {loading && <div style={{ paddingTop: 12 }}>Loading…</div>}
      {err && <div style={{ paddingTop: 12, color: "crimson" }}>{err}</div>}

      <div style={{ display: "grid", gap: 12, paddingTop: 12, maxWidth: 720 }}>
        {brands.map((b) => (
          <Link
            key={b.id}
            to={`/brands/${b.id}`}
            style={{
              border: "1px solid #eee",
              borderRadius: 14,
              padding: 14,
              textDecoration: "none",
              background: "white",
              boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
            }}
          >
            <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 12,
                  border: "1px solid #eee",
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
                <div style={{ fontWeight: 800, fontSize: 16, color: "#111" }}>
                  {b.name}
                </div>
                <div style={{ fontSize: 12, opacity: 0.7 }}>{b.id}</div>
              </div>

              <div style={{ opacity: 0.6 }}>›</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
