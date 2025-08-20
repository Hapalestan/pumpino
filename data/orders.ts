import type { Order } from '../types.ts';
import { mockProducts } from './products.ts';

export const mockOrders: Order[] = [
  // Order for user 09123456789
  {
    id: 'ord-1702646400000', 
    userMobile: '09123456789',
    items: [
      {
        ...mockProducts[3], // ست کنترل فشار
        quantity: 1,
        costOfGoods: 380000 * 1,
        // to satisfy OrderItem type
        id: mockProducts[3].id, name: mockProducts[3].name, category: mockProducts[3].category, price: mockProducts[3].price, imageUrl: mockProducts[3].imageUrl, description: mockProducts[3].description, productCode: mockProducts[3].productCode, specs: mockProducts[3].specs, stock: mockProducts[3].stock, averagePurchasePrice: mockProducts[3].averagePurchasePrice, originality: mockProducts[3].originality, priceHistory: mockProducts[3].priceHistory
      },
      {
        ...mockProducts[1], // مکانیکال سیل
        quantity: 2,
        costOfGoods: 210000 * 2,
         // to satisfy OrderItem type
        id: mockProducts[1].id, name: mockProducts[1].name, category: mockProducts[1].category, price: mockProducts[1].price, imageUrl: mockProducts[1].imageUrl, description: mockProducts[1].description, productCode: mockProducts[1].productCode, specs: mockProducts[1].specs, stock: mockProducts[1].stock, averagePurchasePrice: mockProducts[1].averagePurchasePrice, originality: mockProducts[1].originality, priceHistory: mockProducts[1].priceHistory
      }
    ],
    total: 450000 + (2 * 250000), // 950000
    discount: 0,
    finalTotal: 950000,
    totalCostOfGoods: 380000 + (2 * 210000), // 800000
    shippingInfo: {
      name: 'رضا محمدی',
      address: 'اصفهان، خیابان چهارباغ، کوچه بنفشه، پلاک ۲۲',
      mobile: '09123456789',
    },
    shippingMethod: 'tipax',
    date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'delivered',
  },
  // Order for admin 09120000000
  {
    id: 'ord-1698844800000',
    userMobile: '09120000000',
    items: [
      {
        ...mockProducts[0], // پروانه پمپ آب
        quantity: 10,
        costOfGoods: 120000 * 10,
         // to satisfy OrderItem type
        id: mockProducts[0].id, name: mockProducts[0].name, category: mockProducts[0].category, price: mockProducts[0].price, imageUrl: mockProducts[0].imageUrl, description: mockProducts[0].description, productCode: mockProducts[0].productCode, specs: mockProducts[0].specs, stock: mockProducts[0].stock, averagePurchasePrice: mockProducts[0].averagePurchasePrice, originality: mockProducts[0].originality, priceHistory: mockProducts[0].priceHistory
      }
    ],
    total: 1500000,
    discount: 0,
    finalTotal: 1500000,
    totalCostOfGoods: 1200000,
    shippingInfo: {
      name: 'ادمین سیستم',
      address: 'تهران، خیابان آزادی، پلاک ۱',
      mobile: '09120000000',
    },
    shippingMethod: 'courier',
    date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'delivered',
  }
];
