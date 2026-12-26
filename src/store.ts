import { create } from "zustand";
import type { Product } from "./data";

export interface CartItem {
  key: string;
  product: Product;
  size: string;
  color: string;
  qty: number;
  custom?: boolean;
}

interface Toast { id: number; msg: string; }

interface Store {
  cart: CartItem[];
  wishlist: string[];
  user: { name: string; email: string } | null;
  toasts: Toast[];
  cartOpen: boolean;
  searchOpen: boolean;
  addToCart: (p: Product, size: string, color: string, qty?: number, custom?: boolean) => void;
  removeFromCart: (key: string) => void;
  updateQty: (key: string, qty: number) => void;
  toggleWish: (id: string) => void;
  setUser: (u: { name: string; email: string } | null) => void;
  toast: (msg: string) => void;
  dismissToast: (id: number) => void;
  setCartOpen: (v: boolean) => void;
  setSearchOpen: (v: boolean) => void;
  clearCart: () => void;
}

export const useStore = create<Store>((set, get) => ({
  cart: [],
  wishlist: [],
  user: null,
  toasts: [],
  cartOpen: false,
  searchOpen: false,
  addToCart: (p, size, color, qty = 1, custom = false) => {
    const key = `${p.id}-${size}-${color}-${custom ? "c" : "s"}`;
    const existing = get().cart.find((c) => c.key === key);
    if (existing) {
      set({ cart: get().cart.map((c) => (c.key === key ? { ...c, qty: c.qty + qty } : c)) });
    } else {
      set({ cart: [...get().cart, { key, product: p, size, color, qty, custom }] });
    }
    get().toast(`${p.name} added to bag`);
  },
  removeFromCart: (key) => set({ cart: get().cart.filter((c) => c.key !== key) }),
  updateQty: (key, qty) =>
    set({ cart: get().cart.map((c) => (c.key === key ? { ...c, qty: Math.max(1, qty) } : c)) }),
  toggleWish: (id) => {
    const w = get().wishlist;
    const has = w.includes(id);
    set({ wishlist: has ? w.filter((x) => x !== id) : [...w, id] });
    get().toast(has ? "Removed from wishlist" : "Saved to wishlist");
  },
  setUser: (u) => set({ user: u }),
  toast: (msg) => {
    const id = Date.now() + Math.random();
    set({ toasts: [...get().toasts, { id, msg }] });
    setTimeout(() => get().dismissToast(id), 3200);
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  setCartOpen: (v) => set({ cartOpen: v }),
  setSearchOpen: (v) => set({ searchOpen: v }),
  clearCart: () => set({ cart: [] }),
}));
