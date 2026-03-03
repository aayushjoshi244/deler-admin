import { collection, getDocs, orderBy, query, updateDoc, doc, where } from "firebase/firestore";
import { db } from "../firebase/firebase";

export type Vendor = {
  id: string;
  name?: string;
  phone?: string;
  phoneId?: string;
  approved?: boolean;
  active?: boolean;
  createdAt?: unknown;
};

export async function listVendors(filter?: "pending" | "all"): Promise<Vendor[]> {
  const base = collection(db, "vendors");
  const q =
    filter === "pending"
      ? query(base, where("approved", "==", false), orderBy("createdAt", "desc"))
      : query(base, orderBy("createdAt", "desc"));

  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
}

export async function setVendorApproval(uid: string, approved: boolean) {
  await updateDoc(doc(db, "vendors", uid), { approved });
}

export async function setVendorActive(uid: string, active: boolean) {
  await updateDoc(doc(db, "vendors", uid), { active });
}