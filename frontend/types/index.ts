export type Role = 'USER' | 'ADMIN';

export type Product = {
  id: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  images: string[];
  rating: number;
  createdAt: string;
};

export type Review = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    avatar?: string | null;
  };
};

export type CartItem = {
  id: string;
  productId: string;
  quantity: number;
  product: Product;
};

export type CartTotals = {
  quantity: number;
  amount: number;
};

export type CartResponse = {
  items: CartItem[];
  totals: CartTotals;
};

export type OrderItem = {
  id: string;
  quantity: number;
  price: number;
  product: Product;
};

export type Order = {
  id: string;
  status: 'PENDING' | 'PAID' | 'FULFILLED' | 'CANCELLED';
  totalAmount: number;
  createdAt: string;
  items: OrderItem[];
};

export type WishlistItem = {
  id: string;
  product: Product;
};

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  avatar?: string | null;
  role: Role;
  createdAt: string;
};
