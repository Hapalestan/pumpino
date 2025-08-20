import React, { createContext, useState, useContext, useMemo, useCallback, useEffect } from 'react';
import type { Check, CheckStatus, CheckUsage } from '../types.ts';
import { useNotification } from './NotificationContext.tsx';

interface CheckContextType {
  checks: Check[];
  addCheck: (checkData: Omit<Check, 'id' | 'status' | 'registrationDate'>) => void;
  updateCheckStatus: (checkId: string, status: CheckStatus) => void;
  deleteCheck: (checkId: string) => void;
  checkUsages: CheckUsage[];
  endorseCheck: (checkId: string, recipient: string, notes?: string) => void;
}

const CheckContext = createContext<CheckContextType | undefined>(undefined);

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


export const CheckProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [checks, setChecks] = usePersistentState<Check[]>('appChecks', []);
  const [checkUsages, setCheckUsages] = usePersistentState<CheckUsage[]>('appCheckUsages', []);
  const { addNotification } = useNotification();

  const addCheck = useCallback((checkData: Omit<Check, 'id' | 'status' | 'registrationDate'>) => {
    const newCheck: Check = {
      ...checkData,
      id: `chk-${Date.now()}`,
      status: 'pending',
      registrationDate: new Date().toISOString(),
    };
    setChecks(prev => [newCheck, ...prev].sort((a,b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime()));
    addNotification(`چک جدید برای ${checkData.userName} با موفقیت ثبت شد.`, 'success');
  }, [setChecks, addNotification]);

  const updateCheckStatus = useCallback((checkId: string, status: CheckStatus) => {
    setChecks(prev => prev.map(chk => 
        chk.id === checkId ? { ...chk, status } : chk
    ));
    addNotification(`وضعیت چک ${checkId} به‌روزرسانی شد.`, 'success');
  }, [setChecks, addNotification]);

  const endorseCheck = useCallback((checkId: string, recipient: string, notes?: string) => {
      const checkToEndorse = checks.find(c => c.id === checkId);
      if (!checkToEndorse) {
          addNotification('چک مورد نظر یافت نشد.', 'info');
          return;
      }

      // 1. Update check status
      setChecks(prev => prev.map(chk => 
          chk.id === checkId ? { ...chk, status: 'endorsed' } : chk
      ));
      
      // 2. Create a usage record
      const { id, status, ...checkInfo } = checkToEndorse;
      const newUsage: CheckUsage = {
          id: `usage-${Date.now()}`,
          checkId: checkToEndorse.id,
          checkInfo,
          recipient,
          notes,
          date: new Date().toISOString(),
      };
      setCheckUsages(prev => [newUsage, ...prev]);

      addNotification(`چک شماره ${checkToEndorse.checkNumber} به ${recipient} واگذار شد.`, 'success');
  }, [checks, setChecks, setCheckUsages, addNotification]);


  const deleteCheck = useCallback((checkId: string) => {
    setChecks(prev => prev.filter(chk => chk.id !== checkId));
    addNotification('چک با موفقیت حذف شد.', 'success');
  }, [setChecks, addNotification]);
  
  const value = useMemo(() => ({
    checks,
    addCheck,
    updateCheckStatus,
    deleteCheck,
    checkUsages,
    endorseCheck,
  }), [checks, addCheck, updateCheckStatus, deleteCheck, checkUsages, endorseCheck]);

  return <CheckContext.Provider value={value}>{children}</CheckContext.Provider>;
};

export const useCheck = (): CheckContextType => {
  const context = useContext(CheckContext);
  if (context === undefined) {
    throw new Error('useCheck must be used within a CheckProvider');
  }
  return context;
};