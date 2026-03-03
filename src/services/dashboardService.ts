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

export async function getDashboardStats(): Promise<DashboardStats> {
  const [
    users,
    vendors,
    vendorsPending,
    publicProducts,
    vendorProducts,
    brands,
    models,
  ] = await Promise.all([
    getCountFromServer(collection(db, "users")),
    getCountFromServer(collection(db, "vendors")),
    getCountFromServer(query(collection(db, "vendors"), where("isApproved", "==", false))),
    getCountFromServer(collection(db, "publicProducts")),

    // vendorProducts is dynamic nested collections: vendorProducts/{phoneId}/{typeLabel}/{docId}
    // Can't count reliably without a flat collection. Keep 0 for now.
    Promise.resolve({ data: () => ({ count: 0 }) } as { data: () => { count: number } }),

    getCountFromServer(collection(db, "brands")),
    getCountFromServer(collectionGroup(db, "models")),
  ]);

  return {
    users: users.data().count,
    vendors: vendors.data().count,
    vendorsPending: vendorsPending.data().count,
    publicProducts: publicProducts.data().count,
    vendorProducts: vendorProducts.data().count, // 0 for now
    brands: brands.data().count,
    models: models.data().count,
  };
}