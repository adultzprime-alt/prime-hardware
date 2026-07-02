'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type CartItem = {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  variantLabel: string;
  image: string;
  price: number;
  weightGrams: number;
  quantity: number;
};

type AddInput = {
  id: string;
  slug: string;
  name: string;
  image: string;
  variant: { id: string; label: string; price: number; weightGrams: number };
};

type CartContextValue = {
  items: CartItem[];
  isDrawerOpen: boolean;
  lastAdded?: { name: string; quantity: number };
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (input: AddInput, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  dismissAddedNotice: () => void;
  clearCart: () => void;
  count: number;
  subtotal: number;
  totalWeightGrams: number;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'prime-hardware-cart';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hasLoadedCart, setHasLoadedCart] = useState(false);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<{ name: string; quantity: number }>();

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        setItems(raw ? (JSON.parse(raw) as CartItem[]) : []);
      } catch {
        setItems([]);
      }
      setHasLoadedCart(true);
    });
  }, []);

  useEffect(() => {
    if (hasLoadedCart) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hasLoadedCart]);

  const value = useMemo<CartContextValue>(() => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalWeightGrams = items.reduce((sum, item) => sum + item.weightGrams * item.quantity, 0);

    return {
      items,
      isDrawerOpen,
      lastAdded,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      addItem: (input, quantity = 1) => {
        setItems((current) => {
          const found = current.find((item) => item.variantId === input.variant.id);
          if (found) {
            return current.map((item) =>
              item.variantId === input.variant.id ? { ...item, quantity: item.quantity + quantity } : item,
            );
          }
          return [
            ...current,
            {
              productId: input.id,
              variantId: input.variant.id,
              slug: input.slug,
              name: input.name,
              variantLabel: input.variant.label,
              image: input.image,
              price: input.variant.price,
              weightGrams: input.variant.weightGrams,
              quantity,
            },
          ];
        });
        setLastAdded({ name: input.name, quantity });
        setDrawerOpen(true);
      },
      updateQuantity: (variantId, quantity) => {
        setItems((current) =>
          current
            .map((item) => (item.variantId === variantId ? { ...item, quantity } : item))
            .filter((item) => item.quantity > 0),
        );
      },
      removeItem: (variantId) => setItems((current) => current.filter((item) => item.variantId !== variantId)),
      dismissAddedNotice: () => setLastAdded(undefined),
      clearCart: () => setItems([]),
      count,
      subtotal,
      totalWeightGrams,
    };
  }, [items, isDrawerOpen, lastAdded]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
