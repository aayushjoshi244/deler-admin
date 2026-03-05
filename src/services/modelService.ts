import { collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import type { Model } from "../types/model";

export async function listModels(brandId: string): Promise<Model[]> {
  const q = query(collection(db, "brands", brandId, "models"), orderBy("priority", "asc"));
  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data = d.data() as {
      name?: string;
      imageUrl?: string;
      imagePublicId?: string | null;
      active?: boolean;
      priority?: number;
    };

    return {
      id: d.id,
      name: data.name ?? "",
      imageUrl: data.imageUrl ?? "",
      imagePublicId: data.imagePublicId ?? null,
      active: data.active ?? true,
      priority: data.priority ?? 100,
    };
  });
}

export async function upsertModel(input: {
  brandId: string;
  modelId: string;
  name: string;
  imageUrl: string;
  imagePublicId: string;
  priority?: number;
  active?: boolean;
}): Promise<void> {
  const ref = doc(db, "brands", input.brandId, "models", input.modelId);

  await setDoc(
    ref,
    {
      name: input.name,
      imageUrl: input.imageUrl,
      imagePublicId: input.imagePublicId,
      priority: input.priority ?? 100,
      active: input.active ?? true,
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function deleteModel(brandId: string, modelId: string) {
  await deleteDoc(doc(db, "brands", brandId, "models", modelId));
}