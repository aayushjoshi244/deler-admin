import { useEffect, useState } from "react";
import { listVendors, setVendorActive, setVendorApproval, type Vendor } from "../../services/vendorService";

export function VendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [filter, setFilter] = useState<"all" | "pending">("pending");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setVendors(await listVendors(filter));
    setLoading(false);
  }

  useEffect(() => { void load(); }, [filter]);

  return (
    <div className="grid">
      <div className="row">
        <div>
          <div className="h1">Vendors</div>
          <div className="sub">Approve and manage vendor accounts</div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className={"btn " + (filter === "pending" ? "btnPrimary" : "")} onClick={() => setFilter("pending")}>
            Pending
          </button>
          <button className={"btn " + (filter === "all" ? "btnPrimary" : "")} onClick={() => setFilter("all")}>
            All
          </button>
        </div>
      </div>

      <div className="card">
        <div className="cardInner">
          {loading ? (
            <div style={{ color: "var(--muted)" }}>Loading…</div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Approved</th>
                  <th>Active</th>
                  <th style={{ width: 260 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vendors.map((v) => (
                  <tr key={v.id}>
                    <td style={{ fontWeight: 900 }}>{v.name ?? "-"}</td>
                    <td style={{ color: "var(--muted)" }}>{v.phone ?? "-"}</td>
                    <td>{String(v.approved ?? false)}</td>
                    <td>{String(v.active ?? false)}</td>
                    <td>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          className="btn btnPrimary"
                          onClick={async () => { await setVendorApproval(v.id, true); await load(); }}
                        >
                          Approve
                        </button>
                        <button
                          className="btn"
                          onClick={async () => { await setVendorActive(v.id, false); await load(); }}
                        >
                          Disable
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {vendors.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ color: "var(--muted)" }}>No vendors found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}