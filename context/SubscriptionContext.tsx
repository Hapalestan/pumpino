import React, { createContext, useState, useContext, useMemo, useCallback } from 'react';
import { useNotification } from './NotificationContext.tsx';

interface SubscriptionContextType {
  subscribedProductIds: number[];
  subscribe: (productId: number) => void;
  unsubscribe: (productId: number) => void;
  isSubscribed: (productId: number) => boolean;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [subscribedProductIds, setSubscribedProductIds] = useState<number[]>([]);
  const { addNotification } = useNotification();

  const subscribe = useCallback((productId: number) => {
    setSubscribedProductIds(prev => {
      if (prev.includes(productId)) return prev;
      addNotification('اعلان تغییر قیمت برای این محصول فعال شد.', 'success');
      return [...prev, productId];
    });
  }, [addNotification]);

  const unsubscribe = useCallback((productId: number) => {
    setSubscribedProductIds(prev => {
        if (!prev.includes(productId)) return prev;
        addNotification('اعلان تغییر قیمت برای این محصول غیرفعال شد.', 'info');
        return prev.filter(id => id !== productId);
    });
  }, [addNotification]);

  const isSubscribed = useCallback((productId: number) => {
    return subscribedProductIds.includes(productId);
  }, [subscribedProductIds]);

  const value = useMemo(() => ({
    subscribedProductIds,
    subscribe,
    unsubscribe,
    isSubscribed
  }), [subscribedProductIds, subscribe, unsubscribe, isSubscribed]);

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
};

export const useSubscription = (): SubscriptionContextType => {
  const context = useContext(SubscriptionContext);
  if (context === undefined) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};
