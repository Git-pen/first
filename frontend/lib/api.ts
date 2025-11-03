import { CartResponse, Order, Product, Review, UserProfile, WishlistItem } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error.message || 'Request failed');
  }
  const data = await res.json().catch(() => null);
  return data?.data ?? data;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    credentials: 'include'
  });
  return handleResponse<T>(res);
}

export const Api = {
  getProducts: (params: URLSearchParams) =>
    apiFetch<{ items: Product[]; total: number; page: number; limit: number }>(
      `/api/products?${params.toString()}`
    ),
  getProduct: (id: string) => apiFetch<Product>(`/api/products/${id}`),
  getReviews: (productId: string) => apiFetch<Review[]>(`/api/reviews/${productId}`),
  addReview: (payload: { productId: string; rating: number; comment: string }) =>
    apiFetch<Review>(`/api/reviews`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  getCart: () => apiFetch<CartResponse>('/api/cart'),
  updateCart: (payload: { productId: string; quantity: number }) =>
    apiFetch<CartResponse>('/api/cart', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  removeCartItem: (productId: string) =>
    apiFetch<CartResponse>(`/api/cart/${productId}`, {
      method: 'DELETE'
    }),
  createCheckoutSession: (payload: { successUrl?: string; cancelUrl?: string }) =>
    apiFetch<{ checkoutUrl: string }>(`/api/orders/checkout`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  getOrders: () => apiFetch<Order[]>('/api/orders'),
  getProfile: () => apiFetch<UserProfile | null>('/api/auth/me'),
  getWishlist: () => apiFetch<WishlistItem[]>('/api/wishlist'),
  toggleWishlist: (productId: string) =>
    apiFetch(`/api/wishlist`, {
      method: 'POST',
      body: JSON.stringify({ productId })
    }),
  removeWishlist: (productId: string) =>
    apiFetch(`/api/wishlist/${productId}`, {
      method: 'DELETE'
    }),
  getAdminAnalytics: () => apiFetch('/api/admin/analytics'),
  getAdminInventory: () => apiFetch('/api/admin/inventory'),
  getAdminUsers: () => apiFetch('/api/admin/users')
};
