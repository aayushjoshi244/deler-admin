import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebase";
import type { Brand } from "../types/brand";

export async function listBrands(): Promise<Brand[]> {
  const q = query(collection(db, "brands"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data = d.data() as { name?: string; logoUrl?: string };
    return {
      id: d.id,
      name: data.name ?? "",
      logoUrl: data.logoUrl ?? "",
    };
  });
}

export async function addBrand(input: { name: string; logoUrl: string; logoPublicId?: string }): Promise<string> {
  const ref = await addDoc(collection(db, "brands"), {
    name: input.name,
    logoUrl: input.logoUrl,
    logoPublicId: input.logoPublicId ?? null,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function deleteBrand(brandId: string) {
  // delete models first
  const modelsSnap = await getDocs(collection(db, "brands", brandId, "models"));

  const deletes = modelsSnap.docs.map((d) =>
    deleteDoc(doc(db, "brands", brandId, "models", d.id))
  );

  await Promise.all(deletes);

  // delete brand
  await deleteDoc(doc(db, "brands", brandId));
}