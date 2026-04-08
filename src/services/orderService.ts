import {
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import type { OrderDoc } from "../types/order";

export async function listOrders(take = 200) {
  const q = query(collectionGroup(db, "orders"), limit(take));

  const snap = await getDocs(q);

  const orders = snap.docs.map((d) => {
    const path = d.ref.path; // users/{uid}/orders/{orderId}
    const parts = path.split("/");
    const userId = parts.length >= 2 ? parts[1] : "";

    return {
      id: d.id,
      path,
      userId,
      ...(d.data() as OrderDoc),
    };
  });

  return orders.sort((a: any, b: any) => {
    const aTime =
      typeof a.createdAt?.toMillis === "function"
        ? a.createdAt.toMillis()
        : typeof a.createdAt === "number"
        ? a.createdAt
        : 0;

    const bTime =
      typeof b.createdAt?.toMillis === "function"
        ? b.createdAt.toMillis()
        : typeof b.createdAt === "number"
        ? b.createdAt
        : 0;

    return bTime - aTime;
  });
}

export async function getOrder(userId: string, orderId: string) {
  const snap = await getDoc(doc(db, "users", userId, "orders", orderId));

  if (!snap.exists()) return null;

  return {
    id: snap.id,
    ...(snap.data() as OrderDoc),
  };
}