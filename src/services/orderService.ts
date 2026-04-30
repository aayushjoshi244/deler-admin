import {
  collection,
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import type { OrderDoc } from "../types/order";

export async function listOrders(take = 200) {
  const q = query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(take));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as OrderDoc),
  }));
}

export async function getOrder(userId: string, orderId: string) {
  const snap = await getDoc(doc(db, "users", userId, "orders", orderId));

  if (!snap.exists()) return null;

  return {
    id: snap.id,
    ...(snap.data() as OrderDoc),
  };
}