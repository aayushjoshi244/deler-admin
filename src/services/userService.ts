import {
  collection,
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import type { UserDoc } from "../types/user";
import type { OrderDoc } from "../types/order";

export async function listUsers(take = 100) {
  const q = query(collection(db, "users"), orderBy("createdAt", "desc"), limit(take));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as UserDoc),
  }));
}

export async function getUser(userId: string) {
  const snap = await getDoc(doc(db, "users", userId));
  if (!snap.exists()) return null;
  return {
    id: snap.id,
    ...(snap.data() as UserDoc),
  };
}

// Add this to userService.ts
export async function listOrdersForUserFromSubcollection(userId: string, take = 100) {
  const ordersRef = collection(db, "users", userId, "orders");
  const q = query(ordersRef, orderBy("createdAt", "desc"), limit(take));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as OrderDoc),
  }));
}