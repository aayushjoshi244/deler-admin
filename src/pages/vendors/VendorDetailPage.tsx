import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  deleteVendor,
  getVendor,
  updateVendor,
} from "../../services/vendorService";
import { listProducts } from "../../services/productService";
import type { VendorDoc } from "../../types/vendor";
import type { ProductDoc } from "../../types/product";

export function VendorDetailPage() {
  const { vendorUid } = useParams();
  const nav = useNavigate();

  const [vendor, setVendor] = useState<({ id: string } & VendorDoc) | null>(
    null,
  );
  const [products, setProducts] = useState<Array<{ id: string } & ProductDoc>>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageError, setImageError] = useState(false);

  // editable fields (simple)
  const [storeName, setStoreName] = useState("");
  const [storeCategory, setStoreCategory] = useState("");
  const [address, setAddress] = useState("");

  useEffect(() => {
    if (!vendorUid) return;

    (async () => {
      setLoading(true);
      try {
        const v = await getVendor(vendorUid);
        setVendor(v);
        setStoreName(v?.store?.storeName ?? "");
        setStoreCategory(v?.store?.category ?? "");
        setAddress(v?.store?.address ?? v?.profile?.address ?? "");
        setImageError(false);

        const ps = await listProducts({ ownerUid: vendorUid, take: 300 });
        setProducts(ps);
      } finally {
        setLoading(false);
      }
    })();
  }, [vendorUid]);

  async function onSave() {
    if (!vendorUid) return;
    setSaving(true);
    try {
      await updateVendor(vendorUid, {
        store: {
          ...(vendor?.store ?? {}),
          storeName,
          category: storeCategory,
          address,
        },
      });
      const v = await getVendor(vendorUid);
      setVendor(v);
      setImageError(false);
    } finally {
      setSaving(false);
    }
  }

  async function onDeleteVendor() {
    if (!vendorUid) return;
    const ok = confirm("Delete this vendor document? This cannot be undone.");
    if (!ok) return;
    await deleteVendor(vendorUid);
    nav("/vendors");
  }

  if (loading)
    return <div style={{ padding: 20, color: "var(--muted)" }}>Loading…</div>;
  if (!vendor)
    return (
      <div style={{ padding: 20, color: "crimson" }}>Vendor not found.</div>
    );

  const phone = vendor.phoneId || vendor.vendor_phone || vendor.phone || "—";
  const email = vendor.profile?.email || vendor.email || "—";
  const profileImageUrl = vendor.profile?.profileImageUrl?.trim() || "";

  const avatarSource =
    vendor.store?.storeName ||
    vendor.name ||
    vendor.profile?.email ||
    vendor.id ||
    "V";

  const avatarText =
    avatarSource
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "V";

  return (
    <div style={{ padding: 20 }}>
      <div
        className="row"
        style={{
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div className="row" style={{ alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 84,
              height: 84,
              minWidth: 84,
              borderRadius: "50%",
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.06)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 900,
              fontSize: 24,
              color: "rgba(255,255,255,0.9)",
            }}
          >
            {profileImageUrl && !imageError ? (
              <img
                src={profileImageUrl}
                alt={vendor.store?.storeName || vendor.name || "Vendor profile"}
                onError={() => setImageError(true)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            ) : (
              <span>{avatarText}</span>
            )}
          </div>

          <div>
            <div className="h1">
              {vendor.store?.storeName || vendor.name || vendor.id}
            </div>
            <div className="sub">
              {phone} • {email}
            </div>

            {profileImageUrl ? (
              <div
                style={{ marginTop: 6, fontSize: 12, color: "var(--muted)" }}
              >
                Profile photo {imageError ? "unavailable" : "loaded"}
              </div>
            ) : (
              <div
                style={{ marginTop: 6, fontSize: 12, color: "var(--muted)" }}
              >
                No profile photo uploaded
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            className="btn"
            onClick={() => void onSave()}
            disabled={saving}
          >
            {saving ? "Saving…" : "Save"}
          </button>
          <button
            className="btn"
            style={{ borderColor: "rgba(239,68,68,0.5)" }}
            onClick={() => void onDeleteVendor()}
          >
            Delete Vendor Doc
          </button>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 14,
          marginTop: 14,
        }}
      >
        <div className="card">
          <div className="cardInner" style={{ display: "grid", gap: 10 }}>
            <div style={{ fontWeight: 900 }}>Store</div>

            <label style={{ fontSize: 12, color: "var(--muted)" }}>
              Store name
            </label>
            <input
              className="input"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
            />

            <label style={{ fontSize: 12, color: "var(--muted)" }}>
              Category
            </label>
            <input
              className="input"
              value={storeCategory}
              onChange={(e) => setStoreCategory(e.target.value)}
            />

            <label style={{ fontSize: 12, color: "var(--muted)" }}>
              Address
            </label>
            <input
              className="input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
        </div>

        <div className="card">
          <div className="cardInner" style={{ display: "grid", gap: 10 }}>
            <div style={{ fontWeight: 900 }}>GST + Bank</div>

            <div style={{ fontSize: 13, color: "var(--muted)" }}>
              GSTIN: <b>{vendor.gst?.gstin || "—"}</b>
            </div>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>
              Legal name: <b>{vendor.gst?.legalName || "—"}</b>
            </div>

            <div style={{ height: 10 }} />

            <div style={{ fontSize: 13, color: "var(--muted)" }}>
              Bank: <b>{vendor.bank?.bankName || "—"}</b>
            </div>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>
              Holder: <b>{vendor.bank?.holder || "—"}</b>
            </div>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>
              IFSC: <b>{vendor.bank?.ifsc || "—"}</b>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="cardInner">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div style={{ fontWeight: 900 }}>Products by this vendor</div>
            <div className="badge">{products.length}</div>
          </div>

          {products.length === 0 ? (
            <div style={{ marginTop: 12, color: "var(--muted)" }}>
              No products.
            </div>
          ) : (
            <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
              {products.map((p) => (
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
                  <div style={{ fontWeight: 900 }}>{p.productName || p.id}</div>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>
                    {p.productTypeLabel || "—"} •{" "}
                    {p.productCategoryLabel || p.productCategory || "—"}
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
