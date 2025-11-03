import { create } from 'zustand';
import type { CartResponse } from '@/types';

export type CartState = {
  isOpen: boolean;
  loading: boolean;
  data: CartResponse | null;
  open: () => void;
  close: () => void;
  toggle: () => void;
  setLoading: (value: boolean) => void;
  setCart: (data: CartResponse) => void;
  reset: () => void;
};

export const useCartStore = create<CartState>((set) => ({
  isOpen: false,
  loading: false,
  data: null,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
  setLoading: (value) => set({ loading: value }),
  setCart: (data) => set({ data }),
  reset: () =>
    set({
      data: { items: [], totals: { quantity: 0, amount: 0 } },
      isOpen: false
    })
}));
