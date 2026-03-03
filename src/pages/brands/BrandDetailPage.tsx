import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { listModels } from "../../services/modelService";
import type { Model } from "../../types/model";

export function BrandDetailPage() {
  const { brandId } = useParams<{ brandId: string }>();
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
          <Link className="btn btnGhost" to="/">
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
