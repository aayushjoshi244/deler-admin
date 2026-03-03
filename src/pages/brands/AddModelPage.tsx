import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { uploadToCloudinary } from "../../lib/cloudinary";
import { upsertModel } from "../../services/modelService";

function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s_-]/g, "")
    .replace(/\s+/g, "_");
}

export function AddModelPage() {
  const { brandId } = useParams<{ brandId: string }>();
  const nav = useNavigate();

  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const preset = import.meta.env.VITE_CLOUDINARY_MODEL_PRESET as string;

  if (!brandId) return <div style={{ padding: 16 }}>Missing brandId</div>;

  return (
    <div style={{ padding: 16, maxWidth: 520 }}>
      <h2>Add Model</h2>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setErr(null);

          const trimmed = name.trim();
          if (!trimmed) return setErr("Model name is required");
          if (!file) return setErr("Model image is required");

          const modelId = toSlug(trimmed);

          setBusy(true);
          try {
            const up = await uploadToCloudinary({
              file,
              preset,
              folder: `deler/brands/${brandId}/models/${modelId}`,
              publicId: `image_${modelId}`,
            });

            await upsertModel({
              brandId,
              modelId,
              name: trimmed,
              imageUrl: up.secure_url,
              imagePublicId: up.public_id,
              priority: 100,
              active: true,
            });

            nav(`/brands/${brandId}`, { replace: true });
          } catch (e: unknown) {
            setErr(e instanceof Error ? e.message : "Failed to add model");
          } finally {
            setBusy(false);
          }
        }}
      >
        <div style={{ marginBottom: 10 }}>
          <label>Model name</label>
          <input
            style={{ width: "100%", padding: 8 }}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div style={{ marginBottom: 10 }}>
          <label>Image</label>
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </div>

        {err && <div style={{ color: "crimson", marginBottom: 10 }}>{err}</div>}

        <button disabled={busy} type="submit">
          {busy ? "Saving…" : "Create Model"}
        </button>
      </form>
    </div>
  );
}