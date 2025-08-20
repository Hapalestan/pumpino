import React, { createContext, useState, useContext, useMemo, useCallback } from 'react';
import type { User, CreditAccount, Loan, Installment, LoanRequest, Transaction } from '../types.ts';
import { mockUsers } from '../data/users.ts';
import { useAuth } from './AuthContext.tsx';
import { useNotification } from './NotificationContext.tsx';

interface CreditContextType {
  users: User[];
  creditAccount: CreditAccount | null;
  requestLoan: (amount: number) => void;
  payOffLoan: () => void;
  approveLoan: (userId: number, approvedAmount: number) => void;
  rejectLoan: (userId: number) => void;
  addUser: (userData: { name: string; mobile: string; address: string; email?: string }) => void;
  addTransaction: (userId: number, transactionData: Omit<Transaction, 'id'>) => void;
  deleteUser: (userId: number) => void;
  markInstallmentReminderSent: (userId: number, loanId: string, installmentIndex: number) => void;
}

const CreditContext = createContext<CreditContextType | undefined>(undefined);

export const CreditProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const { user: currentUser } = useAuth();
  const { addNotification } = useNotification();

  const creditAccount = useMemo(() => {
    if (!currentUser) return null;
    const foundUser = users.find(u => u.id === currentUser.id);
    return foundUser ? foundUser.creditAccount : null;
  }, [currentUser, users]);

  const addUser = useCallback((userData: { name: string; mobile: string; address: string; email?: string }) => {
    // Check if user exists
    const userExists = users.some(u => u.mobile === userData.mobile);
    if (userExists) {
        addNotification(`کاربری با شماره موبایل ${userData.mobile} از قبل وجود دارد.`, 'info');
        return;
    }

    const newUser: User = {
        id: Date.now(),
        name: userData.name,
        mobile: userData.mobile,
        address: userData.address,
        email: userData.email || '',
        invoices: [],
        transactions: [],
        creditAccount: {
            availableCredit: 0,
            activeLoan: null,
            loanRequest: null,
        }
    };

    setUsers(prevUsers => [newUser, ...prevUsers]);
    mockUsers.push(newUser); // also add to the mock "database"
    addNotification(`کاربر جدید "${userData.name}" با موفقیت اضافه شد.`, 'success');
  }, [users, addNotification]);

   const addTransaction = useCallback((userId: number, transactionData: Omit<Transaction, 'id'>) => {
    setUsers(prevUsers => {
        const newUsers = prevUsers.map(u => {
            if (u.id === userId) {
                const newTransaction: Transaction = {
                    ...transactionData,
                    id: Date.now(),
                };
                const updatedTransactions = [newTransaction, ...u.transactions]
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                
                // update mockUsers "database" as well
                const userIndexInDB = mockUsers.findIndex(dbUser => dbUser.id === u.id);
                if (userIndexInDB !== -1) {
                    mockUsers[userIndexInDB].transactions = updatedTransactions;
                }
                return {
                    ...u,
                    transactions: updatedTransactions
                };
            }
            return u;
        });
        return newUsers;
    });
    addNotification(`تراکنش برای کاربر ثبت شد.`, 'success');
  }, [addNotification]);

  const requestLoan = useCallback((amount: number) => {
    if (!currentUser || !creditAccount) return;

    if (creditAccount.activeLoan || creditAccount.loanRequest) {
      addNotification('شما یک وام فعال یا درخواست در حال بررسی دارید.', 'info');
      return;
    }
    if (amount > creditAccount.availableCredit) {
      addNotification('مبلغ درخواستی از اعتبار شما بیشتر است.', 'info');
      return;
    }
    
    setUsers(prevUsers => {
        return prevUsers.map(u => {
            if (u.id === currentUser.id) {
                const newLoanRequest: LoanRequest = {
                    id: `req-loan-${Date.now()}`,
                    amount: amount,
                    date: new Date().toISOString(),
                };
                addNotification(`درخواست وام شما به مبلغ ${amount.toLocaleString('fa-IR')} تومان ثبت شد و در انتظار تایید مدیر است.`, 'success');
                return {
                    ...u,
                    creditAccount: {
                        ...u.creditAccount,
                        loanRequest: newLoanRequest,
                    }
                }
            }
            return u;
        })
    });

  }, [currentUser, creditAccount, addNotification]);
  
  const approveLoan = useCallback((userId: number, approvedAmount: number) => {
    setUsers(prevUsers => prevUsers.map(u => {
        if (u.id === userId && u.creditAccount.loanRequest) {
            const installments: Installment[] = [];
            for (let i = 1; i <= 3; i++) {
                installments.push({
                    amount: Math.round(approvedAmount / 3),
                    dueDate: new Date(Date.now() + i * 30 * 24 * 60 * 60 * 1000).toISOString(),
                    status: 'unpaid',
                });
            }
            const newLoan: Loan = {
                id: `loan-${Date.now()}`,
                totalAmount: approvedAmount,
                remainingAmount: approvedAmount,
                issueDate: new Date().toISOString(),
                installments,
            };
            
             // Add a transaction for the loan amount
            const loanTransaction: Transaction = {
                id: Date.now(),
                type: 'deposit',
                amount: approvedAmount,
                date: new Date().toISOString(),
                notes: `وام خرید به مبلغ ${approvedAmount.toLocaleString('fa-IR')} تومان`
            };

            const updatedTransactions = [loanTransaction, ...u.transactions];
            
            return {
                ...u,
                transactions: updatedTransactions,
                creditAccount: {
                    ...u.creditAccount,
                    loanRequest: null,
                    activeLoan: newLoan,
                }
            }
        }
        return u;
    }));
    addNotification('وام با موفقیت تایید و به حساب کاربر اضافه شد.', 'success');
  }, [addNotification]);
  
  const rejectLoan = useCallback((userId: number) => {
    setUsers(prevUsers => prevUsers.map(u => {
        if (u.id === userId && u.creditAccount.loanRequest) {
            return {
                ...u,
                creditAccount: {
                    ...u.creditAccount,
                    loanRequest: null,
                }
            }
        }
        return u;
    }));
     addNotification('درخواست وام رد شد.', 'success');
  }, [addNotification]);
  
  const payOffLoan = useCallback(() => {
    if (!currentUser || !creditAccount || !creditAccount.activeLoan) return;

    // A simple simulation of paying off
    setUsers(prevUsers => prevUsers.map(u => {
        if (u.id === currentUser.id) {
            return {
                ...u,
                creditAccount: {
                    ...u.creditAccount,
                    activeLoan: null,
                }
            }
        }
        return u;
    }));
    addNotification('وام شما با موفقیت تسویه شد.', 'success');

  }, [currentUser, creditAccount, addNotification]);

  const deleteUser = useCallback((userId: number) => {
    const userToDelete = users.find(u => u.id === userId);
    if (!userToDelete) return;

    if (userToDelete.mobile === '09120000000') {
        addNotification('امکان حذف کاربر ادمین وجود ندارد.', 'info');
        return;
    }

    if (window.confirm(`آیا از حذف کاربر "${userToDelete.name}" اطمینان دارید؟`)) {
        setUsers(prev => prev.filter(u => u.id !== userId));
        
        const userIndexInDB = mockUsers.findIndex(u => u.id === userId);
        if (userIndexInDB > -1) {
            mockUsers.splice(userIndexInDB, 1);
        }

        addNotification(`کاربر "${userToDelete.name}" با موفقیت حذف شد.`, 'success');
    }
  }, [users, addNotification]);
  
  const markInstallmentReminderSent = useCallback((userId: number, loanId: string, installmentIndex: number) => {
      setUsers(prevUsers => prevUsers.map(u => {
          if (u.id === userId && u.creditAccount.activeLoan?.id === loanId) {
              const updatedInstallments = [...u.creditAccount.activeLoan.installments];
              if (updatedInstallments[installmentIndex]) {
                  updatedInstallments[installmentIndex].reminderSent = true;
              }
              return {
                  ...u,
                  creditAccount: {
                      ...u.creditAccount,
                      activeLoan: {
                          ...u.creditAccount.activeLoan,
                          installments: updatedInstallments,
                      }
                  }
              }
          }
          return u;
      }));
  }, []);

  const value = useMemo(() => ({
    users,
    creditAccount,
    requestLoan,
    payOffLoan,
    approveLoan,
    rejectLoan,
    addUser,
    addTransaction,
    deleteUser,
    markInstallmentReminderSent,
  }), [users, creditAccount, requestLoan, payOffLoan, approveLoan, rejectLoan, addUser, addTransaction, deleteUser, markInstallmentReminderSent]);

  return <CreditContext.Provider value={value}>{children}</CreditContext.Provider>;
};

export const useCredit = (): CreditContextType => {
  const context = useContext(CreditContext);
  if (context === undefined) {
    throw new Error('useCredit must be used within a CreditProvider');
  }
  return context;
};
