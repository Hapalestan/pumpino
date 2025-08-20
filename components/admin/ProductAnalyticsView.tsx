import React, { useMemo, useState } from 'react';
import type { Product, Order } from '../../types.ts';
import SortIcon from '../icons/SortIcon.tsx';
import SearchIcon from '../icons/SearchIcon.tsx';

interface ProductAnalyticsViewProps {
  products: Product[];
  orders: Order[];
}

interface ProductStat {
  id: number;
  name: string;
  productCode: string;
  stock: number;
  inventoryValue: number;
  unitsSold: number;
  revenue: number;
  cogs: number;
  profit: number;
  margin: number;
}

type SortableKeys = keyof ProductStat;

const ProductAnalyticsView: React.FC<ProductAnalyticsViewProps> = ({ products, orders }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: SortableKeys; direction: 'asc' | 'desc' } | null>({ key: 'profit', direction: 'desc' });
  const [lowStockThreshold, setLowStockThreshold] = useState(5);

  const productStats = useMemo<ProductStat[]>(() => {
    return products.map(product => {
      const relatedOrderItems = orders.flatMap(order => order.items.filter(item => item.id === product.id));
      
      const unitsSold = relatedOrderItems.reduce((sum, item) => sum + item.quantity, 0);
      const revenue = relatedOrderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const cogs = relatedOrderItems.reduce((sum, item) => sum + item.costOfGoods, 0);
      const profit = revenue - cogs;
      const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
      const inventoryValue = product.stock * product.averagePurchasePrice;

      return {
        id: product.id,
        name: product.name,
        productCode: product.productCode,
        stock: product.stock,
        inventoryValue,
        unitsSold,
        revenue,
        cogs,
        profit,
        margin
      };
    });
  }, [products, orders]);

  const filteredAndSortedStats = useMemo(() => {
    let sortableItems = [...productStats];
    if (searchTerm) {
        sortableItems = sortableItems.filter(item =>
            item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.productCode.includes(searchTerm)
        );
    }
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [productStats, sortConfig, searchTerm]);
  
  const lowStockProducts = useMemo(() => {
    return products
      .filter(p => p.stock > 0 && p.stock <= lowStockThreshold)
      .sort((a, b) => a.stock - b.stock);
  }, [products, lowStockThreshold]);

  const requestSort = (key: SortableKeys) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };
  
  const TableHeader: React.FC<{ sortKey: SortableKeys; label: string }> = ({ sortKey, label }) => {
    const isSorted = sortConfig?.key === sortKey;
    return (
        <th className="p-3 font-semibold text-gray-600 cursor-pointer hover:bg-gray-200" onClick={() => requestSort(sortKey)}>
            <div className="flex items-center justify-start">
                <span>{label}</span>
                <SortIcon 
                    className={`w-4 h-4 ms-2 ${isSorted ? 'text-blue-600' : 'text-gray-400'}`}
                    direction={isSorted ? sortConfig.direction : 'none'}
                />
            </div>
        </th>
    );
  };

  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <h2 className="text-xl font-bold mb-4">آمار و تحلیل محصولات</h2>
        <div className="mb-4 relative">
            <input 
                type="text"
                placeholder="جستجوی محصول بر اساس نام یا کد..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full max-w-md p-2 ps-10 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white"
            />
            <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
                <SearchIcon className="w-5 h-5 text-gray-400" />
            </div>
        </div>
        <div className="overflow-x-auto border rounded-lg">
            <table className="w-full text-sm text-right bg-white">
            <thead className="bg-gray-100">
                <tr>
                <TableHeader sortKey="name" label="نام کالا" />
                <TableHeader sortKey="stock" label="موجودی" />
                <TableHeader sortKey="inventoryValue" label="ارزش موجودی" />
                <TableHeader sortKey="unitsSold" label="تعداد فروش" />
                <TableHeader sortKey="revenue" label="درآمد" />
                <TableHeader sortKey="cogs" label="بهای تمام شده" />
                <TableHeader sortKey="profit" label="سود ناخالص" />
                <TableHeader sortKey="margin" label="حاشیه سود" />
                </tr>
            </thead>
            <tbody className="divide-y">
                {filteredAndSortedStats.length > 0 ? filteredAndSortedStats.map(item => (
                    <tr key={item.id} className="hover:bg-gray-50">
                        <td className="p-3">
                            <div className="font-semibold text-gray-800">{item.name}</div>
                            <div className="text-xs text-gray-500 font-mono">{item.productCode}</div>
                        </td>
                        <td className={`p-3 font-semibold ${item.stock > 5 ? 'text-gray-800' : 'text-orange-600'}`}>
                            {item.stock}
                        </td>
                        <td className="p-3">{item.inventoryValue.toLocaleString('fa-IR')}</td>
                        <td className="p-3 font-semibold text-indigo-600">{item.unitsSold.toLocaleString('fa-IR')}</td>
                        <td className="p-3">{item.revenue.toLocaleString('fa-IR')}</td>
                        <td className="p-3">{item.cogs.toLocaleString('fa-IR')}</td>
                        <td className={`p-3 font-bold ${item.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {item.profit.toLocaleString('fa-IR')}
                        </td>
                        <td className={`p-3 font-semibold ${item.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {item.margin.toFixed(1)}%
                        </td>
                    </tr>
                )) : (
                    <tr>
                        <td colSpan={8} className="text-center p-6 text-gray-500">
                            هیچ محصولی مطابق با جستجوی شما یافت نشد.
                        </td>
                    </tr>
                )}
            </tbody>
            </table>
        </div>
      </div>
      
      <div className="mt-8">
        <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
            <h2 className="text-xl font-bold">محصولات رو به اتمام</h2>
            <div className="flex items-center gap-x-2">
                <label htmlFor="low-stock-threshold" className="text-sm font-medium text-gray-700">آستانه هشدار:</label>
                <input
                  id="low-stock-threshold"
                  type="number"
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(Math.max(0, Number(e.target.value)))}
                  className="w-20 p-1.5 border border-gray-300 rounded-md shadow-sm bg-white"
                />
            </div>
        </div>
        <div className="overflow-x-auto border rounded-lg">
            <table className="w-full text-sm text-right bg-white">
                <thead className="bg-gray-100">
                    <tr>
                        <th className="p-3 font-semibold text-gray-600">نام کالا</th>
                        <th className="p-3 font-semibold text-gray-600">کد کالا</th>
                        <th className="p-3 font-semibold text-gray-600 text-center">موجودی باقیمانده</th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {lowStockProducts.length > 0 ? lowStockProducts.map(product => (
                        <tr key={product.id} className="hover:bg-yellow-50">
                        <td className="p-3 font-semibold text-gray-800">{product.name}</td>
                        <td className="p-3 text-gray-600 font-mono">{product.productCode}</td>
                        <td className="p-3 font-bold text-orange-600 text-center">{product.stock}</td>
                        </tr>
                    )) : (
                        <tr>
                        <td colSpan={3} className="text-center p-6 text-gray-500">
                            هیچ محصولی با موجودی کم (بر اساس آستانه {lowStockThreshold} عدد) یافت نشد.
                        </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default ProductAnalyticsView;