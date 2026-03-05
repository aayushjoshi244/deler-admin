import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createCategory } from "../../services/categoryService";

export function AddCategoryPage() {
  const nav = useNavigate();
  const [id, setId] = useState("");
  const [label, setLabel] = useState("");

  async function onSave() {
    const cid = id.trim();
    const lbl = label.trim();
    if (!cid || !lbl) return alert("Enter id + label");
    await createCategory({ id: cid, label: lbl, active: true });
    nav("/categories");
  }

  return (
    <div style={{ padding: 20 }}>
      <div className="h1">Add Category</div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="cardInner" style={{ display: "grid", gap: 10 }}>
          <label style={{ fontSize: 12, color: "var(--muted)" }}>Category ID (no spaces)</label>
          <input className="input" value={id} onChange={(e) => setId(e.target.value)} placeholder="e.g. BATTERY" />

          <label style={{ fontSize: 12, color: "var(--muted)" }}>Label</label>
          <input className="input" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Battery" />

          <button className="btn btnPrimary" onClick={() => void onSave()}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}