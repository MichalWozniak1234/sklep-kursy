import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { loadCartItems, saveCartItems } from "@/features/cart/cartStorage";
import type { CartItem } from "@/features/cart/types/cart";

interface AddCartItemResult {
  added: boolean;
  item: CartItem;
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(loadCartItems);
  const itemsRef = useRef(items);

  useEffect(() => {
    itemsRef.current = items;
    saveCartItems(items);
  }, [items]);

  const addItem = useCallback((item: CartItem): AddCartItemResult => {
    const currentItems = itemsRef.current;
    if (currentItems.some((currentItem) => currentItem.id === item.id)) {
      return { added: false, item };
    }

    const nextItems = [...currentItems, item];
    itemsRef.current = nextItems;
    setItems(nextItems);
    return { added: true, item };
  }, []);

  const removeItem = useCallback((courseId: number) => {
    const nextItems = itemsRef.current.filter((item) => item.id !== courseId);
    itemsRef.current = nextItems;
    setItems(nextItems);
  }, []);

  const clear = useCallback(() => {
    itemsRef.current = [];
    setItems([]);
  }, []);

  const count = items.length;
  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price, 0),
    [items]
  );

  return {
    items,
    count,
    total,
    addItem,
    removeItem,
    clear,
  };
}
