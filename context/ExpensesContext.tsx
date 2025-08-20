import React, { createContext, useState, useContext, useMemo, useCallback, useEffect } from 'react';
import type { Expense } from '../types.ts';
import { useNotification } from './NotificationContext.tsx';
import { useSettings } from './SettingsContext.tsx';

interface ExpensesContextType {
  expenses: Expense[];
  addExpense: (expenseData: Omit<Expense, 'id'>) => void;
  deleteExpense: (expenseId: string) => void;
}

const ExpensesContext = createContext<ExpensesContextType | undefined>(undefined);

const usePersistentExpenses = (): [Expense[], React.Dispatch<React.SetStateAction<Expense[]>>] => {
    const [expenses, setExpenses] = useState<Expense[]>(() => {
        try {
            const item = window.localStorage.getItem('appExpenses');
            return item ? JSON.parse(item) : [];
        } catch (error) {
            console.warn(`Error reading localStorage key “appExpenses”:`, error);
            return [];
        }
    });

    useEffect(() => {
        try {
            window.localStorage.setItem('appExpenses', JSON.stringify(expenses));
        } catch (error) {
            console.warn(`Error setting localStorage key “appExpenses”:`, error);
        }
    }, [expenses]);

    return [expenses, setExpenses];
};

export const ExpensesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [expenses, setExpenses] = usePersistentExpenses();
  const { addNotification } = useNotification();
  const { settings } = useSettings();

  const addExpense = useCallback((expenseData: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...expenseData,
      id: `exp-${Date.now()}`,
    };
    setExpenses(prev => [newExpense, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    addNotification('هزینه جدید با موفقیت ثبت شد.', 'success');
    if (settings.notifications.admin.expenseRegistration) {
        addNotification(`پیامک ثبت هزینه به مدیر ارسال شد.`, 'info');
    }
  }, [setExpenses, addNotification, settings]);

  const deleteExpense = useCallback((expenseId: string) => {
    setExpenses(prev => prev.filter(exp => exp.id !== expenseId));
    addNotification('هزینه با موفقیت حذف شد.', 'success');
  }, [setExpenses, addNotification]);
  
  const value = useMemo(() => ({
    expenses,
    addExpense,
    deleteExpense,
  }), [expenses, addExpense, deleteExpense]);

  return <ExpensesContext.Provider value={value}>{children}</ExpensesContext.Provider>;
};

export const useExpenses = (): ExpensesContextType => {
  const context = useContext(ExpensesContext);
  if (context === undefined) {
    throw new Error('useExpenses must be used within an ExpensesProvider');
  }
  return context;
};
