import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listVendors } from "../../services/vendorService";
import type { VendorDoc } from "../../types/vendor";

export function VendorListPage() {
  const [items, setItems] = useState<Array<{ id: string } & VendorDoc>>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await listVendors({ take: 300 });
        setItems(res);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter((v) => {
      const name = (v.name ?? "").toLowerCase();
      const phone = (v.phoneId ?? v.vendor_phone ?? v.phone ?? "").toLowerCase();
      const email = (v.email ?? v.profile?.email ?? "").toLowerCase();
      const store = (v.store?.storeName ?? "").toLowerCase();
      return name.includes(s) || phone.includes(s) || email.includes(s) || store.includes(s);
    });
  }, [items, q]);

  return (
    <div style={{ padding: 20 }}>
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div className="h1">Vendors</div>
          <div className="sub">All vendors in Firestore</div>
        </div>

        <input
          className="input"
          style={{ width: 320 }}
          placeholder="Search name / phone / email / store..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="cardInner">
          {loading ? (
            <div style={{ color: "var(--muted)" }}>Loading…</div>
          ) : filtered.length === 0 ? (
            <div style={{ color: "var(--muted)" }}>No vendors found.</div>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {filtered.map((v) => (
                <Link
                  key={v.id}
                  to={`/vendors/${v.id}`}
                  className="row"
                  style={{
                    textDecoration: "none",
                    padding: 12,
                    borderRadius: 14,
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "rgba(255,255,255,0.90)",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "grid", gap: 2 }}>
                    <div style={{ fontWeight: 900 }}>
                      {v.store?.storeName || v.name || v.id}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>
                      {v.phoneId || v.vendor_phone || v.phone || "—"} • {v.profile?.email || v.email || "—"}
                    </div>
                  </div>

                  <div style={{ fontSize: 12, color: "var(--muted)" }}>
                    {v.store?.category || "—"}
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