import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { uploadToCloudinary } from "../../lib/cloudinary";
import { addBrand } from "../../services/brandService";

export function AddBrandPage() {
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const preset = import.meta.env.VITE_CLOUDINARY_BRAND_PRESET as string;

  return (
    <div style={{ padding: 16, maxWidth: 520 }}>
      <h2>Add Brand</h2>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setErr(null);

          const trimmed = name.trim();
          if (!trimmed) return setErr("Brand name is required");
          if (!file) return setErr("Brand logo is required");

          setBusy(true);
          try {
            const slug = trimmed.toLowerCase().replace(/\s+/g, "_");

            const up = await uploadToCloudinary({
              file,
              preset,
              folder: `deler/brands/${slug}`,
              publicId: `logo_${slug}`,
            });
            const brandId = await addBrand({
              name: trimmed,
              logoUrl: up.secure_url,
            });
            nav(`/brands/${brandId}`, { replace: true });
          } catch (e: unknown) {
            setErr(e instanceof Error ? e.message : "Failed to add brand");
          } finally {
            setBusy(false);
          }
        }}
      >
        <div style={{ marginBottom: 10 }}>
          <label>Brand name</label>
          <input
            style={{ width: "100%", padding: 8 }}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div style={{ marginBottom: 10 }}>
          <label>Logo</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </div>

        {err && <div style={{ color: "crimson", marginBottom: 10 }}>{err}</div>}

        <button disabled={busy} type="submit">
          {busy ? "Saving…" : "Create Brand"}
        </button>
      </form>
    </div>
  );
}
