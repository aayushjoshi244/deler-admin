import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { listModels, deleteModel } from "../../services/modelService";
import { deleteBrand } from "../../services/brandService";
import type { Model } from "../../types/model";

export function BrandDetailPage() {
  const { brandId } = useParams<{ brandId: string }>();
  const navigate = useNavigate();
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    async function run() {
      if (!brandId) return;
      setErr(null);
      setLoading(true);
      try {
        setModels(await listModels(brandId));
      } catch (e: unknown) {
        setErr(e instanceof Error ? e.message : "Failed to load models");
      } finally {
        setLoading(false);
      }
    }
    void run();
  }, [brandId]);

  async function handleDeleteModel(modelId: string) {
    if (!brandId) return;

    const ok = confirm("Delete this model?");
    if (!ok) return;

    await deleteModel(brandId, modelId);

    setModels((prev) => prev.filter((m) => m.id !== modelId));
  }

  async function handleDeleteBrand() {
    if (!brandId) return;

    const ok = confirm(
      "Delete this brand and ALL its models? This cannot be undone.",
    );

    if (!ok) return;

    await deleteBrand(brandId);

    navigate("/brands");
  }

  if (!brandId) return <div style={{ padding: 16 }}>Missing brandId</div>;

  return (
    <div>
      <div className="row" style={{ marginBottom: 16 }}>
        <div>
          <div className="h1">Brand</div>
          <div className="sub">{brandId}</div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <Link className="btn btnPrimary" to={`/brands/${brandId}/models/new`}>
            + Add Model
          </Link>

          <button
            className="btn"
            style={{ borderColor: "#ef4444", color: "#ef4444" }}
            onClick={() => void handleDeleteBrand()}
          >
            Delete Brand
          </button>

          <Link className="btn btnGhost" to="/brands">
            Back
          </Link>
        </div>
      </div>

      {loading && (
        <div className="card">
          <div className="cardInner">Loading…</div>
        </div>
      )}
      {err && (
        <div className="card">
          <div className="cardInner" style={{ color: "#ef4444" }}>
            {err}
          </div>
        </div>
      )}

      {!loading && !err && (
        <div className="card">
          <div className="cardInner">
            <div
              style={{
                marginBottom: 12,
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <div className="badge">{models.length} models</div>
            </div>

            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: 90 }}>Image</th>
                  <th>Name</th>
                  <th style={{ width: 260 }}>Model ID</th>
                  <th style={{ width: 120 }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {models.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <img
                        src={m.imageUrl}
                        alt={m.name}
                        style={{
                          width: 54,
                          height: 54,
                          borderRadius: 12,
                          objectFit: "cover",
                          border: "1px solid var(--border)",
                          background: "#fff",
                        }}
                      />
                    </td>

                    <td style={{ fontWeight: 800 }}>{m.name}</td>

                    <td style={{ color: "var(--muted)", fontSize: 12 }}>
                      {m.id}
                    </td>
                    <td>
                      <button
                        className="btn btnGhost"
                        style={{ borderColor: "#ef4444", color: "#ef4444" }}
                        onClick={() => void handleDeleteModel(m.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                  
                ))}

                {models.length === 0 && (
                  <tr>
                    <td colSpan={3} style={{ color: "var(--muted)" }}>
                      No models yet. Click “Add Model”.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
