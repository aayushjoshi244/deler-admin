import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";

export async function isActiveAdmin(uid: string): Promise<boolean> {
  const ref = doc(db, "admins", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return false;

  const data = snap.data() as { active?: boolean };
  return data.active === true;
}