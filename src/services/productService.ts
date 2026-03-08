import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import type { ProductDoc, PublicProductDoc, VendorProductDoc } from "../types/product";

function normalizeString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function normalizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === "string").map((v) => v.trim()).filter(Boolean);
}

function buildSearchTokens(parts: string[]): string[] {
  const tokens = new Set<string>();

  for (const part of parts) {
    const normalized = part.trim().toLowerCase();
    if (!normalized) continue;

    normalized
      .split(/[\s,./\-()_]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((token) => tokens.add(token));

    tokens.add(normalized);
  }

  return Array.from(tokens);
}

function validateVendorProductForApproval(productId: string, source: VendorProductDoc) {
  const productName = normalizeString(source.productName);
  const productTypeLabel = normalizeString(source.productTypeLabel);
  const productCategory = normalizeString(source.productCategory);
  const productCategoryLabel = normalizeString(source.productCategoryLabel);
  const vendorUid = normalizeString(source.ownerUid);
  const vendorPhoneId = normalizeString(source.vendorPhoneId);

  const images = normalizeStringArray(source.description?.images);
  const brandIds = normalizeStringArray(source.description?.brandIds);
  const modelIds = normalizeStringArray(source.description?.modelIds);

  if (!vendorUid) throw new Error("Cannot approve: ownerUid is missing.");
  if (!vendorPhoneId) throw new Error("Cannot approve: vendorPhoneId is missing.");
  if (!productName) throw new Error("Cannot approve: productName is missing.");
  if (!productTypeLabel) throw new Error("Cannot approve: productTypeLabel is missing.");
  if (!productCategory) throw new Error("Cannot approve: productCategory is missing.");
  if (!productCategoryLabel) throw new Error("Cannot approve: productCategoryLabel is missing.");
  if (images.length === 0) throw new Error("Cannot approve: at least one image is required.");
  if (brandIds.length === 0) throw new Error("Cannot approve: at least one brandId is required.");
  if (modelIds.length === 0) throw new Error("Cannot approve: at least one modelId is required.");

  return {
    productId,
    vendorUid,
    vendorPhoneId,
    productName,
    productTypeLabel,
    productCategory,
    productCategoryLabel,
    images,
    brandIds,
    modelIds,
  };
}

function mapVendorProductToPublicProduct(
  productId: string,
  source: VendorProductDoc,
  adminUid: string,
  now: number
): PublicProductDoc {
  const required = validateVendorProductForApproval(productId, source);

  const manufacturer = normalizeString(source.description?.manufacturer);
  const countryOfOrigin = normalizeString(source.description?.countryOfOrigin);
  const minOrderQty = Math.max(1, normalizeNumber(source.description?.minOrderQty, 1));

  const lengthCm = normalizeNumber(source.dimension?.lengthCm, 0);
  const widthCm = normalizeNumber(source.dimension?.widthCm, 0);
  const heightCm = normalizeNumber(source.dimension?.heightCm, 0);
  const weightGrams = normalizeNumber(source.dimension?.weightGrams, 0);

  const mrp = normalizeNumber(source.pricing?.mrp, 0);
  const sellingPrice = normalizeNumber(source.pricing?.sellingPrice, 0);
  const gstPercent = normalizeNumber(source.pricing?.gstPercent, 0);
  const finalPrice = normalizeNumber(source.pricing?.finalPrice, 0);

  const searchableParts = [
    required.productName,
    required.productTypeLabel,
    required.productCategoryLabel,
    required.productCategory,
    manufacturer,
    countryOfOrigin,
    ...required.brandIds,
    ...required.modelIds,
  ].filter(Boolean);

  const searchableText = searchableParts.join(" ").trim();
  const searchTokens = buildSearchTokens(searchableParts);

  return {
    productId,
    sourceProductId: productId,
    status: "active",

    vendorUid: required.vendorUid,
    vendorPhoneId: required.vendorPhoneId,

    productName: required.productName,
    productTypeLabel: required.productTypeLabel,
    productCategory: required.productCategory,
    productCategoryLabel: required.productCategoryLabel,

    brandIds: required.brandIds,
    modelIds: required.modelIds,
    images: required.images,
    manufacturer,
    countryOfOrigin,
    minOrderQty,

    lengthCm,
    widthCm,
    heightCm,
    weightGrams,

    mrp,
    sellingPrice,
    gstPercent,
    finalPrice,

    searchableText,
    searchTokens,

    createdAt: normalizeNumber(source.createdAt, now),
    updatedAt: now,
    approvedAt: now,
    approvedBy: adminUid,
  };
}

export async function listProducts(opts?: {
  take?: number;
  ownerUid?: string;
  status?: "pending" | "approved" | "rejected";
}) {
  const base = collection(db, "vendorProductsFlat");

  const clauses: any[] = [];

  if (opts?.ownerUid) clauses.push(where("ownerUid", "==", opts.ownerUid));
  if (opts?.status) clauses.push(where("status", "==", opts.status));

  clauses.push(orderBy("createdAt", "desc"));
  clauses.push(limit(opts?.take ?? 200));

  const q = query(base, ...clauses);
  const snap = await getDocs(q);

  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as ProductDoc) }));
}

export async function getProduct(productId: string) {
  const ref = doc(db, "vendorProductsFlat", productId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as ProductDoc) };
}

export async function updateProduct(productId: string, patch: Partial<ProductDoc>) {
  await updateDoc(doc(db, "vendorProductsFlat", productId), patch as any);
}

export async function deleteProduct(productId: string) {
  await deleteDoc(doc(db, "vendorProductsFlat", productId));
}

export async function approveProduct(productId: string) {
  const adminUid = auth.currentUser?.uid;
  if (!adminUid) {
    throw new Error("Admin is not signed in.");
  }

  const sourceRef = doc(db, "vendorProductsFlat", productId);
  const publicRef = doc(db, "publicProducts", productId);

  const sourceSnap = await getDoc(sourceRef);
  if (!sourceSnap.exists()) {
    throw new Error("Vendor product not found.");
  }

  const source = sourceSnap.data() as VendorProductDoc;
  const now = Date.now();
  const publicDoc = mapVendorProductToPublicProduct(productId, source, adminUid, now);

  const batch = writeBatch(db);

  batch.set(publicRef, publicDoc);
  batch.update(sourceRef, {
    status: "approved",
    rejectReason: null,
    approvedAt: now,
    approvedBy: adminUid,
    reviewedAt: now,
    reviewedBy: adminUid,
    updatedAt: now,
  });

  await batch.commit();
}

export async function rejectProduct(productId: string, reason: string) {
  const adminUid = auth.currentUser?.uid;
  if (!adminUid) {
    throw new Error("Admin is not signed in.");
  }

  const trimmedReason = reason.trim();
  if (!trimmedReason) {
    throw new Error("Reject reason is required.");
  }

  const now = Date.now();

  await updateDoc(doc(db, "vendorProductsFlat", productId), {
    status: "rejected",
    rejectReason: trimmedReason,
    reviewedAt: now,
    reviewedBy: adminUid,
    updatedAt: now,
  });
}