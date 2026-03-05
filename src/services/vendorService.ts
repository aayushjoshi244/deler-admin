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
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import type { VendorDoc } from "../types/vendor";

export async function listVendors(opts?: { take?: number }) {
  const q = query(collection(db, "vendors"), orderBy("updatedAt", "desc"), limit(opts?.take ?? 200));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as VendorDoc) }));
}

export async function getVendor(vendorUid: string) {
  const ref = doc(db, "vendors", vendorUid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as VendorDoc) };
}

export async function updateVendor(vendorUid: string, patch: Partial<VendorDoc>) {
  await updateDoc(doc(db, "vendors", vendorUid), patch as any);
}

export async function deleteVendor(vendorUid: string) {
  await deleteDoc(doc(db, "vendors", vendorUid));
}