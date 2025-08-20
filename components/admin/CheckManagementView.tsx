import React, { useState, useMemo, useEffect } from 'react';
import { useCheck } from '../../context/CheckContext.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import { useScanner } from '../../context/ScannerContext.tsx';
import type { User, Check, CheckStatus, Transaction, CheckUsage } from '../../types.ts';
import PlusIcon from '../icons/PlusIcon.tsx';
import SearchIcon from '../icons/SearchIcon.tsx';
import TrashIcon from '../icons/TrashIcon.tsx';
import QrCodeIcon from '../icons/QrCodeIcon.tsx';
import ClockIcon from '../icons/ClockIcon.tsx';

interface CheckManagementViewProps {
    users: User[];
    addTransaction: (userId: number, transactionData: Omit<Transaction, 'id'>) => void;
    onScanCheck: () => void;
}

const statusNames: Record<CheckStatus, string> = {
    pending: 'در انتظار وصول',
    cleared: 'پاس شده',
    bounced: 'برگشتی',
    endorsed: 'خرج شده',
};

const statusColors: Record<CheckStatus, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    cleared: 'bg-green-100 text-green-800',
    bounced: 'bg-red-100 text-red-800',
    endorsed: 'bg-indigo-100 text-indigo-800',
};

const bankNames = [
  'صادرات', 'ملت', 'ملی', 'سپه', 'تجارت', 'کشاورزی', 'سامان', 'دی', 'ایران زمین', 'پست بانک',
  'اقتصاد نوین', 'مهر ایران', 'رسالت', 'گردشگری', 'پاسارگاد', 'پارسیان', 'صنعت و معدن', 'آینده', 'رفاه کارگران'
];

type ViewTab = 'received' | 'spent';

