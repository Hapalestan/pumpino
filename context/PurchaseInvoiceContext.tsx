
import React, { createContext, useState, useContext, useMemo, useCallback } from 'react';
import type { PurchaseInvoice } from '../types.ts';
import { mockPurchaseInvoices } from '../data/purchaseInvoices.ts';
import { useNotification } from './NotificationContext.tsx';

interface PurchaseInvoiceContextType {
  invoices: PurchaseInvoice[];
  addInvoice: (invoice: Omit<PurchaseInvoice, 'id' | 'date' | 'total' | 'subtotal'>) => void;
  updateInvoice: (invoiceId: string, invoice: Omit<PurchaseInvoice, 'id' | 'date' | 'total' | 'subtotal'>) => void;
}

const PurchaseInvoiceContext = createContext<PurchaseInvoiceContextType | undefined>(undefined);

export const PurchaseInvoiceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [invoices, setInvoices] = useState<PurchaseInvoice[]>(mockPurchaseInvoices);
  const { addNotification } = useNotification();

  const addInvoice = useCallback((invoiceData: Omit<PurchaseInvoice, 'id' | 'date' | 'total' | 'subtotal'>) => {
    const subtotal = invoiceData.items.reduce((sum, item) => sum + (item.purchasePrice * item.quantity) - (item.discount || 0), 0);
    const total = subtotal + (invoiceData.shippingCost || 0);
    const newInvoice: PurchaseInvoice = {
      ...invoiceData,
      id: `PI-${Date.now()}`,
      date: new Date().toISOString(),
      subtotal,
      total,
    };
    setInvoices(prev => [newInvoice, ...prev]);
    addNotification('فاکتور خرید جدید با موفقیت ثبت شد.', 'success');
  }, [addNotification]);

  const updateInvoice = useCallback((invoiceId: string, invoiceData: Omit<PurchaseInvoice, 'id' | 'date' | 'total' | 'subtotal'>) => {
    const subtotal = invoiceData.items.reduce((sum, item) => sum + (item.purchasePrice * item.quantity) - (item.discount || 0), 0);
    const total = subtotal + (invoiceData.shippingCost || 0);
    setInvoices(prev => prev.map(inv => 
      inv.id === invoiceId 
      ? { ...inv, ...invoiceData, subtotal, total } 
      : inv
    ));
    addNotification(`فاکتور ${invoiceId} با موفقیت به‌روزرسانی شد.`, 'success');
  }, [addNotification]);
  
  const value = useMemo(() => ({
    invoices,
    addInvoice,
    updateInvoice,
  }), [invoices, addInvoice, updateInvoice]);

  return <PurchaseInvoiceContext.Provider value={value}>{children}</PurchaseInvoiceContext.Provider>;
};

export const usePurchaseInvoice = (): PurchaseInvoiceContextType => {
  const context = useContext(PurchaseInvoiceContext);
  if (context === undefined) {
    throw new Error('usePurchaseInvoice must be used within a PurchaseInvoiceProvider');
  }
  return context;
};