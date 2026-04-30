export type UserProfile = {
  name?: string;
  email?: string;
  phone?: string;
  photoUrl?: string;
  profileImageUrl?: string;
};

export type UserAddress = {
  id?: string;
  fullName?: string;
  phone?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  pincode?: string;
  landmark?: string;
};

export type UserDoc = {
  profile?: UserProfile;
  wishlist?: string[];
  cart?: unknown[];
  selectedAddressId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
};