import { addDoc, collection, getDocs, orderBy, query, serverTimestamp } from "firebase/firestore";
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