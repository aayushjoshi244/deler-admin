import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase/firebase";

export type CategoryDoc = {
  id: string;
  label: string;
  active?: boolean;
};

export async function listCategories() {
  const q = query(collection(db, "categories"), orderBy("label", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as CategoryDoc[];
}

export async function getCategory(categoryId: string) {
  const snap = await getDoc(doc(db, "categories", categoryId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as any) } as CategoryDoc;
}

export async function createCategory(category: CategoryDoc) {
  await setDoc(doc(db, "categories", category.id), category);
}

export async function updateCategory(categoryId: string, patch: Partial<CategoryDoc>) {
  await updateDoc(doc(db, "categories", categoryId), patch as any);
}

export async function deleteCategory(categoryId: string) {
  await deleteDoc(doc(db, "categories", categoryId));
}