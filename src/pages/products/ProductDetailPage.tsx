import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  approveProduct,
  deleteProduct,
  getProduct,
  rejectProduct,
  updateProduct,
} from "../../services/productService";
import type { ProductDoc } from "../../types/product";
import { getDoc, doc as firestoreDoc } from "firebase/firestore";
import { db } from "../../firebase/firebase";

export function ProductDetailPage() {
  const { productId } = useParams();
  const nav = useNavigate();

  const [vendor, setVendor] = useState<any>(null);

  const [doc, setDoc] = useState<({ id: string } & ProductDoc) | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [approving, setApproving] = useState(false);
  const [rejecting, setRejecting] = useState(false);

  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [catLabel, setCatLabel] = useState("");
  const [selling, setSelling] = useState("");
  const [finalPrice, setFinalPrice] = useState("");
  const [rejectReason, setRejectReason] = useState("");

  useEffect(() => {
    if (!productId) return;
    void load();
  }, [productId]);

  async function load() {
    if (!productId) return;

    setLoading(true);

    try {
      const p = await getProduct(productId);
      setDoc(p);
      setName(p?.productName ?? "");
      setType(p?.productTypeLabel ?? "");
      setCatLabel(p?.productCategoryLabel ?? "");
      setSelling(String(p?.pricing?.sellingPrice ?? ""));
      setFinalPrice(String(p?.pricing?.finalPrice ?? ""));
      setRejectReason(p?.rejectReason ?? "");
      if (p?.ownerUid) {
        const vendorSnap = await getDoc(
          firestoreDoc(db, "vendors", p.ownerUid),
        );
        if (vendorSnap.exists()) {
          setVendor(vendorSnap.data());
        }
      }
    } finally {
      setLoading(false);
    }
  }

  async function onSave() {
    if (!productId || !doc) return;

    setSaving(true);
    try {
      await updateProduct(productId, {
        productName: name.trim(),
        productTypeLabel: type.trim(),
        productCategoryLabel: catLabel.trim(),
        pricing: {
          ...(doc.pricing ?? {}),
          sellingPrice: Number(selling || 0),
          finalPrice: Number(finalPrice || 0),
        },
        updatedAt: Date.now(),
      });

      await load();
    } catch (e: any) {
      alert(e?.message ?? "Failed to save product.");
    } finally {
      setSaving(false);
    }
  }

  async function onApprove() {
    if (!productId) return;

    const ok = confirm(
      "Approve this product?\n\nThis will copy it to publicProducts and mark vendorProductsFlat as approved.",
    );
    if (!ok) return;

    setApproving(true);
    try {
      await approveProduct(productId);
      await load();
      alert("Product approved successfully.");
    } catch (e: any) {
      alert(e?.message ?? "Failed to approve product.");
    } finally {
      setApproving(false);
    }
  }

  async function onReject() {
    if (!productId) return;

    const trimmed = rejectReason.trim();
    if (!trimmed) {
      alert("Please enter a reject reason.");
      return;
    }

    setRejecting(true);
    try {
      await rejectProduct(productId, trimmed);
      await load();
      alert("Product rejected.");
    } catch (e: any) {
      alert(e?.message ?? "Failed to reject product.");
    } finally {
      setRejecting(false);
    }
  }

  async function onDelete() {
    if (!productId) return;

    const ok = confirm("Delete this product? This cannot be undone.");
    if (!ok) return;

    await deleteProduct(productId);
    nav("/products");
  }

  if (loading) {
    return <div style={{ padding: 20, color: "var(--muted)" }}>Loading…</div>;
  }

  if (!doc) {
    return (
      <div style={{ padding: 20, color: "crimson" }}>Product not found.</div>
    );
  }

  const currentStatus = doc.status ?? "pending";
  const isApproved = currentStatus === "approved";
  const isRejected = currentStatus === "rejected";
  const images = Array.isArray(doc.description?.images)
    ? doc.description!.images!
    : [];
  const brandIds = Array.isArray(doc.description?.brandIds)
    ? doc.description!.brandIds!
    : [];
  const modelIds = Array.isArray(doc.description?.modelIds)
    ? doc.description!.modelIds!
    : [];

  return (
    <div style={{ padding: 20 }}>
      <div
        className="row"
        style={{
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div>
          <div className="h1">{doc.productName || doc.id}</div>
          <div className="sub">Vendor UID: {doc.ownerUid}</div>

          {vendor && (
            <>
              <div className="sub">Name: {vendor.name || "—"}</div>
              <div className="sub">Phone: {vendor.phoneNumber || "—"}</div>
              <div className="sub">Email: {vendor.email || "—"}</div>
            </>
          )}
          <div style={{ marginTop: 6 }}>
            <span
              style={{
                padding: "4px 10px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 600,
                background:
                  currentStatus === "approved"
                    ? "rgba(34,197,94,0.15)"
                    : currentStatus === "rejected"
                      ? "rgba(239,68,68,0.15)"
                      : "rgba(245,158,11,0.15)",
                color:
                  currentStatus === "approved"
                    ? "#22c55e"
                    : currentStatus === "rejected"
                      ? "#ef4444"
                      : "#f59e0b",
              }}
            >
              {currentStatus.toUpperCase()}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            className="btn"
            onClick={() => void onSave()}
            disabled={saving || approving || rejecting}
          >
            {saving ? "Saving…" : "Save"}
          </button>

          {!isApproved && (
            <button
              className="btn"
              onClick={() => void onApprove()}
              disabled={approving || rejecting}
              style={{ borderColor: "rgba(34,197,94,0.45)" }}
            >
              {approving ? "Approving…" : "Approve"}
            </button>
          )}

          {!isRejected && (
            <button
              className="btn"
              onClick={() => void onReject()}
              disabled={approving || rejecting}
              style={{ borderColor: "rgba(245,158,11,0.45)" }}
            >
              {rejecting ? "Rejecting…" : "Reject"}
            </button>
          )}

          <button
            className="btn"
            style={{ borderColor: "rgba(239,68,68,0.5)" }}
            onClick={() => void onDelete()}
            disabled={approving || rejecting}
          >
            Delete
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="cardInner" style={{ display: "grid", gap: 10 }}>
          <label style={{ fontSize: 12, color: "var(--muted)" }}>
            Product name
          </label>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label style={{ fontSize: 12, color: "var(--muted)" }}>Type</label>
          <input
            className="input"
            value={type}
            onChange={(e) => setType(e.target.value)}
          />

          <label style={{ fontSize: 12, color: "var(--muted)" }}>
            Category label
          </label>
          <input
            className="input"
            value={catLabel}
            onChange={(e) => setCatLabel(e.target.value)}
          />

          <label style={{ fontSize: 12, color: "var(--muted)" }}>
            Selling price
          </label>
          <input
            className="input"
            value={selling}
            onChange={(e) => setSelling(e.target.value)}
          />

          <label style={{ fontSize: 12, color: "var(--muted)" }}>
            Final price
          </label>
          <input
            className="input"
            value={finalPrice}
            onChange={(e) => setFinalPrice(e.target.value)}
          />

          <label style={{ fontSize: 12, color: "var(--muted)" }}>
            Reject reason
          </label>
          <textarea
            className="input"
            rows={4}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Enter reject reason for vendor..."
          />
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="cardInner" style={{ display: "grid", gap: 10 }}>
          <div style={{ fontWeight: 800 }}>Product Images</div>

          {images.length === 0 ? (
            <div style={{ fontSize: 13, color: "var(--muted)" }}>
              No images found.
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
                gap: 12,
              }}
            >
              {images.map((url, index) => (
                <div
                  key={`${url}-${index}`}
                  style={{
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 14,
                    overflow: "hidden",
                    background: "rgba(255,255,255,0.02)",
                  }}
                >
                  <img
                    src={url}
                    alt={`Product ${index + 1}`}
                    style={{
                      width: "100%",
                      height: 180,
                      objectFit: "cover",
                      display: "block",
                      background: "#111",
                    }}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                  <div style={{ padding: 8 }}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        fontSize: 12,
                        color: "var(--muted)",
                        wordBreak: "break-all",
                        textDecoration: "none",
                      }}
                    >
                      Open image
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="cardInner" style={{ display: "grid", gap: 10 }}>
          <div style={{ fontWeight: 800 }}>Moderation Info</div>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            approvedAt:{" "}
            {doc.approvedAt ? new Date(doc.approvedAt).toLocaleString() : "—"}
          </div>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            vendorPhoneId: {doc.vendorPhoneId || "—"}
          </div>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            productCategory: {doc.productCategory || "—"}
          </div>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            brandIds: {brandIds.join(", ") || "—"}
          </div>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            modelIds: {modelIds.join(", ") || "—"}
          </div>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            images: {images.length}
          </div>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            minOrderQty: {doc.description?.minOrderQty ?? "—"}
          </div>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            manufacturer: {doc.description?.manufacturer || "—"}
          </div>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            countryOfOrigin: {doc.description?.countryOfOrigin || "—"}
          </div>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            approvedBy: {doc.approvedBy || "—"}
          </div>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            rejectReason: {doc.rejectReason || "—"}
          </div>
        </div>
      </div>
    </div>
  );
}
