import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteCategory, listCategories } from "../../services/categoryService";

export function CategoryListPage() {
  const [items, setItems] = useState<Array<{ id: string; label: string }>>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await listCategories();
      setItems(res);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function onDelete(id: string) {
    const ok = confirm("Delete this category?");
    if (!ok) return;
    await deleteCategory(id);
    await load();
  }

  return (
    <div style={{ padding: 20 }}>
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div className="h1">Categories</div>
          <div className="sub">Manage categories (admin)</div>
        </div>

        <Link className="btn btnPrimary" to="/categories/new">
          + Add Category
        </Link>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="cardInner">
          {loading ? (
            <div style={{ color: "var(--muted)" }}>Loading…</div>
          ) : items.length === 0 ? (
            <div style={{ color: "var(--muted)" }}>No categories.</div>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {items.map((c) => (
                <div
                  key={c.id}
                  className="row"
                  style={{
                    padding: 12,
                    borderRadius: 14,
                    border: "1px solid rgba(255,255,255,0.08)",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ fontWeight: 900 }}>{c.label}</div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <Link className="btn" to={`/categories/${c.id}/edit`}>Edit</Link>
                    <button className="btn" onClick={() => void onDelete(c.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}