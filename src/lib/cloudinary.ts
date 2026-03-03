type UploadResult = {
  secure_url: string;
  public_id: string;
};

function req(name: string): string {
  const v = import.meta.env[name] as string | undefined;
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

export async function uploadToCloudinary(opts: {
  file: File;
  preset: string;
  folder?: string;
  publicId?: string; // optional custom id (without extension)
}): Promise<UploadResult> {
  const cloudName = req("VITE_CLOUDINARY_CLOUD_NAME");
  const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

  const form = new FormData();
  form.append("file", opts.file);
  form.append("upload_preset", opts.preset);

  // ✅ creates folders in Media Library
  if (opts.folder) form.append("folder", opts.folder);

  // ✅ optional: fixed name inside the folder
  if (opts.publicId) form.append("public_id", opts.publicId);

  const res = await fetch(url, { method: "POST", body: form });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Cloudinary upload failed (${res.status}): ${text}`);
  }

  const data = (await res.json()) as Partial<UploadResult>;
  if (!data.secure_url || !data.public_id) {
    throw new Error("Cloudinary response missing secure_url/public_id");
  }

  return { secure_url: data.secure_url, public_id: data.public_id };
}