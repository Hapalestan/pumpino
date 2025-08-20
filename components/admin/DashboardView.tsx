import React, { useState, useMemo } from 'react';
import type { Product, Order, PurchaseInvoice, User } from '../../types.ts';
import { useExpenses } from '../../context/ExpensesContext.tsx';
import DollarSignIcon from '../icons/DollarSignIcon.tsx';
import PackageIcon from '../icons/PackageIcon.tsx';
import TrendingUpIcon from '../icons/TrendingUpIcon.tsx';
import TrendingDownIcon from '../icons/TrendingDownIcon.tsx';
import UsersIcon from '../icons/UsersIcon.tsx';


interface DashboardViewProps {
  products: Product[];
  orders: Order[];
  purchaseInvoices: PurchaseInvoice[];
  users: User[];
}

type FilterPeriod = 'all' | '30days' | '7days';

const DashboardView: React.FC<DashboardViewProps> = ({ products, orders, purchaseInvoices, users }) => {
  const [filter, setFilter] = useState<FilterPeriod>('all');
  const { expenses } = useExpenses();

  const { filteredOrders, filteredExpenses } = useMemo(() => {
    if (filter === 'all') return { filteredOrders: orders, filteredExpenses: expenses };
    const now = new Date();
    const daysToSubtract = filter === '30days' ? 30 : 7;
    const cutoffDate = new Date(new Date().setDate(now.getDate() - daysToSubtract));
    
    const fOrders = orders.filter(order => new Date(order.date) >= cutoffDate);
    const fExpenses = expenses.filter(expense => new Date(expense.date) >= cutoffDate);

    return { filteredOrders: fOrders, filteredExpenses: fExpenses };
  }, [orders, expenses, filter]);

  const { totalCustomerDebt, totalCustomerCredit } = useMemo(() => {
    let customerDebt = 0;
    let customerCredit = 0;

    users.forEach(user => {
      const userOrders = orders.filter(o => o.userMobile === user.mobile);
      
      const transactionsValue = user.transactions.reduce((acc, t) => {
        return acc + (t.type === 'deposit' ? t.amount : -t.amount);
      }, 0);
      
      const ordersValue = userOrders.reduce((acc, o) => acc - o.finalTotal, 0);
      
      const balance = transactionsValue + ordersValue;
      
      if (balance < 0) {
        customerDebt += Math.abs(balance);
      } else if (balance > 0) {
        customerCredit += balance;
      }
    });

    return { totalCustomerDebt: customerDebt, totalCustomerCredit: customerCredit };
  }, [users, orders]);

  const stats = useMemo(() => {
    const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.finalTotal, 0);
    const totalCostOfGoods = filteredOrders.reduce((sum, order) => sum + order.totalCostOfGoods, 0);
    const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const grossProfit = totalRevenue - totalCostOfGoods;
    const netProfit = grossProfit - totalExpenses;
    const grossMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
    const salesCount = filteredOrders.length;
    return { totalRevenue, totalCostOfGoods, grossProfit, netProfit, totalExpenses, grossMargin, salesCount };
  }, [filteredOrders, filteredExpenses]);

  const inventoryValue = useMemo(() => {
    return products.reduce((sum, product) => sum + (product.stock * product.averagePurchasePrice), 0);
  }, [products]);

  const analyticalData = useMemo(() => {
    const productSales: { [key: number]: { name: string; revenue: number; quantity: number; cost: number; profit: number } } = {};

    filteredOrders.forEach(order => {
        order.items.forEach(item => {
            if (!productSales[item.id]) {
                productSales[item.id] = { name: item.name, revenue: 0, quantity: 0, cost: 0, profit: 0 };
            }
            productSales[item.id].revenue += item.price * item.quantity;
            productSales[item.id].quantity += item.quantity;
            productSales[item.id].cost += item.costOfGoods;
            productSales[item.id].profit += (item.price * item.quantity) - item.costOfGoods;
        });
    });

    const salesArray = Object.values(productSales);
    const bestSelling = [...salesArray].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
    const mostProfitable = [...salesArray].sort((a, b) => b.profit - a.profit).slice(0, 5);

    return { bestSelling, mostProfitable };
  }, [filteredOrders]);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">داشبورد مدیریتی</h2>
        <div className="flex space-s-2 bg-gray-100 p-1 rounded-lg">
          <FilterButton label="۷ روز اخیر" period="7days" active={filter} setFilter={setFilter} />
          <FilterButton label="۳۰ روز اخیر" period="30days" active={filter} setFilter={setFilter} />
          <FilterButton label="کل دوره" period="all" active={filter} setFilter={setFilter} />
        </div>
      </div>
      
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="درآمد فروش" value={stats.totalRevenue.toLocaleString('fa-IR')} unit="تومان" icon={<TrendingUpIcon />} color="green" />
        <StatCard title="سود خالص" value={stats.netProfit.toLocaleString('fa-IR')} unit="تومان" icon={<DollarSignIcon />} color="indigo" isMain />
        <StatCard title="بدهی مشتریان" value={totalCustomerDebt.toLocaleString('fa-IR')} unit="تومان" icon={<UsersIcon />} color="red" />
        <StatCard title="بستانکاری مشتریان" value={totalCustomerCredit.toLocaleString('fa-IR')} unit="تومان" icon={<UsersIcon />} color="blue" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-bold mb-4">روند فروش (۱۲ ماه اخیر)</h3>
            <SalesChart orders={orders} />
        </div>
        <div className="space-y-6">
            <div className="bg-white p-4 rounded-lg shadow-md">
                <h3 className="text-lg font-bold mb-3">ارزش موجودی انبار</h3>
                <p className="text-3xl font-bold text-blue-600">{inventoryValue.toLocaleString('fa-IR')}</p>
                <p className="text-sm text-gray-500">بر اساس قیمت تمام شده میانگین</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-md">
                 <h3 className="text-lg font-bold mb-3">سودآورترین محصولات</h3>
                 <AnalyticsTable data={analyticalData.mostProfitable} valueKey="profit" />
            </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-bold mb-3">پرفروش‌ترین محصولات (بر اساس درآمد)</h3>
        <AnalyticsTable data={analyticalData.bestSelling} valueKey="revenue" />
      </div>

    </div>
  );
};

