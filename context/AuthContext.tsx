
import React, { createContext, useState, useContext, useMemo, useCallback } from 'react';
import type { User } from '../types.ts';
import { mockUsers } from '../data/users.ts';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  isAdmin: boolean;
  login: (mobile: string) => void;
  logout: () => void;
  updateUser: (updatedInfo: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_MOBILE = '09120000000';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = useCallback((mobile: string) => {
    let foundUser = mockUsers.find(u => u.mobile === mobile);
    if (!foundUser) {
        foundUser = {
            id: Date.now(),
            name: 'کاربر مهمان',
            mobile: mobile,
            address: '',
            email: '',
            invoices: [],
            transactions: [],
            creditAccount: {
                availableCredit: 0,
                activeLoan: null,
                loanRequest: null,
            }
        };
        mockUsers.push(foundUser); // Add new user to our "database"
    }
    setUser(foundUser);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const updateUser = useCallback((updatedInfo: Partial<User>) => {
    if (!user) return;
    
    // Update user in context state
    const updatedUser = { ...user, ...updatedInfo };
    setUser(updatedUser);
    
    // Update user in the mock database
    const userIndex = mockUsers.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
        mockUsers[userIndex] = { ...mockUsers[userIndex], ...updatedInfo };
    }
  }, [user]);

  const isAuthenticated = useMemo(() => user !== null, [user]);
  const isAdmin = useMemo(() => user?.mobile === ADMIN_MOBILE, [user]);

  const value = useMemo(() => ({
    isAuthenticated,
    user,
    isAdmin,
    login,
    logout,
    updateUser,
  }), [isAuthenticated, user, isAdmin, login, logout, updateUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};