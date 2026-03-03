import {
  collection,
  collectionGroup,
  getCountFromServer,
  query,
  where,
} from "firebase/firestore";
import { db } from "../firebase/firebase";

export type DashboardStats = {
  users: number;
  vendors: number;
  vendorsPending: number;
  publicProducts: number;
  vendorProducts: number;
  brands: number;
  models: number;
};

async function count(label: string, p: Promise<any>): Promise<number> {
  try {
    const snap = await p;
    const n = snap.data().count as number;
    console.log("[COUNT OK]", label, n);
    return n;
  } catch (e: any) {
    console.error("[COUNT FAIL]", label, e?.code, e?.message);
    throw e;
  }
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const users = await count("users", getCountFromServer(collection(db, "users")));
  const vendors = await count("vendors", getCountFromServer(collection(db, "vendors")));
  const vendorsPending = await count(
    "vendorsPending",
    getCountFromServer(query(collection(db, "vendors"), where("isApproved", "==", false)))
  );
  const publicProducts = await count(
    "publicProducts",
    getCountFromServer(collection(db, "publicProducts"))
  );
  const brands = await count("brands", getCountFromServer(collection(db, "brands")));
  const models = await count("models", getCountFromServer(collectionGroup(db, "models")));

  return {
    users,
    vendors,
    vendorsPending,
    publicProducts,
    vendorProducts: 0,
    brands,
    models,
  };
}