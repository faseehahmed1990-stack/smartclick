export type CategorySlug =
  | "smart-home"
  | "desk-accessories"
  | "mobile-accessories"
  | "home-convenience";

export interface Category {
  slug: CategorySlug;
  name: string;
  description: string;
  image: string;
  icon: "home" | "laptop" | "smartphone" | "sparkles";
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  categoryName: string;
  price: number;
  stock: number;
  rating: number;
  reviews: number;
  shortDescription: string;
  description: string;
  specs: ProductSpecification[];
  images: string[];
  badge?: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface CartLine {
  productId: string;
  slug: string;
  name: string;
  categoryName: string;
  image: string;
  price: number;
  quantity: number;
  stock: number;
}

export interface DemoCustomer {
  fullName: string;
  mobile: string;
  city: string;
  deliveryAddress: string;
}

export interface DemoOrder {
  orderNumber: string;
  status: "placed";
  statusLabel: "Order Placed";
  paymentMethod: "cash_on_delivery";
  customer: DemoCustomer;
  items: CartLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  createdAt: string;
}
