import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import type { ProductDoc } from "../types/product";

export async function listProducts(opts?: {
  take?: number;
  ownerUid?: string;
}) {
  const base = collection(db, "vendorProductsFlat");

  const q = opts?.ownerUid
    ? query(base, where("ownerUid", "==", opts.ownerUid), orderBy("createdAt", "desc"), limit(opts.take ?? 200))
    : query(base, orderBy("createdAt", "desc"), limit(opts?.take ?? 200));

  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as ProductDoc) }));
}

export async function getProduct(productId: string) {
  const ref = doc(db, "vendorProductsFlat", productId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as ProductDoc) };
}

export async function updateProduct(productId: string, patch: Partial<ProductDoc>) {
  await updateDoc(doc(db, "vendorProductsFlat", productId), patch as any);
}

export async function deleteProduct(productId: string) {
  await deleteDoc(doc(db, "vendorProductsFlat", productId));
}