import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listProducts } from "../../services/productService";
import type { ProductDoc } from "../../types/product";

type StatusFilter = "all" | "pending" | "approved" | "rejected";

function getEffectiveStatus(product: ProductDoc): "pending" | "approved" | "rejected" {
  const raw = (product.status ?? "").trim().toLowerCase();
  if (raw === "approved") return "approved";
  if (raw === "rejected") return "rejected";
  return "pending";
}

export function ProductListPage() {
  const [items, setItems] = useState<Array<{ id: string } & ProductDoc>>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFilter>("pending");

  useEffect(() => {
    void load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await listProducts({ take: 300 });
      setItems(res);
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    let result = items;

    if (status !== "all") {
      result = result.filter((p) => getEffectiveStatus(p) === status);
    }

    const s = q.trim().toLowerCase();
    if (!s) return result;

    return result.filter((p) => {
      const name = (p.productName ?? "").toLowerCase();
      const type = (p.productTypeLabel ?? "").toLowerCase();
      const cat = (p.productCategoryLabel ?? p.productCategory ?? "").toLowerCase();
      const owner = (p.ownerUid ?? "").toLowerCase();
      const currentStatus = getEffectiveStatus(p).toLowerCase();

      return (
        name.includes(s) ||
        type.includes(s) ||
        cat.includes(s) ||
        owner.includes(s) ||
        currentStatus.includes(s)
      );
    });
  }, [items, q, status]);

  return (
    <div style={{ padding: 20 }}>
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <div>
          <div className="h1">Products Moderation</div>
          <div className="sub">vendorProductsFlat → approve into publicProducts</div>
        </div>

        <div className="row" style={{ gap: 10 }}>
          <select
            className="input"
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
            style={{ width: 160 }}
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="all">All</option>
          </select>

          <input
            className="input"
            style={{ width: 360 }}
            placeholder="Search name / type / category / ownerUid / status..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="cardInner">
          {loading ? (
            <div style={{ color: "var(--muted)" }}>Loading…</div>
          ) : filtered.length === 0 ? (
            <div style={{ color: "var(--muted)" }}>No products found.</div>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {filtered.map((p) => {
                const productStatus = getEffectiveStatus(p);

                return (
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
                    <div className="row" style={{ justifyContent: "space-between", gap: 12 }}>
                      <div>
                        <div style={{ fontWeight: 900 }}>{p.productName || p.id}</div>

                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                          {p.productTypeLabel || "—"} • {p.productCategoryLabel || p.productCategory || "—"}
                        </div>

                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                          ownerUid: {p.ownerUid}
                        </div>

                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                          status: {productStatus}
                          {p.rejectReason ? ` • reason: ${p.rejectReason}` : ""}
                        </div>
                      </div>

                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                          ₹{p.pricing?.finalPrice ?? p.pricing?.sellingPrice ?? "—"}
                        </div>

                        <div
                          style={{
                            marginTop: 8,
                            display: "inline-block",
                            padding: "4px 8px",
                            borderRadius: 999,
                            fontSize: 12,
                            border: "1px solid rgba(255,255,255,0.12)",
                          }}
                        >
                          {productStatus}
                        </div>
                      </div>
                    </div>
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