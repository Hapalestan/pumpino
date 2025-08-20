import React, { createContext, useState, useContext, useMemo, useCallback, useEffect } from 'react';
import type { UserActivity, UserActivityType } from '../types.ts';
import { useAuth } from './AuthContext.tsx';

interface ActivityContextType {
  activities: UserActivity[];
  unreadCount: number;
  addActivity: (type: UserActivityType, message: string, orderId?: string) => void;
  markAllAsRead: () => void;
}

const ActivityContext = createContext<ActivityContextType | undefined>(undefined);

const usePersistentState = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
    const [state, setState] = useState<T>(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.warn(`Error reading localStorage key “${key}”:`, error);
            return initialValue;
        }
    });

    useEffect(() => {
        try {
            window.localStorage.setItem(key, JSON.stringify(state));
        } catch (error) {
            console.warn(`Error setting localStorage key “${key}”:`, error);
        }
    }, [key, state]);

    return [state, setState];
};


export const ActivityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [activities, setActivities] = usePersistentState<UserActivity[]>('userActivities', []);

  // Clear activities when user logs out
  useEffect(() => {
    if (!user) {
      setActivities([]);
    }
  }, [user, setActivities]);

  const addActivity = useCallback((type: UserActivityType, message: string, orderId?: string) => {
    const newActivity: UserActivity = {
        id: `act-${Date.now()}`,
        type,
        message,
        timestamp: new Date().toISOString(),
        read: false,
        orderId,
    };
    setActivities(prev => [newActivity, ...prev].slice(0, 50)); // Keep last 50 activities
  }, [setActivities]);

  const markAllAsRead = useCallback(() => {
    setActivities(prev => prev.map(act => ({ ...act, read: true })));
  }, [setActivities]);

  const unreadCount = useMemo(() => {
    return activities.filter(act => !act.read).length;
  }, [activities]);

  const value = useMemo(() => ({
    activities,
    unreadCount,
    addActivity,
    markAllAsRead,
  }), [activities, unreadCount, addActivity, markAllAsRead]);

  return <ActivityContext.Provider value={value}>{children}</ActivityContext.Provider>;
};

export const useActivity = (): ActivityContextType => {
  const context = useContext(ActivityContext);
  if (context === undefined) {
    throw new Error('useActivity must be used within an ActivityProvider');
  }
  return context;
};