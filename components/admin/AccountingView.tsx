import React, { useMemo, useState } from 'react';
import type { User, Order } from '../../types.ts';
import SearchIcon from '../icons/SearchIcon.tsx';
import SortIcon from '../icons/SortIcon.tsx';
import DollarSignIcon from '../icons/DollarSignIcon.tsx';
import UsersIcon from '../icons/UsersIcon.tsx';
import FileTextIcon from '../icons/FileTextIcon.tsx';

interface AccountDetails extends User {
    balance: number;
    lastTransactionDate: string;
}

type SortableKeys = 'name' | 'balance' | 'lastTransactionDate';

interface AccountingViewProps {
    users: User[];
    orders: Order[];
    onSelectUser: (user: User) => void;
}

const AccountingView: React.FC<AccountingViewProps> = ({ users, orders, onSelectUser }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<'all' | 'debtor' | 'creditor'>('all');
    const [sortConfig, setSortConfig] = useState<{ key: SortableKeys; direction: 'asc' | 'desc' } | null>({ key: 'balance', direction: 'asc' });

    const accountsWithDetails = useMemo<AccountDetails[]>(() => {
        return users.map(user => {
            const userOrders = orders.filter(o => o.userMobile === user.mobile);
            
            const combinedItems: { date: string; debit: number; credit: number; }[] = [
                ...user.transactions.map(tx => ({
                    date: tx.date,
                    debit: tx.type === 'payment' ? tx.amount : 0,
                    credit: tx.type === 'deposit' ? tx.amount : 0,
                })),
                ...userOrders.map(order => ({
                    date: order.date,
                    debit: order.finalTotal,
                    credit: 0,
                }))
            ];
            
            combinedItems.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            
            let runningBalance = 0;
            combinedItems.forEach(item => {
                runningBalance += (item.credit - item.debit);
            });
            
            const lastTransactionDate = combinedItems.length > 0 
                ? combinedItems[combinedItems.length - 1].date 
                : 'N/A';
            
            return {
                ...user,
                balance: runningBalance,
                lastTransactionDate,
            };
        });
    }, [users, orders]);
    
    const { totalDebt, totalCredit, netPosition } = useMemo(() => {
        let debt = 0;
        let credit = 0;
        accountsWithDetails.forEach(acc => {
            if (acc.balance < 0) debt += Math.abs(acc.balance);
            if (acc.balance > 0) credit += acc.balance;
        });
        return { totalDebt: debt, totalCredit: credit, netPosition: credit - debt };
    }, [accountsWithDetails]);

    const filteredAndSortedAccounts = useMemo(() => {
        let filtered = [...accountsWithDetails];

        if (filterStatus === 'debtor') filtered = filtered.filter(a => a.balance < 0);
        if (filterStatus === 'creditor') filtered = filtered.filter(a => a.balance > 0);

        if (searchTerm.trim()) {
            const lowerCaseSearch = searchTerm.toLowerCase();
            filtered = filtered.filter(acc => 
                acc.name.toLowerCase().includes(lowerCaseSearch) ||
                acc.mobile.includes(lowerCaseSearch)
            );
        }

        if (sortConfig) {
            filtered.sort((a, b) => {
                const valA = a[sortConfig.key];
                const valB = b[sortConfig.key];
                if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
                if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return filtered;
    }, [accountsWithDetails, searchTerm, filterStatus, sortConfig]);

    const requestSort = (key: SortableKeys) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const TableHeader: React.FC<{ sortKey: SortableKeys; label: string; className?: string; }> = ({ sortKey, label, className = '' }) => {
        const isSorted = sortConfig?.key === sortKey;
        return (
            <th className={`p-3 font-semibold text-gray-600 cursor-pointer hover:bg-gray-200 ${className}`} onClick={() => requestSort(sortKey)}>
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
        <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold">داشبورد حسابداری</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <StatCard title="کل بدهی مشتریان (طلب شما)" value={totalDebt} icon={<UsersIcon className="w-6 h-6"/>} color="red" />
                <StatCard title="کل بستانکاری مشتریان (بدهی شما)" value={totalCredit} icon={<UsersIcon className="w-6 h-6"/>} color="green" />
                <StatCard title="وضعیت خالص" value={netPosition} icon={<DollarSignIcon className="w-6 h-6"/>} color="blue" />
            </div>

            <div className="bg-white p-4 rounded-lg shadow-md border">
                <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
                    <div className="relative">
                        <input type="text" placeholder="جستجوی مشتری..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full sm:w-64 py-2 ps-10 pe-4 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                        <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none"><SearchIcon className="w-5 h-5 text-gray-400" /></div>
                    </div>
                    <div className="flex items-center gap-x-2 bg-gray-100 p-1 rounded-lg">
                        <FilterButton label="همه" value="all" active={filterStatus} onClick={setFilterStatus} />
                        <FilterButton label="بدهکاران" value="debtor" active={filterStatus} onClick={setFilterStatus} />
                        <FilterButton label="بستانکاران" value="creditor" active={filterStatus} onClick={setFilterStatus} />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right">
                        <thead className="bg-gray-100">
                            <tr>
                                <TableHeader sortKey="name" label="مشتری" className="w-2/5" />
                                <TableHeader sortKey="lastTransactionDate" label="آخرین تراکنش" />
                                <TableHeader sortKey="balance" label="مانده حساب (تومان)" />
                                <th className="p-3 font-semibold text-gray-600">عملیات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {filteredAndSortedAccounts.map(user => (
                                <tr key={user.id} className="hover:bg-gray-50">
                                    <td className="p-3">
                                        <p className="font-semibold text-gray-900">{user.name} <span className="text-sm text-gray-600 font-normal">({user.mobile})</span></p>
                                    </td>
                                    <td className="p-3">
                                        {user.lastTransactionDate !== 'N/A' ? new Date(user.lastTransactionDate).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' }) : '-'}
                                    </td>
                                    <td className={`p-3 font-bold text-lg ${user.balance > 0 ? 'text-green-600' : user.balance < 0 ? 'text-red-600' : 'text-gray-700'}`}>
                                        {user.balance.toLocaleString('fa-IR')}
                                    </td>
                                    <td className="p-3">
                                        <button onClick={() => onSelectUser(user)} className="flex items-center gap-x-1 text-blue-600 hover:text-blue-800 text-xs font-semibold p-1">
                                            <FileTextIcon className="w-4 h-4" />
                                            <span>مشاهده صورتحساب</span>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {filteredAndSortedAccounts.length === 0 && (
                                <tr><td colSpan={4} className="text-center p-6 text-gray-500">موردی یافت نشد.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

interface StatCardProps {
    title: string;
    value: number;
    icon: React.ReactElement<{ className?: string }>;
    color: 'red' | 'green' | 'blue';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color }) => {
    const colors = {
        red: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-500' },
        green: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-500' },
        blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-500' },
    };
    const c = colors[color];
    return (
        <div className={`p-5 rounded-lg shadow-sm flex items-start space-s-4 bg-white border-s-4 ${c.border}`}>
            <div className={`p-3 rounded-full ${c.bg}`}>
                {React.cloneElement(icon, { className: `w-6 h-6 ${c.text}` })}
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <p className={`text-2xl font-bold ${c.text}`}>{value.toLocaleString('fa-IR')} <span className="text-base font-medium">تومان</span></p>
            </div>
        </div>
    );
};

const FilterButton: React.FC<{label: string, value: any, active: any, onClick: (v: any) => void}> = ({ label, value, active, onClick }) => (
    <button onClick={() => onClick(value)} className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${active === value ? 'bg-blue-600 text-white shadow' : 'text-gray-600 hover:bg-white'}`}>
        {label}
    </button>
);


export default AccountingView;