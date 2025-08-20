import type { DiscountCoupon } from '../types.ts';

export const mockDiscounts: DiscountCoupon[] = [
  {
    id: 'D-1',
    code: 'WELCOME10',
    percentage: 10,
    expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    isUsed: false,
  },
  {
    id: 'D-2',
    code: 'REZA-SPECIAL',
    percentage: 15,
    expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
    assignedUserMobile: '09123456789',
    isUsed: false,
  },
  {
    id: 'D-3',
    code: 'EXPIRED',
    percentage: 20,
    expiryDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    isUsed: true,
    assignedUserMobile: '09120000000',
  }
];
