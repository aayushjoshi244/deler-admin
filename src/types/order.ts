export type OrderItem = {
  unitPrice?: number;
  qty?: number;
  name?: string;
  productId?: string;
  productName?: string;
  quantity?: number;
  price?: number;
  image?: string;
};

export type OrderDoc = {
  id?: string;
  orderId?: string;
  buyerName?: string;
  buyerPhone?: string;
  buyerUid?: string;
  vendorName?: string;
  vendorPhone?: string;
  vendorUid?: string;
  items?: OrderItem[];
  total?: number;
  subtotal?: number;
  tax?: number;
  status?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  createdAt?: any;
  updatedAt?: any;
  // new address fields (global order)
  address?: string;
  buildingName?: string;
  landmark?: string;
  deliveryNotes?: string;
  // legacy address object (for old orders)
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
  // totals from old orders
  totalAmount?: number;
  paymentReleased?: boolean;
  paymentReleasedAt?: number;
};