export type OrderItem = {
  productId?: string;
  productName?: string;
  quantity?: number;
  price?: number;
  image?: string;
};

export type OrderDoc = {
  userId?: string;
  status?: string;
  totalAmount?: number;
  paymentMethod?: string;
  paymentStatus?: string;
  shippingAddress?: {
    fullName?: string;
    phone?: string;
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    pincode?: string;
    landmark?: string;
  };
  items?: OrderItem[];
  createdAt?: unknown;
  updatedAt?: unknown;
};