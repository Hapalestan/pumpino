import React, { useState, useMemo } from 'react';
import type { Product } from '../../types.ts';
import { useNotification } from '../../context/NotificationContext.tsx';
import SearchIcon from '../icons/SearchIcon.tsx';
import CheckCircleIcon from '../icons/CheckCircleIcon.tsx';

interface QuickPricingViewProps {
  products: Product[];
  onUpdateProduct: (product: Product) => void;
}

const QuickPricingView: React.FC<QuickPricingViewProps> = ({ products, onUpdateProduct }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editedProducts, setEditedProducts] = useState<Map<number, Partial<Product>>>(new Map());
  const { addNotification } = useNotification();

  const filteredProducts = useMemo(() => {
    if (!searchTerm.trim()) return products;
    return products.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.productCode.includes(searchTerm)
    );
  }, [products, searchTerm]);

  const handleInputChange = (productId: number, field: 'stock' | 'price' | 'discountPercent', value: string) => {
    const currentChanges = editedProducts.get(productId) || {};
    const numericValue = parseFloat(value);
    
    if (isNaN(numericValue) || numericValue < 0) return;

    setEditedProducts(new Map(editedProducts).set(productId, {
        ...currentChanges,
        [field]: numericValue
    }));
  };

  const handleSave = (productId: number) => {
    const originalProduct = products.find(p => p.id === productId);
    const changes = editedProducts.get(productId);
    if (!originalProduct || !changes) return;

    onUpdateProduct({ ...originalProduct, ...changes });

    const newEdited = new Map(editedProducts);
    newEdited.delete(productId);
    setEditedProducts(newEdited);
    addNotification(`محصول "${originalProduct.name}" به‌روزرسانی شد.`, 'success');
  };

  const handleSaveAll = () => {
    let count = 0;
    editedProducts.forEach((changes, productId) => {
      const originalProduct = products.find(p => p.id === productId);
      if (originalProduct) {
        onUpdateProduct({ ...originalProduct, ...changes });
        count++;
      }
    });
    setEditedProducts(new Map());
    if (count > 0) {
      addNotification(`${count} محصول با موفقیت به‌روزرسانی شدند.`, 'success');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
        <h2 className="text-xl font-bold">مدیریت سریع قیمت‌ها و موجودی</h2>
        <div className="relative">
          <input 
              type="text"
              placeholder="جستجوی محصول..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64 p-2 ps-10 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white"
          />
          <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
              <SearchIcon className="w-5 h-5 text-gray-400" />
          </div>
        </div>
        <button 
          onClick={handleSaveAll}
          disabled={editedProducts.size === 0}
          className="bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          ذخیره همه تغییرات ({editedProducts.size})
        </button>
      </div>

      <div className="overflow-x-auto border rounded-lg">
        <table className="w-full text-sm text-right bg-white">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 font-semibold text-gray-600">کالا</th>
              <th className="p-3 font-semibold text-gray-600">موجودی</th>
              <th className="p-3 font-semibold text-gray-600">قیمت (تومان)</th>
              <th className="p-3 font-semibold text-gray-600">تخفیف (%)</th>
              <th className="p-3 font-semibold text-gray-600">قیمت نهایی</th>
              <th className="p-3 font-semibold text-gray-600"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredProducts.map(product => {
              const changes = editedProducts.get(product.id) || {};
              const displayProduct = { ...product, ...changes };
              const hasChanged = editedProducts.has(product.id);
              const finalPrice = (displayProduct.price || 0) * (1 - ((displayProduct.discountPercent || 0) / 100));

              return (
                <tr key={product.id} className={`${hasChanged ? 'bg-yellow-50' : 'hover:bg-gray-50'}`}>
                  <td className="p-2 w-1/3">
                    <div className="flex items-center gap-x-3">
                      <img src={product.imageUrl} alt={product.name} className="w-12 h-12 object-cover rounded-md" />
                      <div>
                        <div className="font-semibold text-gray-800">{product.name}</div>
                        <div className="text-xs text-gray-500 font-mono">{product.productCode}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-2"><input type="number" value={displayProduct.stock} onChange={e => handleInputChange(product.id, 'stock', e.target.value)} className="w-20 p-1.5 border rounded-md" /></td>
                  <td className="p-2"><input type="number" step="1000" value={displayProduct.price} onChange={e => handleInputChange(product.id, 'price', e.target.value)} className="w-32 p-1.5 border rounded-md" /></td>
                  <td className="p-2"><input type="number" min="0" max="100" value={displayProduct.discountPercent || 0} onChange={e => handleInputChange(product.id, 'discountPercent', e.target.value)} className="w-20 p-1.5 border rounded-md" /></td>
                  <td className="p-2 font-bold text-blue-600">{Math.round(finalPrice).toLocaleString('fa-IR')}</td>
                  <td className="p-2 text-center">
                    <button 
                      onClick={() => handleSave(product.id)} 
                      disabled={!hasChanged}
                      className="p-2 text-green-600 rounded-full hover:bg-green-100 disabled:text-gray-300 disabled:hover:bg-transparent"
                      title="ذخیره تغییرات"
                    >
                      <CheckCircleIcon className="w-6 h-6" />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default QuickPricingView;
