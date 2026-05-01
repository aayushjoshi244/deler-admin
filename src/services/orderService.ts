import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import type { OrderDoc } from "../types/order";
import { getAuth } from "firebase/auth";

export async function listOrders(take = 200) {
  const q = query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(take));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as OrderDoc),
  }));
}

export async function getOrderById(orderId: string) {
  const snap = await getDoc(doc(db, "orders", orderId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as OrderDoc) };
}

export async function getOrder(userId: string, orderId: string) {
  const snap = await getDoc(doc(db, "users", userId, "orders", orderId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as OrderDoc) };
}

export async function releasePayment(orderId: string): Promise<boolean> {
  const auth = getAuth();
  const user = auth.currentUser;

  if (!user) {
    console.error("No authenticated user");
    throw new Error("Not authenticated");
  }

  console.log("Admin UID:", user.uid);

  const token = await user.getIdToken();
  if (!token) {
    console.error("Failed to get token");
    throw new Error("Failed to get token");
  }
  console.log("Token (first 20 chars):", token.substring(0, 20));

  const baseUrl = import.meta.env.VITE_API_BASE_URL || "";
  const url = `${baseUrl}/admin/orders/${orderId}/release-payment`;
  console.log("Request URL:", url);

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  console.log("Response status:", response.status);
  const text = await response.text();
  console.log("Response body:", text);

  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    console.error("Invalid JSON response");
    return false;
  }

  return data.ok === true;
}