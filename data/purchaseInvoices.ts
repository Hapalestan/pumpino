
import type { PurchaseInvoice } from '../types.ts';

export const mockPurchaseInvoices: PurchaseInvoice[] = [
  {
    id: 'PI-202401',
    date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    items: [
      { productId: 1, name: 'پروانه پمپ آب', quantity: 10, unit: 'عدد', purchasePrice: 120000, discount: 0 },
      { productId: 5, name: 'بلبرینگ شفت پمپ', quantity: 20, unit: 'عدد', purchasePrice: 95000, discount: 50000 },
    ],
    subtotal: (10 * 120000) + (20 * 95000) - 50000,
    shippingCost: 50000,
    total: (10 * 120000) + (20 * 95000) - 50000 + 50000,
    notes: 'خرید از تامین کننده اصلی',
  },
  {
    id: 'PI-202402',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    items: [
      { productId: 2, name: 'مکانیکال سیل', quantity: 5, unit: 'عدد', purchasePrice: 225000, discount: 25000 },
    ],
    subtotal: (5 * 225000) - 25000,
    shippingCost: 0,
    total: (5 * 225000) - 25000,
  },
];