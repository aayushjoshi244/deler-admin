import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getCategory, updateCategory } from "../../services/categoryService";

export function EditCategoryPage() {
  const { categoryId } = useParams();
  const nav = useNavigate();
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (!categoryId) return;
    (async () => {
      const c = await getCategory(categoryId);
      if (!c) return;
      setLabel(c.label ?? "");
    })();
  }, [categoryId]);

  async function onSave() {
    if (!categoryId) return;
    await updateCategory(categoryId, { label: label.trim() });
    nav("/categories");
  }

  return (
    <div style={{ padding: 20 }}>
      <div className="h1">Edit Category</div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="cardInner" style={{ display: "grid", gap: 10 }}>
          <label style={{ fontSize: 12, color: "var(--muted)" }}>Label</label>
          <input className="input" value={label} onChange={(e) => setLabel(e.target.value)} />

          <button className="btn btnPrimary" onClick={() => void onSave()}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}