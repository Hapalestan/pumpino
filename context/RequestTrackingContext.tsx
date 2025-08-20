

import React, { createContext, useState, useContext, useMemo, useCallback } from 'react';
import type { RequestedOrder, CartItem, RequestedOrderStatus } from '../types.ts';
import { useNotification } from './NotificationContext.tsx';

// Mock initial data
const initialRequestedOrders: RequestedOrder[] = [
    {
        id: 'req-1678886400000',
        userMobile: '09123456789',
        items: [
            { id: 3, name: 'خازن راه‌انداز پمپ', quantity: 2, category: '', price: 0, imageUrl: '', description: '', productCode: '3038821', specs: [], stock: 0, originality: 'copy', priceHistory: [], averagePurchasePrice: 70000 },
        ],
        status: 'priced',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        adminNotes: 'این مدل با قطعه جدید جایگزین شده است. قیمت بروز شد.',
        quotedPrice: 185000,
    },
    {
        id: 'req-1678972800000',
        userMobile: '09123456789',
        items: [
            { id: 6, name: 'دیفیوزر پمپ', quantity: 1, category: '', price: 0, imageUrl: '', description: '', productCode: '1019510', specs: [], stock: 0, originality: 'copy', priceHistory: [], averagePurchasePrice: 75000 },
        ],
        status: 'reviewing',
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    }
];


interface RequestTrackingContextType {
  requestedOrders: RequestedOrder[];
  addRequestedOrder: (items: CartItem[], userMobile: string) => void;
  updateRequestedOrder: (orderId: string, updates: Partial<RequestedOrder>) => void;
}

const RequestTrackingContext = createContext<RequestTrackingContextType | undefined>(undefined);

export const RequestTrackingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [requestedOrders, setRequestedOrders] = useState<RequestedOrder[]>(initialRequestedOrders);
  const { addNotification } = useNotification();

  const addRequestedOrder = useCallback((items: CartItem[], userMobile: string) => {
    const newOrder: RequestedOrder = {
        id: `req-${Date.now()}`,
        userMobile,
        items,
        status: 'submitted',
        date: new Date().toISOString()
    };
    setRequestedOrders(prev => [newOrder, ...prev]);
  }, []);

  const updateRequestedOrder = useCallback((orderId: string, updates: Partial<RequestedOrder>) => {
    setRequestedOrders(prevOrders => 
        prevOrders.map(order => {
            if (order.id === orderId) {
                const wasPriced = order.status !== 'priced' && updates.status === 'priced';
                if(wasPriced) {
                     addNotification(`قیمت برای سفارش ${orderId} ثبت شد.`, 'success');
                }
                return { ...order, ...updates };
            }
            return order;
        })
    );
     addNotification(`سفارش ${orderId} با موفقیت به‌روزرسانی شد.`, 'success');
  }, [addNotification]);
  

  const value = useMemo(() => ({
    requestedOrders,
    addRequestedOrder,
    updateRequestedOrder,
  }), [requestedOrders, addRequestedOrder, updateRequestedOrder]);

  return <RequestTrackingContext.Provider value={value}>{children}</RequestTrackingContext.Provider>;
};

export const useRequestTracking = (): RequestTrackingContextType => {
  const context = useContext(RequestTrackingContext);
  if (context === undefined) {
    throw new Error('useRequestTracking must be used within a RequestTrackingProvider');
  }
  return context;
};