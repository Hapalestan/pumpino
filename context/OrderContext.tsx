import React, { createContext, useState, useContext, useMemo, useCallback } from 'react';
import type { CartItem, Product } from '../types.ts';

interface OrderContextType {
  orderItems: CartItem[];
  addToOrder: (product: Product, quantity: number) => void;
  removeFromOrder: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearOrder: () => void;
  orderCount: number;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [orderItems, setOrderItems] = useState<CartItem[]>([]);

  const addToOrder = useCallback((product: Product, quantity: number) => {
    setOrderItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === product.id);
      if (existingItem) {
        return prevItems.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevItems, { ...product, quantity }];
    });
  }, []);

  const removeFromOrder = useCallback((productId: number) => {
    setOrderItems(prevItems => prevItems.filter(item => item.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromOrder(productId);
    } else {
      setOrderItems(prevItems =>
        prevItems.map(item =>
          item.id === productId ? { ...item, quantity } : item
        )
      );
    }
  }, [removeFromOrder]);

  const clearOrder = useCallback(() => {
    setOrderItems([]);
  }, []);

  const orderCount = useMemo(() => {
    return orderItems.reduce((count, item) => count + item.quantity, 0);
  }, [orderItems]);

  const value = useMemo(() => ({
    orderItems,
    addToOrder,
    removeFromOrder,
    updateQuantity,
    clearOrder,
    orderCount,
  }), [orderItems, addToOrder, removeFromOrder, updateQuantity, clearOrder, orderCount]);

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
};

export const useOrder = (): OrderContextType => {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrder must be used within a OrderProvider');
  }
  return context;
};