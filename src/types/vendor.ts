export type VendorDoc = {
  uid?: string;
  phoneId?: string;
  vendor_phone?: string;

  name?: string;
  phone?: string;
  email?: string;

  createdAt?: any;
  updatedAt?: any;

  profile?: {
    address?: string;
    email?: string;
    profileImageUrl?: string;
    profileCompleted?: boolean;
  };

  store?: {
    address?: string;
    category?: string;
    storeName?: string;
    storeCompleted?: boolean;
  };

  gst?: {
    gstin?: string;
    legalName?: string;
    gstCompleted?: boolean;
  };

  bank?: {
    accountNumber?: string;
    bankName?: string;
    holder?: string;
    ifsc?: string;
    bankCompleted?: boolean;
  };

  // keep flexible:
  [key: string]: any;
};