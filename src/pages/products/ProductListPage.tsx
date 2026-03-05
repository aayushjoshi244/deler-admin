import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listProducts } from "../../services/productService";
import type { ProductDoc } from "../../types/product";

export function ProductListPage() {
  const [items, setItems] = useState<Array<{ id: string } & ProductDoc>>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await listProducts({ take: 300 });
        setItems(res);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter((p) => {
      const name = (p.productName ?? "").toLowerCase();
      const type = (p.productTypeLabel ?? "").toLowerCase();
      const cat = (p.productCategoryLabel ?? p.productCategory ?? "").toLowerCase();
      const owner = (p.ownerUid ?? "").toLowerCase();
      return name.includes(s) || type.includes(s) || cat.includes(s) || owner.includes(s);
    });
  }, [items, q]);

  return (
    <div style={{ padding: 20 }}>
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div className="h1">Products</div>
          <div className="sub">All products (vendorProductsFlat)</div>
        </div>

        <input
          className="input"
          style={{ width: 360 }}
          placeholder="Search name / type / category / ownerUid..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="cardInner">
          {loading ? (
            <div style={{ color: "var(--muted)" }}>Loading…</div>
          ) : filtered.length === 0 ? (
            <div style={{ color: "var(--muted)" }}>No products found.</div>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {filtered.map((p) => (
                <Link
                  key={p.id}
                  to={`/products/${p.id}`}
                  style={{
                    textDecoration: "none",
                    color: "rgba(255,255,255,0.9)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 14,
                    padding: 12,
                  }}
                >
                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontWeight: 900 }}>{p.productName || p.id}</div>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>
                        {p.productTypeLabel || "—"} • {p.productCategoryLabel || p.productCategory || "—"}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>
                        ownerUid: {p.ownerUid}
                      </div>
                    </div>

                    <div style={{ textAlign: "right", fontSize: 12, color: "var(--muted)" }}>
                      ₹{p.pricing?.finalPrice ?? p.pricing?.sellingPrice ?? "—"}
                    </div>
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