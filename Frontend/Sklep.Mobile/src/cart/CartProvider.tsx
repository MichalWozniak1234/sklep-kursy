import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import type { CartItem, CartSummary } from '@/cart/types';

const cartStorageKey = 'sklep-kursy-mobile:cart:v1';

type CartContextValue = CartSummary & {
  isHydrated: boolean;
  addItem: (item: CartItem) => void;
  removeItem: (courseId: number) => void;
  clearCart: () => void;
  hasItem: (courseId: number) => boolean;
};

const CartContext = createContext<CartContextValue | null>(null);

function getSummary(items: CartItem[]): CartSummary {
  return {
    items,
    totalItems: items.length,
    totalPrice: items.reduce((sum, item) => sum + item.price, 0),
  };
}

function parseStoredItems(value: string | null): CartItem[] {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value) as CartItem[];
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((item) => Number.isInteger(item.courseId) && typeof item.title === 'string');
  } catch {
    return [];
  }
}

export function CartProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function hydrateCart() {
      const storedValue = await AsyncStorage.getItem(cartStorageKey);

      if (!cancelled) {
        setItems(parseStoredItems(storedValue));
        setIsHydrated(true);
      }
    }

    void hydrateCart();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    void AsyncStorage.setItem(cartStorageKey, JSON.stringify(items));
  }, [isHydrated, items]);

  const addItem = useCallback((item: CartItem) => {
    setItems((currentItems) => {
      const itemExists = currentItems.some((currentItem) => currentItem.courseId === item.courseId);

      if (itemExists) {
        return currentItems;
      }

      return [...currentItems, item];
    });
  }, []);

  const removeItem = useCallback((courseId: number) => {
    setItems((currentItems) => currentItems.filter((item) => item.courseId !== courseId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const hasItem = useCallback(
    (courseId: number) => items.some((item) => item.courseId === courseId),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      ...getSummary(items),
      isHydrated,
      addItem,
      clearCart,
      hasItem,
      removeItem,
    }),
    [addItem, clearCart, hasItem, isHydrated, items, removeItem],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }

  return context;
}
