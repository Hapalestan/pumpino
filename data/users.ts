

import type { User } from '../types.ts';

// This is mock data for demonstration. In a real app, this would come from a database.
export const mockUsers: User[] = [
  {
    id: 1,
    name: 'ادمین سیستم',
    mobile: '09120000000',
    address: 'تهران، خیابان آزادی، پلاک ۱',
    email: 'admin@pumpshop.com',
    invoices: [
      { id: 'inv-1001', items: [], total: 1500000, date: '2023-10-01' },
      { id: 'inv-1002', items: [], total: 280000, date: '2023-11-05' },
    ],
    transactions: [
      { id: 1, type: 'deposit', amount: 2000000, date: '2023-09-20' },
      { id: 2, type: 'payment', amount: 1500000, date: '2023-10-01' },
      { id: 3, type: 'payment', amount: 280000, date: '2023-11-05' },
    ],
    creditAccount: {
      availableCredit: 178000, // 10% of total invoices
      activeLoan: null,
      loanRequest: null,
    }
  },
  {
    id: 2,
    name: 'رضا محمدی',
    mobile: '09123456789',
    address: 'اصفهان، خیابان چهارباغ، کوچه بنفشه، پلاک ۲۲',
    email: 'reza.mohammadi@example.com',
    invoices: [
       { id: 'inv-2001', items: [], total: 850000, date: '2023-12-15' },
    ],
    transactions: [
      { id: 1, type: 'deposit', amount: 1000000, date: '2023-12-01' },
      { id: 2, type: 'payment', amount: 850000, date: '2023-12-15' },
    ],
    creditAccount: {
      availableCredit: 85000, // 10% of total invoices
      activeLoan: {
        id: 'loan-123',
        totalAmount: 50000,
        remainingAmount: 50000,
        issueDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        installments: [
          { amount: 16667, dueDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(), status: 'unpaid' },
          { amount: 16667, dueDate: new Date(Date.now() + 50 * 24 * 60 * 60 * 1000).toISOString(), status: 'unpaid' },
          { amount: 16666, dueDate: new Date(Date.now() + 80 * 24 * 60 * 60 * 1000).toISOString(), status: 'unpaid' },
        ]
      },
      loanRequest: null,
    }
  },
  {
    id: 3,
    name: 'سارا احمدی',
    mobile: '09351112233',
    address: 'شیراز، بلوار کریمخان زند',
    email: 'sara.ahmadi@example.com',
    invoices: [],
    transactions: [],
    creditAccount: {
      availableCredit: 50000,
      activeLoan: null,
      loanRequest: {
        id: `req-loan-${Date.now()}`,
        amount: 50000,
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      }
    }
  },
];