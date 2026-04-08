import {
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "../../firebase/firebase";
import type { OrderDoc } from "../../types/order";

export async function listOrders(take = 200) {
  const q = query(
    collectionGroup(db, "orders"),
    orderBy("createdAt", "desc"),
    limit(take)
  );

  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const path = d.ref.path; // users/{uid}/orders/{orderId}
    const parts = path.split("/");
    const userId = parts[1];

    return {
      id: d.id,
      path,
      userId,
      ...(d.data() as OrderDoc),
    };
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