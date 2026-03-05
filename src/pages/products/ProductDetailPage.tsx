import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { deleteProduct, getProduct, updateProduct } from "../../services/productService";
import type { ProductDoc } from "../../types/product";

export function ProductDetailPage() {
  const { productId } = useParams();
  const nav = useNavigate();

  const [doc, setDoc] = useState<({ id: string } & ProductDoc) | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [catLabel, setCatLabel] = useState("");
  const [selling, setSelling] = useState("");
  const [finalPrice, setFinalPrice] = useState("");

  useEffect(() => {
    if (!productId) return;

    (async () => {
      setLoading(true);
      try {
        const p = await getProduct(productId);
        setDoc(p);
        setName(p?.productName ?? "");
        setType(p?.productTypeLabel ?? "");
        setCatLabel(p?.productCategoryLabel ?? "");
        setSelling(String(p?.pricing?.sellingPrice ?? ""));
        setFinalPrice(String(p?.pricing?.finalPrice ?? ""));
      } finally {
        setLoading(false);
      }
    })();
  }, [productId]);

  async function onSave() {
    if (!productId) return;
    setSaving(true);
    try {
      await updateProduct(productId, {
        productName: name,
        productTypeLabel: type,
        productCategoryLabel: catLabel,
        pricing: {
          ...(doc?.pricing ?? {}),
          sellingPrice: Number(selling || 0),
          finalPrice: Number(finalPrice || 0),
        },
        updatedAt: Date.now(),
      });
      const p = await getProduct(productId);
      setDoc(p);
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!productId) return;
    const ok = confirm("Delete this product? This cannot be undone.");
    if (!ok) return;
    await deleteProduct(productId);
    nav("/products");
  }

  if (loading) return <div style={{ padding: 20, color: "var(--muted)" }}>Loading…</div>;
  if (!doc) return <div style={{ padding: 20, color: "crimson" }}>Product not found.</div>;

  return (
    <div style={{ padding: 20 }}>
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div className="h1">{doc.productName || doc.id}</div>
          <div className="sub">ownerUid: {doc.ownerUid}</div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn" onClick={() => void onSave()} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
          <button className="btn" style={{ borderColor: "rgba(239,68,68,0.5)" }} onClick={() => void onDelete()}>
            Delete
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="cardInner" style={{ display: "grid", gap: 10 }}>
          <label style={{ fontSize: 12, color: "var(--muted)" }}>Product name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />

          <label style={{ fontSize: 12, color: "var(--muted)" }}>Type</label>
          <input className="input" value={type} onChange={(e) => setType(e.target.value)} />

          <label style={{ fontSize: 12, color: "var(--muted)" }}>Category label</label>
          <input className="input" value={catLabel} onChange={(e) => setCatLabel(e.target.value)} />

          <label style={{ fontSize: 12, color: "var(--muted)" }}>Selling price</label>
          <input className="input" value={selling} onChange={(e) => setSelling(e.target.value)} />

          <label style={{ fontSize: 12, color: "var(--muted)" }}>Final price</label>
          <input className="input" value={finalPrice} onChange={(e) => setFinalPrice(e.target.value)} />
        </div>
      </div>
    </div>
  );
}