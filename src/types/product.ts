export type ProductDoc = {
  id?: string;
  ownerUid: string;
  vendorPhoneId?: string;

  productName?: string;
  productTypeLabel?: string;
  productCategory?: string;
  productCategoryLabel?: string;

  createdAt?: number;
  updatedAt?: number;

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