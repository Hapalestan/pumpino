import React, { createContext, useState, useContext, useMemo, useCallback } from 'react';
import type { Order } from '../types.ts';
import { mockOrders } from '../data/orders.ts';

interface OrderHistoryContextType {
  orders: Order[];
  addOrder: (order: Order) => void;
}

const OrderHistoryContext = createContext<OrderHistoryContextType | undefined>(undefined);

export const OrderHistoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>(mockOrders);

  const addOrder = useCallback((order: Order) => {
    setOrders(prevOrders => [order, ...prevOrders]);
  }, []);

  const value = useMemo(() => ({
    orders,
    addOrder,
  }), [orders, addOrder]);

  return <OrderHistoryContext.Provider value={value}>{children}</OrderHistoryContext.Provider>;
};

export const useOrderHistory = (): OrderHistoryContextType => {
  const context = useContext(OrderHistoryContext);
  if (context === undefined) {
    throw new Error('useOrderHistory must be used within a OrderHistoryProvider');
  }
  return context;
};