import { collection, collectionGroup, getCountFromServer, query } from "firebase/firestore";
import { db } from "../firebase/firebase";

export type DashboardStats = {
  users: number;
  vendors: number;
  publicProducts: number;
  vendorProducts: number;
  brands: number;
  models: number;
};

export async function getDashboardStats(): Promise<DashboardStats> {
  const [users, vendors, publicProducts, vendorProducts, brands, models] = await Promise.all([
    getCountFromServer(query(collection(db, "users"))),
    getCountFromServer(query(collection(db, "vendors"))),
    getCountFromServer(query(collection(db, "publicProducts"))),
    // vendorProducts is a 3-level collection: vendorProducts/{phoneId}/{typeLabel}/{docId}
    // so we must use collectionGroup(docId collection) → that's the LAST collection name in the path
    // In your structure it's {docId} under {typeLabel} which is a "collection" with dynamic name.
    // So we cannot collectionGroup it reliably.
    // Instead we count using collectionGroup on a FIXED name if you have one.
    // For now: return 0 (we'll fix schema for analytics later).
    Promise.resolve({ data: () => ({ count: 0 }) } as any),

    getCountFromServer(query(collection(db, "brands"))),
    getCountFromServer(query(collectionGroup(db, "models"))),
  ]);

  return {
    users: users.data().count,
    vendors: vendors.data().count,
    publicProducts: publicProducts.data().count,
    vendorProducts: vendorProducts.data().count, // 0 for now
    brands: brands.data().count,
    models: models.data().count,
  };
}