const CheckManagementView: React.FC<CheckManagementViewProps> = ({ users, addTransaction, onScanCheck }) => {
    const { checks, addCheck, updateCheckStatus, deleteCheck, endorseCheck, checkUsages } = useCheck();
    const { addNotification } = useNotification();
    const { scannedData, setScannedData } = useScanner();
    const [activeTab, setActiveTab] = useState<ViewTab>('received');
    const [endorseModal, setEndorseModal] = useState<{ check: Check; recipient: string; notes: string } | null>(null);

    const initialFormState = {
        userId: '', amount: '', bankName: '', checkNumber: '',
        dueDate: new Date().toISOString().split('T')[0], notes: '',
    };
    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        if (scannedData) {
            setFormData(prev => ({
                ...prev,
                amount: scannedData.amount ? String(scannedData.amount) : '',
                bankName: scannedData.bankName || '',
                checkNumber: scannedData.checkNumber || '',
                dueDate: scannedData.dueDate || prev.dueDate,
            }));
            addNotification('اطلاعات اسکن شده در فرم قرار گرفت.', 'success');
            // Clear the scanned data so it doesn't trigger again
            setScannedData(null); 
        }
    }, [scannedData, setScannedData, addNotification]);


    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const { userId, amount, bankName, checkNumber, dueDate } = formData;
        if (!userId || !amount || !bankName || !checkNumber || !dueDate) {
            addNotification('لطفا تمام فیلدهای ستاره‌دار را تکمیل کنید.', 'info');
            return;
        }
        const user = users.find(u => u.id === Number(userId));
        if (!user) {
            addNotification('مشتری انتخاب شده معتبر نیست.', 'info');
            return;
        }

        addCheck({
            userId: user.id, userName: user.name, amount: Number(amount),
            bankName, checkNumber, dueDate: new Date(dueDate).toISOString(), notes: formData.notes,
        });
        setFormData(initialFormState);
    };
    
    const handleEndorseSubmit = () => {
        if (endorseModal && endorseModal.recipient.trim()) {
            endorseCheck(endorseModal.check.id, endorseModal.recipient, endorseModal.notes);
            setEndorseModal(null);
        } else {
            addNotification('لطفا نام گیرنده چک را وارد کنید.', 'info');
        }
    };


    return (
        <div className="space-y-8 animate-fade-in">
             <div className="flex border-b">
                <TabButton name="چک‌های دریافتی" tab="received" activeTab={activeTab} setActiveTab={setActiveTab} />
                <TabButton name="چک‌های خرج شده" tab="spent" activeTab={activeTab} setActiveTab={setActiveTab} />
            </div>

            {activeTab === 'received' && (
                <ReceivedChecksView 
                    users={users} 
                    formData={formData} 
                    onFormChange={handleFormChange}
                    onSubmit={handleSubmit}
                    onScanCheck={onScanCheck}
                    checks={checks}
                    addTransaction={addTransaction}
                    updateCheckStatus={updateCheckStatus}
                    deleteCheck={deleteCheck}
                    onEndorse={(check) => setEndorseModal({ check, recipient: '', notes: '' })}
                />
            )}
            
            {activeTab === 'spent' && <SpentChecksView checkUsages={checkUsages} />}

            {/* Endorse Modal */}
            {endorseModal && (
                <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4" onClick={() => setEndorseModal(null)}>
                    <div className="bg-white rounded-lg shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-bold mb-4">واگذاری (خرج کردن) چک</h3>
                        <p className="text-sm mb-4">چک شماره <span className="font-mono">{endorseModal.check.checkNumber}</span> به مبلغ <span className="font-semibold">{endorseModal.check.amount.toLocaleString('fa-IR')}</span> تومان به چه کسی واگذار می‌شود؟</p>
                        <div className="space-y-4">
                             <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">نام گیرنده *</label>
                                <input type="text" value={endorseModal.recipient} onChange={e => setEndorseModal(prev => prev ? {...prev, recipient: e.target.value} : null)} className="w-full p-2 border border-gray-300 rounded-md" autoFocus />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">یادداشت (اختیاری)</label>
                                <input type="text" value={endorseModal.notes} onChange={e => setEndorseModal(prev => prev ? {...prev, notes: e.target.value} : null)} className="w-full p-2 border border-gray-300 rounded-md" />
                            </div>
                        </div>
                        <div className="flex justify-end gap-x-3 mt-6 pt-4 border-t">
                            <button onClick={() => setEndorseModal(null)} className="bg-gray-200 text-gray-800 font-semibold px-4 py-2 rounded-md hover:bg-gray-300">لغو</button>
                            <button onClick={handleEndorseSubmit} className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-blue-700">ثبت واگذاری</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Sub Components ---

const TabButton: React.FC<{ name: string; tab: ViewTab; activeTab: ViewTab; setActiveTab: (tab: ViewTab) => void; }> = ({ name, tab, activeTab, setActiveTab }) => (
    <button
        onClick={() => setActiveTab(tab)}
        className={`px-4 py-2 font-semibold text-sm -mb-px border-b-2 ${
        activeTab === tab
            ? 'border-blue-500 text-blue-600'
            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
        }`}
    >{name}</button>
);


const ReceivedChecksView: React.FC<{
    users: User[];
    formData: any;
    onFormChange: (e: any) => void;
    onSubmit: (e: any) => void;
    onScanCheck: () => void;
    checks: Check[];
    addTransaction: (userId: number, transactionData: Omit<Transaction, 'id'>) => void;
    updateCheckStatus: (checkId: string, newStatus: CheckStatus) => void;
    deleteCheck: (checkId: string) => void;
    onEndorse: (check: Check) => void;
}> = (props) => {
    const { users, formData, onFormChange, onSubmit, onScanCheck, checks, addTransaction, updateCheckStatus, deleteCheck, onEndorse } = props;
    const { addNotification } = useNotification();
    const [filter, setFilter] = useState<{ status: CheckStatus | 'all'; term: string }>({ status: 'all', term: '' });

    const handleStatusChange = (check: Check, newStatus: CheckStatus) => {
        if (check.status === newStatus) return;
        if (check.status === 'cleared' && !window.confirm('این چک قبلاً پاس شده و مبلغ آن به حساب مشتری واریز شده است. آیا از تغییر وضعیت آن اطمینان دارید؟ (این عمل تراکنش قبلی را بازنمی‌گرداند)')) return;
        
        updateCheckStatus(check.id, newStatus);
        
        if (newStatus === 'cleared') {
            addTransaction(check.userId, {
                type: 'deposit', amount: check.amount, date: new Date().toISOString(),
                notes: `بابت پاس شدن چک به شماره ${check.checkNumber}`
            });
            addNotification(`مبلغ چک به حساب ${check.userName} اضافه شد.`, 'success');
        }
    };
    
    const handleDelete = (checkId: string) => {
        if (window.confirm('آیا از حذف این چک اطمینان دارید؟ این عمل قابل بازگشت نیست.')) deleteCheck(checkId);
    };

    const filteredChecks = useMemo(() => {
        return checks.filter(check => {
            const statusMatch = filter.status === 'all' || check.status === filter.status;
            const termMatch = !filter.term || 
                              check.userName.toLowerCase().includes(filter.term.toLowerCase()) ||
                              check.checkNumber.includes(filter.term);
            return statusMatch && termMatch;
        });
    }, [checks, filter]);

    const shamsiDueDate = formData.dueDate ? new Date(formData.dueDate).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' }) : '';

    return (
        <div className="space-y-8">
            <div>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">ثبت چک جدید</h2>
                    <button onClick={onScanCheck} className="flex items-center gap-x-2 bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors">
                        <QrCodeIcon className="w-5 h-5" />
                        <span>اسکن چک</span>
                    </button>
                </div>
                <form onSubmit={onSubmit} className="p-6 bg-gray-50 border rounded-lg shadow-sm space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                        <div className="lg:col-span-2">
                             <label className="block text-sm font-medium text-gray-700 mb-1">مشتری *</label>
                             <select name="userId" value={formData.userId} onChange={onFormChange} className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white" required>
                                 <option value="">یک مشتری را انتخاب کنید</option>
                                 {users.map(user => <option key={user.id} value={user.id}>{user.name} - {user.mobile}</option>)}
                             </select>
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-gray-700 mb-1">مبلغ (تومان) *</label>
                             <input type="number" name="amount" value={formData.amount} onChange={onFormChange} className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white" required />
                        </div>
                        <div className="lg:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">تاریخ سررسید *</label>
                            <div className="flex items-center gap-x-2">
                                <input type="date" name="dueDate" value={formData.dueDate} onChange={onFormChange} className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white" required />
                                {formData.dueDate && <span className="text-sm text-gray-600 bg-gray-100 px-3 py-2 rounded-md whitespace-nowrap">{shamsiDueDate}</span>}
                            </div>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">نام بانک *</label>
                            <select name="bankName" value={formData.bankName} onChange={onFormChange} className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white" required>
                                <option value="">انتخاب بانک</option>
                                {bankNames.map(name => <option key={name} value={name}>{name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">شماره چک (صیادی) *</label>
                            <input type="text" name="checkNumber" value={formData.checkNumber} onChange={onFormChange} className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white" required />
                        </div>
                        <div className="md:col-span-2">
                             <label className="block text-sm font-medium text-gray-700 mb-1">توضیحات</label>
                             <input type="text" name="notes" value={formData.notes} onChange={onFormChange} className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white" />
                        </div>
                        <div className="flex items-end">
                            <button type="submit" className="w-full flex items-center justify-center bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700">
                               <PlusIcon className="w-5 h-5 me-2" /> ثبت چک
                           </button>
                        </div>
                    </div>
                </form>
            </div>
             <div>
                <h2 className="text-xl font-bold mb-4">لیست چک‌ها</h2>
                <div className="p-4 bg-gray-50 border rounded-lg flex flex-wrap gap-4 items-center">
                    <div className="relative flex-grow"><input type="text" placeholder="جستجوی نام مشتری یا شماره چک..." value={filter.term} onChange={e => setFilter(f => ({ ...f, term: e.target.value }))} className="w-full p-2 ps-10 border-gray-300 rounded-md shadow-sm bg-white" /><div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none"><SearchIcon className="w-5 h-5 text-gray-400" /></div></div>
                    <div><select value={filter.status} onChange={e => setFilter(f => ({ ...f, status: e.target.value as any }))} className="p-2 border-gray-300 rounded-md shadow-sm bg-white"><option value="all">همه وضعیت‌ها</option>{Object.entries(statusNames).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select></div>
                </div>
                <div className="mt-4 space-y-3">
                    {filteredChecks.map(check => {
                        const dueDate = new Date(check.dueDate);
                        const today = new Date();
                        const diffTime = dueDate.getTime() - today.getTime();
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                        const isDueSoon = diffDays >= 0 && diffDays <= 3 && check.status === 'pending';
                        
                        return (
                        <div key={check.id} className={`p-3 bg-white border rounded-lg grid grid-cols-1 md:grid-cols-12 gap-4 items-center ${isDueSoon ? 'bg-orange-50 border-orange-300' : ''}`}>
                            <div className="md:col-span-3"><p className="font-semibold">{check.userName}</p><p className="text-sm text-gray-500">{check.bankName}</p></div>
                            <div className="md:col-span-2"><p className="text-xs text-gray-500">شماره چک</p><p className="font-mono">{check.checkNumber}</p></div>
                            <div className="md:col-span-2"><p className="text-xs text-gray-500">مبلغ</p><p className="font-bold text-blue-600">{check.amount.toLocaleString('fa-IR')} ت</p></div>
                            <div className="md:col-span-2 flex items-center gap-x-2">
                                {isDueSoon && <ClockIcon className="w-5 h-5 text-orange-500" title="سررسید نزدیک است" />}
                                <div>
                                    <p className="text-xs text-gray-500">سررسید</p>
                                    <p>{dueDate.toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}</p>
                                </div>
                            </div>
                            <div className="md:col-span-3 flex items-center gap-x-2">
                                {check.status === 'pending' && <button onClick={() => onEndorse(check)} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 p-1 flex-shrink-0">خرج کردن</button>}
                                <select value={check.status} onChange={e => handleStatusChange(check, e.target.value as CheckStatus)} className={`w-full p-1 text-sm border-0 rounded-md focus:ring-2 focus:ring-blue-400 ${statusColors[check.status]}`}>{Object.entries(statusNames).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select>
                                <button onClick={() => handleDelete(check.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-full flex-shrink-0"><TrashIcon className="w-5 h-5" /></button>
                            </div>
                        </div>
                    )})}
                    {filteredChecks.length === 0 && <p className="text-center text-gray-500 py-6">چکی مطابق با فیلترها یافت نشد.</p>}
                </div>
            </div>
        </div>
    );
};

const SpentChecksView: React.FC<{ checkUsages: CheckUsage[] }> = ({ checkUsages }) => {
    return (
        <div>
            <h2 className="text-xl font-bold mb-4">لیست چک‌های خرج شده</h2>
            <div className="space-y-3">
                {checkUsages.length > 0 ? checkUsages.map(usage => (
                    <div key={usage.id} className="p-4 bg-white border-l-4 border-indigo-500 rounded-lg">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <p className="text-xs text-gray-500">واگذار شده به</p>
                                <p className="font-bold text-indigo-700 text-lg">{usage.recipient}</p>
                                <p className="text-sm text-gray-600">در تاریخ: {new Date(usage.date).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">مشخصات چک</p>
                                <p><span className="font-semibold">{usage.checkInfo.bankName}</span> - <span className="font-mono">{usage.checkInfo.checkNumber}</span></p>
                                <p className="text-sm">صاحب چک: {usage.checkInfo.userName}</p>
                            </div>
                             <div>
                                <p className="text-xs text-gray-500">مبلغ</p>
                                <p className="font-bold text-blue-600">{usage.checkInfo.amount.toLocaleString('fa-IR')} تومان</p>
                            </div>
                             <div>
                                <p className="text-xs text-gray-500">سررسید</p>
                                <p className="font-semibold">{new Date(usage.checkInfo.dueDate).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}</p>
                            </div>
                        </div>
                        {usage.notes && <p className="text-sm text-gray-600 mt-2 pt-2 border-t">یادداشت: {usage.notes}</p>}
                    </div>
                )) : <p className="text-center text-gray-500 py-8">هنوز چکی خرج نشده است.</p>}
            </div>
        </div>
    );
};

export default CheckManagementView;