export type VendorProductDoc = {
  id?: string;

  ownerUid: string;
  vendorPhoneId: string;

  status?: "pending" | "approved" | "rejected";
  rejectReason?: string | null;

  productName?: string;
  productTypeLabel?: string;
  productCategory?: string;
  productCategoryLabel?: string;

  createdAt?: number;
  updatedAt?: number;
  approvedAt?: number;
  approvedBy?: string;
  reviewedAt?: number;
  reviewedBy?: string;

  description?: {
    images?: string[];
    brandIds?: string[];
    modelIds?: string[];
    manufacturer?: string;
    countryOfOrigin?: string;
    minOrderQty?: number;
  };

  pricing?: {
    mrp?: number;
    sellingPrice?: number;
    gstPercent?: number;
    finalPrice?: number;
  };

  dimension?: {
    lengthCm?: number;
    widthCm?: number;
    heightCm?: number;
    weightGrams?: number;
  };

  [key: string]: any;
};

export type PublicProductDoc = {
  productId: string;

  sourceProductId: string;
  status: "active";

  vendorUid: string;
  vendorPhoneId: string;

  productName: string;
  productTypeLabel: string;
  productCategory: string;
  productCategoryLabel: string;

  brandIds: string[];
  modelIds: string[];
  images: string[];
  manufacturer: string;
  countryOfOrigin: string;
  minOrderQty: number;

  lengthCm: number;
  widthCm: number;
  heightCm: number;
  weightGrams: number;

  mrp: number;
  sellingPrice: number;
  gstPercent: number;
  finalPrice: number;

  searchableText: string;
  searchTokens: string[];

  createdAt: number;
  updatedAt: number;
  approvedAt: number;
  approvedBy: string;
};

export type ProductDoc = VendorProductDoc;