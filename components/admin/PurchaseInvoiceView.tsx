

import React, { useState, useMemo, useEffect } from 'react';
import type { Product, PurchaseInvoice, PurchaseInvoiceItem } from '../../types.ts';
import { usePurchaseInvoice } from '../../context/PurchaseInvoiceContext.tsx';
import EditIcon from '../icons/EditIcon.tsx';
import PlusIcon from '../icons/PlusIcon.tsx';
import TrashIcon from '../icons/TrashIcon.tsx';
import SearchIcon from '../icons/SearchIcon.tsx';
import CloseIcon from '../icons/CloseIcon.tsx';

interface PurchaseInvoiceViewProps {
  products: Product[];
  onStockUpdate: (items: PurchaseInvoiceItem[]) => void;
  onAddProduct: (newProductData: Omit<Product, 'id' | 'priceHistory' | 'averagePurchasePrice'>) => Product;
}

const PurchaseInvoiceView: React.FC<PurchaseInvoiceViewProps> = ({ products, onStockUpdate, onAddProduct }) => {
  const { invoices, addInvoice, updateInvoice } = usePurchaseInvoice();
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingInvoice, setEditingInvoice] = useState<PurchaseInvoice | null>(null);

  const handleCreateNew = () => {
    setEditingInvoice(null);
    setView('form');
  };

  const handleEdit = (invoice: PurchaseInvoice) => {
    setEditingInvoice(invoice);
    setView('form');
  };

  const handleBackToList = () => {
    setView('list');
    setEditingInvoice(null);
  };
  
  const handleSave = (invoiceData: Omit<PurchaseInvoice, 'id' | 'date' | 'total' | 'subtotal'>, originalItems: PurchaseInvoiceItem[]) => {
    if (editingInvoice) {
      // For stock updates, we need to calculate the difference
      const stockUpdates: PurchaseInvoiceItem[] = [];
      invoiceData.items.forEach(newItem => {
        const oldItem = originalItems.find(i => i.productId === newItem.productId);
        const quantityDiff = newItem.quantity - (oldItem?.quantity || 0);
        if (quantityDiff !== 0) {
            stockUpdates.push({ ...newItem, quantity: quantityDiff });
        }
      });
      originalItems.forEach(oldItem => {
          if (!invoiceData.items.find(i => i.productId === oldItem.productId)) {
              stockUpdates.push({ ...oldItem, quantity: -oldItem.quantity }); // Item was removed
          }
      });

      updateInvoice(editingInvoice.id, invoiceData);
      if(stockUpdates.length > 0) onStockUpdate(stockUpdates);
    } else {
      addInvoice(invoiceData);
      onStockUpdate(invoiceData.items);
    }
    setView('list');
    setEditingInvoice(null);
  };

  if (view === 'form') {
    return <InvoiceForm invoice={editingInvoice} products={products} onSave={handleSave} onCancel={handleBackToList} onAddProduct={onAddProduct} />;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">لیست فاکتورهای خرید</h2>
        <button onClick={handleCreateNew} className="flex items-center bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">
          <PlusIcon className="w-5 h-5 me-2" />
          <span>ایجاد فاکتور جدید</span>
        </button>
      </div>
      <div className="space-y-3">
        {invoices.map(invoice => (
          <div key={invoice.id} className="p-4 bg-gray-50 rounded-lg border hover:border-gray-300">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-bold text-gray-800">شماره فاکتور: <span className="font-mono">{invoice.id}</span></p>
                <p className="text-sm text-gray-500">تاریخ: {new Date(invoice.date).toLocaleDateString('fa-IR')}</p>
                <p className="mt-2 font-semibold text-blue-600">مبلغ نهایی: {invoice.total.toLocaleString('fa-IR')} تومان</p>
              </div>
              <div>
                <button onClick={() => handleEdit(invoice)} className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors" title="ویرایش فاکتور">
                    <EditIcon className="w-5 h-5"/>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Add Product Modal ---
const AddProductModal: React.FC<{
  onClose: () => void;
  onSave: (productData: Omit<Product, 'id' | 'priceHistory' | 'averagePurchasePrice'>) => void;
}> = ({ onClose, onSave }) => {
    const initialData = {
        name: '', category: 'قطعات اصلی', price: 0, stock: 0, originality: 'original' as 'original' | 'copy',
        description: '', productCode: '', specs: [], imageUrl: ''
    };
    const [formData, setFormData] = useState(initialData);
    const allCategories = ['قطعات اصلی', 'آب بندی', 'قطعات الکتریکی', 'تجهیزات جانبی'];

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const priceNum = Number(formData.price);
        const stockNum = Number(formData.stock);
        if (!formData.name.trim() || !formData.category.trim() || isNaN(priceNum) || priceNum <= 0 || isNaN(stockNum) || stockNum < 0) {
            alert('لطفا فیلدهای نام، دسته‌بندی، قیمت و موجودی را به درستی وارد کنید.');
            return;
        }

        const categoryPrefixes: Record<string, string> = { 'قطعات اصلی': '101', 'آب بندی': '202', 'قطعات الکتریکی': '303', 'تجهیزات جانبی': '404' };
        const prefix = categoryPrefixes[formData.category] || '999';
        const randomPart = Math.floor(1000 + Math.random() * 9000).toString();
        const productCode = `${prefix}${randomPart}`;
        const imageUrl = `https://picsum.photos/seed/${formData.name.replace(/\s/g, '')}/400/400`;

        onSave({ ...formData, price: priceNum, stock: stockNum, productCode, imageUrl, specs: [] });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-[60] flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg p-6 relative animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-3 end-3 text-gray-500 hover:text-gray-800 p-1 rounded-full" aria-label="بستن"><CloseIcon className="w-6 h-6" /></button>
                <h2 className="text-xl font-bold text-gray-800 mb-4">افزودن سریع محصول جدید</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">نام محصول</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm bg-white" required autoFocus />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">قیمت فروش (تومان)</label>
                            <input type="number" name="price" value={formData.price} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm bg-white" required />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">موجودی اولیه</label>
                            <input type="number" name="stock" value={formData.stock} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm bg-white" required />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">دسته‌بندی</label>
                        <select name="category" value={formData.category} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm bg-white">
                            {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">اصالت کالا</label>
                        <div className="flex items-center space-s-4">
                            <label className="flex items-center"><input type="radio" name="originality" value="original" checked={formData.originality === 'original'} onChange={handleChange} className="w-4 h-4 text-blue-600" /> <span className="ms-2">اصلی</span></label>
                            <label className="flex items-center"><input type="radio" name="originality" value="copy" checked={formData.originality === 'copy'} onChange={handleChange} className="w-4 h-4 text-blue-600" /> <span className="ms-2">کپی</span></label>
                        </div>
                    </div>
                     <div className="flex justify-end gap-x-3 pt-4 border-t">
                        <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 font-semibold px-4 py-2 rounded-md hover:bg-gray-300">لغو</button>
                        <button type="submit" className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-blue-700">ذخیره و افزودن</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// --- Invoice Form Component ---

const initialInvoiceState = { items: [], notes: '', shippingCost: 0 };

const InvoiceForm: React.FC<{
  invoice: PurchaseInvoice | null;
  products: Product[];
  onSave: (invoiceData: Omit<PurchaseInvoice, 'id' | 'date' | 'total' | 'subtotal'>, originalItems: PurchaseInvoiceItem[]) => void;
  onCancel: () => void;
  onAddProduct: (newProductData: Omit<Product, 'id' | 'priceHistory' | 'averagePurchasePrice'>) => Product;
}> = ({ invoice, products, onSave, onCancel, onAddProduct }) => {
  const [invoiceData, setInvoiceData] = useState(initialInvoiceState);
  const [originalItems, setOriginalItems] = useState<PurchaseInvoiceItem[]>([]);
  const [isAddProductModalOpen, setAddProductModalOpen] = useState(false);

  useEffect(() => {
    if (invoice) {
      setInvoiceData({ items: invoice.items, notes: invoice.notes || '', shippingCost: invoice.shippingCost || 0 });
      setOriginalItems(invoice.items);
    } else {
      setInvoiceData(initialInvoiceState);
      setOriginalItems([]);
    }
  }, [invoice]);

  const handleAddItem = (product: Product) => {
    if (invoiceData.items.some(item => item.productId === product.id)) return;
    const newItem: PurchaseInvoiceItem = {
      productId: product.id,
      name: product.name,
      quantity: 1,
      unit: 'عدد',
      purchasePrice: product.averagePurchasePrice > 0 ? product.averagePurchasePrice : product.price * 0.8,
      discount: 0,
    };
    setInvoiceData(prev => ({...prev, items: [...prev.items, newItem]}));
  };
  
  const handleItemChange = (productId: number, field: 'quantity' | 'purchasePrice' | 'unit' | 'discount', value: string) => {
      if (field === 'unit') {
        setInvoiceData(prev => ({
          ...prev,
          items: prev.items.map(item => item.productId === productId ? {...item, unit: value} : item)
        }));
        return;
      }

      const numValue = Number(value);
      if(isNaN(numValue) || numValue < 0) return;

      setInvoiceData(prev => ({
          ...prev,
          items: prev.items.map(item => item.productId === productId ? {...item, [field]: numValue} : item)
      }));
  };
  
  const handleRemoveItem = (productId: number) => {
    setInvoiceData(prev => ({
        ...prev,
        items: prev.items.filter(item => item.productId !== productId)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if(invoiceData.items.length === 0) {
          alert('لطفا حداقل یک کالا به فاکتور اضافه کنید.');
          return;
      }
      onSave(invoiceData, originalItems);
  };
  
  const subtotal = useMemo(() => {
      return invoiceData.items.reduce((sum, item) => sum + (item.quantity * item.purchasePrice) - (item.discount || 0), 0);
  }, [invoiceData.items]);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h2 className="text-xl font-bold">{invoice ? 'ویرایش فاکتور خرید' : 'ایجاد فاکتور خرید جدید'}</h2>
      
      {/* Add Product Section */}
      <div className="bg-gray-50 p-4 rounded-lg border">
          <h3 className="font-semibold mb-2">افزودن کالا به فاکتور</h3>
          <div className="flex items-stretch gap-x-2">
            <div className="flex-grow">
              <ProductSearch products={products} onProductSelect={handleAddItem} />
            </div>
            <button type="button" onClick={() => setAddProductModalOpen(true)} className="flex-shrink-0 bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 transition-colors flex items-center">
                <PlusIcon className="w-5 h-5 me-2" />
                <span>محصول جدید</span>
            </button>
          </div>
      </div>

      {/* Items List */}
      <div className="space-y-3">
        <h3 className="font-semibold">اقلام فاکتور</h3>
        {invoiceData.items.length === 0 ? (
            <p className="text-gray-500 text-center py-4">هنوز کالایی اضافه نشده است.</p>
        ) : (
            invoiceData.items.map(item => (
                <div key={item.productId} className="p-3 bg-white border rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                        <p className="font-semibold text-gray-800">{item.name}</p>
                        <button type="button" onClick={() => handleRemoveItem(item.productId)} className="p-2 text-red-500 hover:bg-red-50 rounded-full" aria-label="حذف کالا">
                            <TrashIcon className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div>
                            <label className="text-xs text-gray-500">تعداد</label>
                            <input type="number" value={item.quantity} onChange={e => handleItemChange(item.productId, 'quantity', e.target.value)} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white p-2" />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500">واحد</label>
                            <input type="text" value={item.unit} onChange={e => handleItemChange(item.productId, 'unit', e.target.value)} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white p-2" />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500">قیمت خرید (تومان)</label>
                            <input type="number" value={item.purchasePrice} onChange={e => handleItemChange(item.productId, 'purchasePrice', e.target.value)} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white p-2" />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500">تخفیف (تومان)</label>
                            <input type="number" value={item.discount} onChange={e => handleItemChange(item.productId, 'discount', e.target.value)} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white p-2" />
                        </div>
                    </div>
                </div>
            ))
        )}
      </div>

      {/* Notes and Total */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">یادداشت</label>
            <textarea id="notes" value={invoiceData.notes} onChange={e => setInvoiceData(prev => ({...prev, notes: e.target.value}))} rows={3} className="w-full border-gray-300 rounded-md shadow-sm bg-white p-2"></textarea>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg space-y-3">
              <div className="flex justify-between items-center">
                  <span className="text-base font-medium text-gray-700">جمع اقلام:</span>
                  <span className="text-lg font-semibold text-gray-800">{subtotal.toLocaleString('fa-IR')} تومان</span>
              </div>
              <div className="flex justify-between items-center">
                  <label htmlFor="shippingCost" className="text-base font-medium text-gray-700">هزینه حمل:</label>
                  <input 
                      type="number"
                      id="shippingCost"
                      value={invoiceData.shippingCost}
                      onChange={e => setInvoiceData(prev => ({...prev, shippingCost: Number(e.target.value)}))}
                      className="w-32 p-1.5 border border-gray-300 rounded-md text-left bg-white"
                      dir="ltr"
                  />
              </div>
              <div className="border-t border-blue-200 pt-3 flex justify-between items-center">
                  <span className="text-xl font-bold text-blue-800">جمع کل فاکتور:</span>
                  <span className="text-2xl font-bold text-blue-600">{(subtotal + invoiceData.shippingCost).toLocaleString('fa-IR')} تومان</span>
              </div>
          </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-x-4 pt-4 border-t">
        <button type="submit" className="flex-grow bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700">
          ذخیره فاکتور
        </button>
        <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-700 font-bold py-3 px-4 rounded-lg hover:bg-gray-300">
          لغو
        </button>
      </div>

      {isAddProductModalOpen && (
        <AddProductModal 
            onClose={() => setAddProductModalOpen(false)}
            onSave={(newProductData) => {
                const newProduct = onAddProduct(newProductData);
                setAddProductModalOpen(false);
                if(newProduct) {
                    handleAddItem(newProduct);
                }
            }}
        />
      )}
    </form>
  );
};

// --- Product Search Component ---

const ProductSearch: React.FC<{
  products: Product[];
  onProductSelect: (product: Product) => void;
}> = ({ products, onProductSelect }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<Product[]>([]);
    
    useEffect(() => {
        if(query.trim() === '') {
            setResults([]);
            return;
        }
        setResults(products.filter(p => p.name.toLowerCase().includes(query.toLowerCase())).slice(0, 5));
    }, [query, products]);

    const handleSelect = (product: Product) => {
        onProductSelect(product);
        setQuery('');
    };

    return (
        <div className="relative">
            <div className="relative">
                <input 
                    type="text" 
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="جستجوی نام محصول..."
                    className="w-full p-2 ps-10 border-gray-300 rounded-md shadow-sm bg-white"
                />
                 <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
                    <SearchIcon className="w-5 h-5 text-gray-400" />
                </div>
            </div>
            {results.length > 0 && (
                <ul className="absolute top-full mt-1 w-full bg-white rounded-md shadow-lg border z-10 max-h-60 overflow-y-auto">
                    {results.map(product => (
                        <li key={product.id} onClick={() => handleSelect(product)} className="p-3 hover:bg-gray-100 cursor-pointer border-b last:border-0">
                            {product.name}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default PurchaseInvoiceView;