'use client';

import { useEffect, useState } from 'react';

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  quantity: number;
  sku?: string | null;
  priceXof?: number | null;
  unit?: string | null;
}

const KEY = 'coko_cart_v1';

function read(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i): i is CartItem =>
        typeof i?.productId === 'string' &&
        typeof i?.slug === 'string' &&
        typeof i?.name === 'string' &&
        typeof i?.quantity === 'number'
    );
  } catch {
    return [];
  }
}

function write(items: CartItem[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setItems(read());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) write(items);
  }, [items, loaded]);

  return {
    items,
    loaded,
    add(item: CartItem) {
      setItems((prev) => {
        const existing = prev.find((i) => i.productId === item.productId);
        if (existing) {
          return prev.map((i) =>
            i.productId === item.productId ? { ...i, quantity: i.quantity + item.quantity } : i,
          );
        }
        return [...prev, item];
      });
    },
    remove(productId: string) {
      setItems((prev) => prev.filter((i) => i.productId !== productId));
    },
    setQuantity(productId: string, quantity: number) {
      setItems((prev) =>
        quantity <= 0
          ? prev.filter((i) => i.productId !== productId)
          : prev.map((i) => (i.productId === productId ? { ...i, quantity } : i)),
      );
    },
    clear() {
      setItems([]);
    },
  };
}
