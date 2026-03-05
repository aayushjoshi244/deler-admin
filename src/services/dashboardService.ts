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

  // NEW
  vendorProductsFlat: number;
  categories: number;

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
  // run in parallel
  const [
    users,
    vendors,
    vendorsPending,
    publicProducts,
    vendorProductsFlat,
    categories,
    brands,
    models,
  ] = await Promise.all([
    count("users", getCountFromServer(collection(db, "users"))),
    count("vendors", getCountFromServer(collection(db, "vendors"))),
    count(
      "vendorsPending",
      getCountFromServer(query(collection(db, "vendors"), where("isApproved", "==", false))),
    ),
    count("publicProducts", getCountFromServer(collection(db, "publicProducts"))),

    // NEW
    count("vendorProductsFlat", getCountFromServer(collection(db, "vendorProductsFlat"))),
    count("categories", getCountFromServer(collection(db, "categories"))),

    count("brands", getCountFromServer(collection(db, "brands"))),
    count("models", getCountFromServer(collectionGroup(db, "models"))),
  ]);

  return {
    users,
    vendors,
    vendorsPending,
    publicProducts,
    vendorProductsFlat,
    categories,
    brands,
    models,
  };
}