import React, { useState, useMemo } from 'react';
import type { User, Order, Transaction } from '../../types.ts';
import { useOrderHistory } from '../../context/OrderHistoryContext.tsx';
import { useCredit } from '../../context/CreditContext.tsx';
import OrderInvoiceModal from '../OrderInvoiceModal.tsx';

interface UserAccountDetailViewProps {
    user: User;
    onBack: () => void;
}

type StatementItem = {
    date: string;
    description: string;
    debit: number;
    credit: number;
    balance: number;
    relatedOrder?: Order;
};

const UserAccountDetailView: React.FC<UserAccountDetailViewProps> = ({ user, onBack }) => {
    const { orders } = useOrderHistory();
    const { addTransaction } = useCredit();
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [dateRange, setDateRange] = useState({ start: '', end: '' });

    const [newTx, setNewTx] = useState({
        type: 'deposit' as 'deposit' | 'payment',
        amount: '',
        notes: '',
        date: new Date().toISOString().split('T')[0],
    });
    
    const { openingBalance, periodItems, finalBalance } = useMemo(() => {
        const userOrders = orders.filter(o => o.userMobile === user.mobile);

        const combinedItems: { date: string; description: string; debit: number; credit: number; relatedOrder?: Order }[] = [
            ...user.transactions.map(tx => ({
                date: tx.date,
                description: tx.notes || (tx.type === 'deposit' ? 'واریز وجه' : 'برداشت/پرداخت'),
                debit: tx.type === 'payment' ? tx.amount : 0,
                credit: tx.type === 'deposit' ? tx.amount : 0,
            })),
            ...userOrders.map(order => ({
                date: order.date,
                description: `فاکتور فروش شماره ${order.id}`,
                debit: order.finalTotal,
                credit: 0,
                relatedOrder: order,
            }))
        ];
        
        combinedItems.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        const startDate = dateRange.start ? new Date(dateRange.start) : null;
        if (startDate) startDate.setHours(0, 0, 0, 0);

        const endDate = dateRange.end ? new Date(dateRange.end) : null;
        if (endDate) endDate.setHours(23, 59, 59, 999);
        
        const openingBal = startDate
            ? combinedItems
                .filter(item => new Date(item.date) < startDate)
                .reduce((balance, item) => balance + item.credit - item.debit, 0)
            : 0;

        const filteredItems = combinedItems.filter(item => {
            const itemDate = new Date(item.date);
            const afterStart = startDate ? itemDate >= startDate : true;
            const beforeEnd = endDate ? itemDate <= endDate : true;
            return afterStart && beforeEnd;
        });

        let runningBalance = openingBal;
        const itemsWithBalance = filteredItems.map(item => {
            runningBalance += item.credit - item.debit;
            return { ...item, balance: runningBalance };
        });

        const closingBalance = itemsWithBalance.length > 0 ? itemsWithBalance[itemsWithBalance.length - 1].balance : openingBal;

        return {
            openingBalance: openingBal,
            periodItems: itemsWithBalance.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
            finalBalance: closingBalance,
        };

    }, [user, orders, dateRange]);

    const handleTxChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setNewTx(prev => ({...prev, [e.target.name]: e.target.value }));
    };
    
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setDateRange(prev => ({...prev, [e.target.name]: e.target.value }));
    };

    const clearDateFilter = () => {
        setDateRange({ start: '', end: '' });
    };

    const handleTxSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const amount = Number(newTx.amount);
        if (!amount || amount <= 0) {
            alert('لطفا مبلغ معتبری وارد کنید.');
            return;
        }
        if (!newTx.date) {
            alert('لطفا تاریخ تراکنش را مشخص کنید.');
            return;
        }
        addTransaction(user.id, {
            type: newTx.type,
            amount,
            notes: newTx.notes,
            date: new Date(newTx.date).toISOString(),
        });
        setNewTx({ type: 'deposit', amount: '', notes: '', date: new Date().toISOString().split('T')[0] });
    };

    return (
        <>
            <div className="animate-fade-in">
                <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
                     <button onClick={onBack} className="text-blue-600 hover:text-blue-800 font-medium">&rarr; بازگشت به لیست حساب‌ها</button>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md border mb-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">{user.name}</h2>
                            <p className="text-gray-600">{user.mobile}</p>
                        </div>
                        <div className={`text-center p-3 rounded-lg ${finalBalance >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                            <p className="text-sm text-gray-500">مانده نهایی {dateRange.end ? `در تاریخ ${new Date(dateRange.end).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}`: ''}</p>
                            <p className={`text-2xl font-bold ${finalBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>{finalBalance.toLocaleString('fa-IR')} <span className="text-base">تومان</span></p>
                            <p className={`text-xs font-semibold ${finalBalance > 0 ? 'text-green-600' : finalBalance < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                                {finalBalance > 0 ? 'بستانکار' : finalBalance < 0 ? 'بدهکار' : 'حساب صفر'}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-4 rounded-lg shadow-sm border mb-6">
                    <h3 className="font-bold text-lg mb-3">فیلتر بر اساس تاریخ</h3>
                    <div className="flex flex-wrap items-end gap-4">
                        <div>
                            <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">از تاریخ</label>
                            <input type="date" id="startDate" name="start" value={dateRange.start} onChange={handleDateChange} className="w-full border-gray-300 rounded-md shadow-sm p-2 bg-white" />
                        </div>
                        <div>
                            <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">تا تاریخ</label>
                            <input type="date" id="endDate" name="end" value={dateRange.end} onChange={handleDateChange} className="w-full border-gray-300 rounded-md shadow-sm p-2 bg-white" />
                        </div>
                        <button onClick={clearDateFilter} className="bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300">پاک کردن فیلتر</button>
                    </div>
                </div>
                
                 <div className="bg-white p-4 rounded-lg shadow-sm border mb-6">
                     <h3 className="font-bold text-lg mb-3">ثبت تراکنش جدید</h3>
                     <form onSubmit={handleTxSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">نوع</label>
                            <select name="type" value={newTx.type} onChange={handleTxChange} className="w-full border-gray-300 rounded-md shadow-sm bg-white">
                                <option value="deposit">واریز وجه (بستانکار کردن)</option>
                                <option value="payment">پرداخت/برداشت (بدهکار کردن)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">مبلغ (تومان)</label>
                            <input type="number" name="amount" value={newTx.amount} onChange={handleTxChange} className="w-full border-gray-300 rounded-md shadow-sm bg-white" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">تاریخ تراکنش</label>
                            <div className="flex items-center gap-x-2">
                                <input 
                                    type="date" 
                                    name="date" 
                                    value={newTx.date} 
                                    onChange={handleTxChange} 
                                    className="w-full border-gray-300 rounded-md shadow-sm bg-white" 
                                    required 
                                />
                                {newTx.date && (
                                    <span className="text-sm text-gray-600 bg-gray-100 px-3 py-2 rounded-md whitespace-nowrap">
                                        {new Date(newTx.date).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="md:col-span-3">
                             <label className="block text-sm font-medium text-gray-700 mb-1">یادداشت (اختیاری)</label>
                            <textarea name="notes" value={newTx.notes} onChange={handleTxChange} rows={2} className="w-full border-gray-300 rounded-md shadow-sm bg-white"></textarea>
                        </div>
                        <div className="md:col-span-3">
                            <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700">ثبت تراکنش</button>
                        </div>
                     </form>
                 </div>
                 
                <div className="bg-white p-4 rounded-lg shadow-sm border mt-6">
                    <h3 className="font-bold text-lg mb-3">صورتحساب</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-right">
                            <thead className="bg-gray-100">
                                 <tr>
                                    <th className="p-3 font-semibold text-gray-600">تاریخ</th>
                                    <th className="p-3 font-semibold text-gray-600">شرح</th>
                                    <th className="p-3 font-semibold text-gray-600">بدهکار</th>
                                    <th className="p-3 font-semibold text-gray-600">بستانکار</th>
                                    <th className="p-3 font-semibold text-gray-600">مانده</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {dateRange.start && (
                                    <tr className="bg-gray-200 font-semibold text-gray-800">
                                        <td className="p-3 whitespace-nowrap">{new Date(dateRange.start).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}</td>
                                        <td className="p-3">مانده از قبل</td>
                                        <td className="p-3 font-mono">-</td>
                                        <td className="p-3 font-mono">-</td>
                                        <td className={`p-3 font-mono ${openingBalance >= 0 ? 'text-gray-800' : 'text-red-700'}`}>
                                            {openingBalance.toLocaleString('fa-IR')}
                                        </td>
                                    </tr>
                                )}
                                {periodItems.map((item, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="p-3 whitespace-nowrap">{new Date(item.date).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}</td>
                                        <td className="p-3">
                                            {item.description}
                                            {item.relatedOrder && (
                                                <button 
                                                    onClick={() => setSelectedOrder(item.relatedOrder!)}
                                                    className="text-xs text-blue-600 hover:underline ms-2"
                                                >
                                                    (مشاهده)
                                                </button>
                                            )}
                                        </td>
                                        <td className="p-3 text-red-600 font-mono">{item.debit > 0 ? item.debit.toLocaleString('fa-IR') : '-'}</td>
                                        <td className="p-3 text-green-600 font-mono">{item.credit > 0 ? item.credit.toLocaleString('fa-IR') : '-'}</td>
                                        <td className={`p-3 font-semibold font-mono ${item.balance >= 0 ? 'text-gray-800' : 'text-red-700'}`}>
                                            {item.balance.toLocaleString('fa-IR')}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                     {periodItems.length === 0 && !dateRange.start && <p className="text-center text-gray-500 py-4">گردش حسابی برای این کاربر ثبت نشده است.</p>}
                     {periodItems.length === 0 && dateRange.start && <p className="text-center text-gray-500 py-4">گردش حسابی در این بازه زمانی یافت نشد.</p>}
                </div>

            </div>
            <OrderInvoiceModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
        </>
    );
};

export default UserAccountDetailView;