const FilterButton: React.FC<{ label: string; period: FilterPeriod; active: FilterPeriod; setFilter: (p: FilterPeriod) => void; }> = 
({ label, period, active, setFilter }) => (
    <button 
        onClick={() => setFilter(period)}
        className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors ${active === period ? 'bg-white text-blue-600 shadow' : 'text-gray-600 hover:bg-gray-200'}`}
    >
        {label}
    </button>
);

const StatCard: React.FC<{ title: string; value: string; unit?: string; icon: React.ReactElement<{ className?: string }>; color: string; isMain?: boolean; }> = 
({ title, value, unit, icon, color, isMain = false }) => {
    const colorStyles = {
        green: { bg: 'bg-green-50', text: 'text-green-600', icon: 'text-green-500', border: 'border-green-500' },
        red: { bg: 'bg-red-50', text: 'text-red-600', icon: 'text-red-500', border: 'border-red-500' },
        blue: { bg: 'bg-blue-50', text: 'text-blue-600', icon: 'text-blue-500', border: 'border-blue-500' },
        indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', icon: 'text-indigo-500', border: 'border-indigo-500' },
        orange: { bg: 'bg-orange-50', text: 'text-orange-600', icon: 'text-orange-500', border: 'border-orange-500' },
        teal: { bg: 'bg-teal-50', text: 'text-teal-600', icon: 'text-teal-500', border: 'border-teal-500' },
    };
    const c = colorStyles[color as keyof typeof colorStyles] || colorStyles.blue;

    return (
        <div className={`p-5 rounded-lg shadow-md flex items-start space-s-4 ${isMain ? `bg-indigo-600 text-white` : `bg-white border-s-4 ${c.border}`}`}>
            <div className={`p-3 rounded-full ${isMain ? 'bg-white/20' : c.bg}`}>
                {React.cloneElement(icon, { className: `w-6 h-6 ${isMain ? 'text-white' : c.icon}` })}
            </div>
            <div>
                <p className={`text-sm font-medium ${isMain ? 'text-indigo-200' : 'text-gray-500'}`}>{title}</p>
                <p className={`font-bold ${isMain ? 'text-3xl text-white' : `text-2xl ${c.text}`}`}>{value} <span className="text-base font-medium">{unit}</span></p>
            </div>
        </div>
    );
};

const SalesChart: React.FC<{orders: Order[]}> = ({ orders }) => {
    const monthlySales = useMemo(() => {
        const salesByMonth: { [key: string]: number } = {};
        const monthLabels: string[] = [];
        
        const today = new Date();
        for (let i = 11; i >= 0; i--) {
            const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            const monthName = new Intl.DateTimeFormat('fa-IR', { month: 'short' }).format(date);
            salesByMonth[monthKey] = 0;
            if(!monthLabels.includes(monthName)) monthLabels.push(monthName);
        }

        orders.forEach(order => {
            const orderDate = new Date(order.date);
            const monthKey = `${orderDate.getFullYear()}-${String(orderDate.getMonth() + 1).padStart(2, '0')}`;
            if (monthKey in salesByMonth) {
                salesByMonth[monthKey] += order.finalTotal;
            }
        });

        const dataPoints = Object.values(salesByMonth);
        const maxSale = Math.max(...dataPoints);

        return { labels: monthLabels.slice(-12), data: dataPoints.slice(-12), maxSale: maxSale > 0 ? maxSale : 1 };
    }, [orders]);

    return (
        <div className="w-full h-64 flex items-end justify-around space-s-2 pt-4 border-t border-gray-200">
            {monthlySales.data.map((value, index) => (
                <div key={index} className="flex-1 flex flex-col items-center justify-end h-full group">
                    <div className="relative w-full h-full flex items-end justify-center">
                        <div 
                            className="w-3/4 max-w-md bg-blue-400 rounded-t-md hover:bg-blue-500 transition-colors"
                            style={{ height: `${(value / monthlySales.maxSale) * 100}%` }}
                        >
                           <div className="absolute -top-6 start-1/2 -translate-x-1/2 bg-gray-700 text-white text-xs px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                               {value.toLocaleString('fa-IR')}
                           </div>
                        </div>
                    </div>
                    <span className="text-xs text-gray-500 mt-2">{monthlySales.labels[index]}</span>
                </div>
            ))}
        </div>
    );
};

const AnalyticsTable: React.FC<{data: any[], valueKey: 'profit' | 'revenue'}> = ({ data, valueKey }) => (
     <ul className="space-y-2 text-sm">
        {data.map((item, index) => (
            <li key={index} className="flex justify-between items-center p-2 rounded-md hover:bg-gray-50">
                <span className="font-medium text-gray-700">{item.name}</span>
                <span className="font-semibold text-blue-600">{item[valueKey].toLocaleString('fa-IR')} تومان</span>
            </li>
        ))}
         {data.length === 0 && <p className="text-gray-500 text-center py-3">داده‌ای برای نمایش وجود ندارد.</p>}
    </ul>
);

export default DashboardView;