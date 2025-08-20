import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useCredit } from '../context/CreditContext.tsx';
import { useSupport } from '../context/SupportContext.tsx';
import type { User, Order, RequestedOrder, RequestedOrderStatus, CartItem, Product, PurchaseInvoiceItem, PurchaseInvoice, DiscountCoupon } from '../types.ts';
import { useOrderHistory } from '../context/OrderHistoryContext.tsx';
import { useRequestTracking } from '../context/RequestTrackingContext.tsx';
import { useNotification } from '../context/NotificationContext.tsx';
import OrderDetailView from '../components/OrderDetailView.tsx';
import OrderStatusIndicator from '../components/OrderStatusIndicator.tsx';
import PlusIcon from '../components/icons/PlusIcon.tsx';
import TrashIcon from '../components/icons/TrashIcon.tsx';
import Barcode from '../components/Barcode.tsx';
import PurchaseInvoiceView from '../components/admin/PurchaseInvoiceView.tsx';
import DashboardView from '../components/admin/DashboardView.tsx';
import ProductAnalyticsView from '../components/admin/ProductAnalyticsView.tsx';
import QuickPricingView from '../components/admin/QuickPricingView.tsx';
import SupportTicketView from '../components/admin/SupportTicketView.tsx';
import SearchIcon from '../components/icons/SearchIcon.tsx';
import CloseIcon from '../components/icons/CloseIcon.tsx';
import AnnouncementsView from '../components/admin/AnnouncementsView.tsx';
import AccountingView from '../components/admin/AccountingView.tsx';
import UserAccountDetailView from '../components/admin/UserAccountDetailView.tsx';
import ManualInvoiceView from '../components/admin/ManualInvoiceView.tsx';
import SettingsView from '../components/admin/SettingsView.tsx';
import ExpensesView from '../components/admin/ExpensesView.tsx';
import CashIcon from '../components/icons/CashIcon.tsx';
import BackupView from '../components/admin/BackupView.tsx';
import DatabaseIcon from '../components/icons/DatabaseIcon.tsx';
import SeoView from '../components/admin/SeoView.tsx';
import SeoIcon from '../components/icons/SeoIcon.tsx';
import CheckManagementIcon from '../components/icons/CheckManagementIcon.tsx';
import CheckManagementView from '../components/admin/CheckManagementView.tsx';
import { useCheck } from '../context/CheckContext.tsx';
import DashboardIcon from '../components/icons/DashboardIcon.tsx';
import PaintBrushIcon from '../components/icons/PaintBrushIcon.tsx';
import SiteAppearanceView from '../components/admin/SiteAppearanceView.tsx';

type AdminTab = 'dashboard' | 'customers' | 'productManagement' | 'quickPricing' | 'productAnalytics' | 'purchaseInvoices' | 'manualInvoice' | 'discounts' | 'orders' | 'credit' | 'requestedOrders' | 'supportTickets' | 'announcements' | 'accounting' | 'settings' | 'expenses' | 'backup' | 'seo' | 'checkManagement' | 'siteAppearance';

interface AdminPageProps {
  products: Product[];
  orders: Order[];
  purchaseInvoices: PurchaseInvoice[];
  onAddProduct: (newProductData: Omit<Product, 'id' | 'priceHistory' | 'averagePurchasePrice'>) => Product;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: number) => void;
  onPurchase: (items: PurchaseInvoiceItem[]) => void;
  announcements: string[];
  announcementSpeed: number;
  onUpdateAnnouncements: (data: { announcements: string[]; speed: number }) => void;
  onAddManualInvoice: (user: User, items: CartItem[], discount: number) => Order;
  discounts: DiscountCoupon[];
  onAddCoupon: (couponData: Omit<DiscountCoupon, 'id' | 'isUsed'>) => void;
  onRemoveCoupon: (couponId: string) => void;
  onBackup: (type: 'manual' | 'timed' | 'operation') => string | null;
  onRestore: (backupJson: string) => void;
  setIsCheckScannerOpen: (isOpen: boolean) => void;
}

const TabButton: React.FC<{ name: string; tab: AdminTab; activeTab: AdminTab; onClick: (tab: AdminTab) => void; count?: number; icon?: React.ReactNode; }> = ({ name, tab, activeTab, onClick, count, icon }) => (
    <button
        onClick={() => onClick(tab)}
        role="tab"
        aria-selected={activeTab === tab}
        id={`admin-tab-${tab}`}
        aria-controls={`admin-panel-${tab}`}
        className={`relative flex items-center gap-x-2 flex-shrink-0 px-4 py-2 font-semibold text-sm whitespace-nowrap rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-100 ${
        activeTab === tab
            ? 'bg-white text-blue-600 shadow-sm'
            : 'text-gray-500 hover:bg-white/80 hover:text-blue-600'
        }`}
    >
        {icon}
        <span>{name}</span>
        {count !== undefined && count > 0 && (
        <span className="absolute top-0 start-0 transform -translate-x-1/3 -translate-y-1/3 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white ring-2 ring-gray-100">
            {count}
        </span>
        )}
    </button>
);


const AddCustomerModal: React.FC<{
  onClose: () => void;
  onSave: (userData: { name: string; mobile: string; address: string; email?: string }) => void;
}> = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState({ name: '', mobile: '', address: '', email: '' });
  const [error, setError] = useState('');
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.mobile || !formData.address) {
      setError('لطفاً فیلدهای نام، موبایل و آدرس را تکمیل کنید.');
      return;
    }
    if (!/^09\d{9}$/.test(formData.mobile)) {
      setError('لطفاً یک شماره موبایل معتبر وارد کنید.');
      return;
    }
    setError('');
    onSave(formData);
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-2xl w-full max-w-md p-6 relative animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3 end-3 text-gray-500 hover:text-gray-800 p-1 rounded-full"
          aria-label="بستن"
        >
          <CloseIcon className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-bold text-gray-800 mb-4">افزودن مشتری جدید</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">نام و نام خانوادگی</label>
            <input ref={nameInputRef} type="text" name="name" value={formData.name} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">شماره موبایل</label>
            <input type="tel" name="mobile" value={formData.mobile} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm" required placeholder="09123456789" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">آدرس ایمیل (اختیاری)</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">آدرس</label>
            <textarea name="address" rows={3} value={formData.address} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm" required></textarea>
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <div className="flex justify-end gap-x-3 pt-4 border-t">
            <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 font-semibold px-4 py-2 rounded-md hover:bg-gray-300">لغو</button>
            <button type="submit" className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-blue-700">ذخیره مشتری</button>
          </div>
        </form>
      </div>
    </div>
  );
};


const CustomerListView: React.FC<{ users: User[], onSelectUser: (user: User) => void, onAddUser: () => void, onDeleteUser: (userId: number) => void }> = ({ users, onSelectUser, onAddUser, onDeleteUser }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredUsers = useMemo(() => {
    if (!searchTerm) return users;
    return users.filter(user => 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.mobile.includes(searchTerm)
    );
  }, [users, searchTerm]);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">لیست مشتریان</h2>
        <button onClick={onAddUser} className="flex items-center bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 transition-colors">
            <PlusIcon className="w-5 h-5 me-2" />
            <span>افزودن مشتری</span>
        </button>
      </div>

      <div className="relative mb-4 max-w-sm">
        <input
          type="text"
          placeholder="جستجو با نام یا موبایل..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full py-2 ps-10 pe-4 bg-gray-100 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
          <SearchIcon className="w-5 h-5 text-gray-400" />
        </div>
      </div>
      <div className="space-y-2 max-h-[60vh] overflow-y-auto">
        {filteredUsers.length > 0 ? filteredUsers.map((user) => (
          <div 
            key={user.id} 
            className="p-3 rounded-md flex justify-between items-center bg-gray-50 hover:bg-blue-50"
          >
            <div onClick={() => onSelectUser(user)} className="flex-grow cursor-pointer">
              <p className="font-semibold">{user.name}</p>
              <p className="text-sm text-gray-600">{user.mobile}</p>
            </div>
            <div className="flex items-center gap-x-2">
                <button onClick={() => onSelectUser(user)} className="text-xs text-blue-600 font-semibold cursor-pointer p-2 rounded hover:bg-blue-200">مشاهده جزئیات</button>
                {user.mobile !== '09120000000' && (
                    <button onClick={() => onDeleteUser(user.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-full transition-colors" title={`حذف ${user.name}`}>
                        <TrashIcon className="w-5 h-5" />
                    </button>
                )}
            </div>
          </div>
        )) : <p className="text-gray-500 text-center py-4">مشتری با این مشخصات یافت نشد.</p>}
      </div>
    </div>
  );
};

const OrderListView: React.FC<{ orders: Order[], onSelectOrder: (order: Order) => void, viewedIds: Set<string> }> = ({ orders, onSelectOrder, viewedIds }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredOrders = useMemo(() => {
        if (!searchTerm) return orders;
        return orders.filter(order =>
            order.shippingInfo.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [orders, searchTerm]);

    return (
        <div>
          <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">تاریخچه سفارشات فروش</h2>
              <div className="relative">
                <input
                  type="text"
                  placeholder="جستجوی نام مشتری..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full py-2 ps-10 pe-4 bg-gray-100 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
                  <SearchIcon className="w-5 h-5 text-gray-400" />
                </div>
              </div>
          </div>
          {filteredOrders.length === 0 ? (
              <p className="text-gray-500 text-center py-4">هیچ سفارشی مطابق با جستجوی شما یافت نشد.</p>
          ) : (
            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                {filteredOrders.map((order) => {
                    const isUnread = !viewedIds.has(order.id);
                    return (
                        <div 
                            key={order.id} 
                            onClick={() => onSelectOrder(order)} 
                            className={`p-3 rounded-md cursor-pointer grid grid-cols-2 md:grid-cols-4 gap-4 items-center transition-all duration-150 ${isUnread ? 'bg-blue-50 border-s-4 border-blue-500 hover:bg-blue-100' : 'bg-gray-50 hover:bg-gray-100'}`}
                        >
                            <div>
                                <p className="font-semibold font-mono text-sm text-gray-800">{order.id}</p>
                                <p className="text-xs text-gray-500">{new Date(order.date).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}</p>
                            </div>
                            <div className="text-sm"><span className="font-semibold">مشتری:</span> {order.shippingInfo.name}</div>
                            <div className="text-sm"><span className="font-semibold">مبلغ:</span> {order.finalTotal.toLocaleString('fa-IR')} تومان</div>
                            <div className="text-right">
                                <span className="text-xs text-blue-600 font-semibold">مشاهده و چاپ &larr;</span>
                            </div>
                        </div>
                    )
                })}
            </div>
          )}
        </div>
    );
};

const RequestedOrderListView: React.FC<{ orders: RequestedOrder[], onSelectOrder: (order: RequestedOrder) => void, viewedIds: Set<string> }> = ({ orders, onSelectOrder, viewedIds }) => {
    return (
    <div>
      <h2 className="text-xl font-bold mb-4">سفارشات درخواستی (کالاهای ناموجود)</h2>
      {orders.length === 0 ? (
          <p className="text-gray-500">تاکنون هیچ سفارشی ثبت نشده است.</p>
      ) : (
        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
            {orders.map((order) => {
                const isUnread = !viewedIds.has(order.id);
                return (
                    <div 
                        key={order.id} 
                        onClick={() => onSelectOrder(order)} 
                        className={`p-3 rounded-md cursor-pointer grid grid-cols-2 md:grid-cols-4 gap-4 items-center transition-all duration-150 ${isUnread ? 'bg-yellow-50 border-s-4 border-yellow-500 hover:bg-yellow-100' : 'bg-gray-50 hover:bg-gray-100'}`}
                    >
                        <div>
                            <p className="font-semibold font-mono text-sm text-gray-800">{order.id}</p>
                            <p className="text-xs text-gray-500">{new Date(order.date).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}</p>
                        </div>
                        <div className="text-sm"><span className="font-semibold">مشتری:</span> {order.userMobile}</div>
                        <div className="text-sm"><span className="font-semibold">تعداد اقلام:</span> {order.items.length}</div>
                        <div className="text-right">
                            <span className="text-xs text-blue-600 font-semibold">بررسی و به‌روزرسانی &larr;</span>
                        </div>
                    </div>
                )
            })}
        </div>
      )}
    </div>
    )
};

const RequestedOrderDetailView: React.FC<{ order: RequestedOrder; onBack: () => void }> = ({ order, onBack }) => {
    const { updateRequestedOrder } = useRequestTracking();
    const [status, setStatus] = useState<RequestedOrderStatus>(order.status);
    const [price, setPrice] = useState(order.quotedPrice || '');
    const [notes, setNotes] = useState(order.adminNotes || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateRequestedOrder(order.id, {
            status,
            quotedPrice: Number(price),
            adminNotes: notes
        });
        onBack();
    };
    
    return (
        <div>
            <button onClick={onBack} className="mb-4 text-blue-600 hover:text-blue-800">&rarr; بازگشت به لیست</button>
            <h2 className="text-2xl font-bold mb-4">جزئیات درخواست <span className="font-mono text-xl">{order.id}</span></h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 border rounded-lg space-y-3">
                    <h3 className="font-bold">اقلام درخواستی</h3>
                    {order.items.map((item: CartItem) => (
                        <div key={item.id} className="flex justify-between p-2 bg-gray-50 rounded">
                            <span>{item.name}</span>
                            <span>تعداد: {item.quantity}</span>
                        </div>
                    ))}
                    <div className="pt-4">
                        <h3 className="font-bold mb-2">وضعیت فعلی</h3>
                        <OrderStatusIndicator currentStatus={order.status} />
                    </div>
                </div>
                <form onSubmit={handleSubmit} className="p-4 border rounded-lg bg-gray-50">
                    <h3 className="font-bold text-lg mb-4">به‌روزرسانی وضعیت</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">تغییر وضعیت</label>
                            <select value={status} onChange={(e) => setStatus(e.target.value as RequestedOrderStatus)} className="w-full border-gray-300 rounded-md shadow-sm bg-white">
                                <option value="submitted">ثبت شده</option>
                                <option value="reviewing">در حال بررسی</option>
                                <option value="priced">قیمت‌گذاری شده</option>
                                <option value="completed">تکمیل شده</option>
                                <option value="rejected">رد شده</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">قیمت اعلامی (تومان)</label>
                            <input type="number" value={price} onChange={e => setPrice(e.target.value)} className="w-full border-gray-300 rounded-md shadow-sm bg-white" />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">یادداشت برای مشتری</label>
                            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="w-full border-gray-300 rounded-md shadow-sm bg-white"></textarea>
                        </div>
                        <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700">ذخیره تغییرات</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const CustomerDetailView: React.FC<{ user: User; onBack: () => void }> = ({ user, onBack }) => {
    const totalPaid = useMemo(() => user.transactions.filter(t => t.type === 'payment').reduce((sum, t) => sum + t.amount, 0), [user.transactions]);
    const balance = useMemo(() => user.transactions.filter(t => t.type === 'deposit').reduce((sum, t) => sum + t.amount, 0) - totalPaid, [user.transactions, totalPaid]);

    return (
        <div>
            <button onClick={onBack} className="mb-4 text-blue-600 hover:text-blue-800">&rarr; بازگشت به لیست</button>
            <div className="p-4 border rounded-lg">
                <h2 className="text-2xl font-bold mb-4">{user.name}</h2>
                <p>موبایل: {user.mobile}</p>
                <p>آدرس: {user.address}</p>
                <p>ایمیل: {user.email || 'ثبت نشده'}</p>
                <p className="font-bold mt-2">موجودی حساب: {balance.toLocaleString('fa-IR')} تومان</p>
                <div className="mt-4 pt-4 border-t">
                  <h3 className="font-bold text-lg">وضعیت اعتبار</h3>
                  <p>اعتبار خرید در دسترس: {user.creditAccount.availableCredit.toLocaleString('fa-IR')} تومان</p>
                  <p>وام فعال: {user.creditAccount.activeLoan ? `${user.creditAccount.activeLoan.totalAmount.toLocaleString('fa-IR')} تومان` : 'ندارد'}</p>
                </div>
            </div>
        </div>
    );
};

const CreditView: React.FC<{ users: User[]; markAsViewed: (requestId: string) => void; }> = ({ users, markAsViewed }) => {
    const { approveLoan, rejectLoan } = useCredit();
    const [selectedRequest, setSelectedRequest] = useState<User | null>(null);
    const [approvedAmount, setApprovedAmount] = useState<number>(0);

    const loanRequests = users.filter(u => u.creditAccount.loanRequest);

    const handleApprove = () => {
        if (selectedRequest && approvedAmount > 0) {
            approveLoan(selectedRequest.id, approvedAmount);
            setSelectedRequest(null);
        }
    };
    
    const handleReject = () => {
        if (selectedRequest) {
            rejectLoan(selectedRequest.id);
            setSelectedRequest(null);
        }
    };

    const openModal = (user: User) => {
        if (user.creditAccount.loanRequest) {
            setSelectedRequest(user);
            setApprovedAmount(user.creditAccount.loanRequest.amount);
            markAsViewed(user.creditAccount.loanRequest.id);
        }
    };
    
    const closeModal = () => {
        setSelectedRequest(null);
    };

    return (
      <div>
        {/* Loan Approval Modal */}
        {selectedRequest && (
            <div 
                className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4"
                onClick={closeModal}
            >
                <div 
                    className="bg-white rounded-lg shadow-2xl w-full max-w-md p-6 relative animate-fade-in-up"
                    onClick={(e) => e.stopPropagation()}
                >
                    <h3 className="text-lg font-bold mb-4">بررسی درخواست وام {selectedRequest.name}</h3>
                    <p className="mb-4">
                        مبلغ درخواستی: <span className="font-semibold">{selectedRequest.creditAccount.loanRequest?.amount.toLocaleString('fa-IR')} تومان</span>
                    </p>
                    <div className="my-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">مبلغ تایید شده (تومان)</label>
                        <input 
                            type="number" 
                            value={approvedAmount} 
                            onChange={e => setApprovedAmount(Number(e.target.value))}
                            className="w-full mt-1 border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div className="flex justify-end gap-x-3 mt-6 pt-4 border-t">
                        <button onClick={closeModal} className="bg-gray-200 text-gray-800 font-semibold px-4 py-2 rounded-md hover:bg-gray-300">لغو</button>
                        <button onClick={handleReject} className="bg-red-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-red-700">رد درخواست</button>
                        <button onClick={handleApprove} className="bg-green-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-green-700">تایید و افزودن</button>
                    </div>
                </div>
            </div>
        )}

        {/* Loan Requests List */}
        <div className="mb-8">
            <h3 className="text-xl font-bold mb-3">درخواست‌های وام در انتظار بررسی ({loanRequests.length})</h3>
            {loanRequests.length > 0 ? (
                <div className="space-y-2">
                    {loanRequests.map(user => (
                        <div key={user.id} className="p-3 bg-yellow-50 border-s-4 border-yellow-400 rounded-md flex justify-between items-center">
                            <div>
                                <p className="font-semibold">{user.name} <span className="text-gray-600 font-normal">({user.mobile})</span></p>
                                <p className="text-sm">مبلغ درخواستی: <span className="font-bold">{user.creditAccount.loanRequest?.amount.toLocaleString('fa-IR')} تومان</span></p>
                            </div>
                            <button onClick={() => openModal(user)} className="bg-blue-600 text-white text-sm font-bold px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors">بررسی و اقدام</button>
                        </div>
                    ))}
                </div>
            ) : <p className="text-gray-500 bg-gray-50 p-4 rounded-md">درخواست وام جدیدی برای بررسی وجود ندارد.</p>}
        </div>
  
        <h2 className="text-xl font-bold mb-4 pt-4 border-t">وضعیت اعتباری کلیه کاربران</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 font-semibold text-gray-600">کاربر</th>
                <th className="p-3 font-semibold text-gray-600">موبایل</th>
                <th className="p-3 font-semibold text-gray-600">اعتبار در دسترس</th>
                <th className="p-3 font-semibold text-gray-600">وام فعال</th>
                <th className="p-3 font-semibold text-gray-600">مانده وام</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map(user => (
                <tr key={user.id}>
                  <td className="p-3">{user.name}</td>
                  <td className="p-3">{user.mobile}</td>
                  <td className="p-3">{user.creditAccount.availableCredit.toLocaleString('fa-IR')} تومان</td>
                  <td className={`p-3 font-semibold ${user.creditAccount.activeLoan ? 'text-red-600' : 'text-green-600'}`}>
                    {user.creditAccount.activeLoan ? 'دارد' : 'ندارد'}
                  </td>
                   <td className="p-3">
                    {user.creditAccount.activeLoan ? `${user.creditAccount.activeLoan.remainingAmount.toLocaleString('fa-IR')} تومان` : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
};

const ProductManagementView: React.FC<{
  onAddProduct: (newProductData: Omit<Product, 'id' | 'priceHistory' | 'averagePurchasePrice'>) => Product;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: number) => void;
  products: Product[];
}> = ({ onAddProduct, onUpdateProduct, onDeleteProduct, products }) => {
    const initialState = useMemo(() => ({
        name: '', category: 'قطعات اصلی', price: '', imageUrl: '', description: '',
        productCode: '', stock: '', originality: 'original' as 'original' | 'copy',
        specs: [{ key: '', value: '' }]
    }), []);
    
    const [productData, setProductData] = useState(initialState);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [isAddingCategory, setIsAddingCategory] = useState(false);
    const [newCategory, setNewCategory] = useState('');

    useEffect(() => {
        if (editingProduct) {
            setProductData({
                name: editingProduct.name, category: editingProduct.category, price: String(editingProduct.price),
                imageUrl: editingProduct.imageUrl, description: editingProduct.description, productCode: editingProduct.productCode,
                stock: String(editingProduct.stock), originality: editingProduct.originality,
                specs: editingProduct.specs.length > 0 ? [...editingProduct.specs.map(s => ({...s}))] : [{ key: '', value: '' }],
            });
        } else {
            setProductData(initialState);
        }
        setIsAddingCategory(false);
    }, [editingProduct, initialState]);

    const filteredProducts = useMemo(() => {
        const sortedProducts = [...products].sort((a,b) => a.name.localeCompare(b.name));
        if (!searchTerm.trim()) return sortedProducts;
        return sortedProducts.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [products, searchTerm]);

    const allCategories = useMemo(() => [...new Set(['قطعات اصلی', 'آب بندی', 'قطعات الکتریکی', 'تجهیزات جانبی', ...products.map(p => p.category)])], [products]);
    const [categories, setCategories] = useState<string[]>(allCategories);

    useEffect(() => {
      setCategories(allCategories);
    }, [allCategories]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setProductData(prev => ({ ...prev, [name]: value }));
    };

    const handleSpecChange = (index: number, field: 'key' | 'value', value: string) => {
        const updatedSpecs = [...productData.specs];
        updatedSpecs[index][field] = value;
        setProductData(prev => ({ ...prev, specs: updatedSpecs }));
    };

    const addSpecField = () => {
        setProductData(prev => ({ ...prev, specs: [...prev.specs, { key: '', value: '' }] }));
    };

    const removeSpecField = (index: number) => {
        if (productData.specs.length <= 1) return;
        setProductData(prev => ({ ...prev, specs: prev.specs.filter((_, i) => i !== index) }));
    };

    const handleSaveNewCategory = () => {
        if (newCategory.trim() && !categories.includes(newCategory.trim())) {
            const newCat = newCategory.trim();
            setCategories(prev => [...prev, newCat]);
            setProductData(prev => ({ ...prev, category: newCat }));
            setNewCategory('');
        }
        setIsAddingCategory(false);
    };
    
    const resetForm = () => {
      setEditingProduct(null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const priceNum = parseInt(productData.price, 10);
        const stockNum = parseInt(productData.stock, 10);

        if (!productData.name || isNaN(priceNum) || isNaN(stockNum) || priceNum <= 0 || stockNum < 0) {
            alert('لطفا فیلدهای نام، قیمت و موجودی را به درستی پر کنید.');
            return;
        }

        const finalProductData = {
            ...productData,
            price: priceNum, stock: stockNum,
            imageUrl: productData.imageUrl || `https://picsum.photos/seed/${productData.name.replace(/\s/g, '')}/400/400`,
            specs: productData.specs.filter(spec => spec.key && spec.value),
        };
        
        if (editingProduct) {
            onUpdateProduct({ ...editingProduct, ...finalProductData });
        } else {
             const categoryPrefixes: Record<string, string> = { 'قطعات اصلی': '101', 'آب بندی': '202', 'قطعات الکتریکی': '303', 'تجهیزات جانبی': '404' };
             const prefix = categoryPrefixes[finalProductData.category] || '999';
             const randomPart = Math.floor(1000 + Math.random() * 9000).toString();
             onAddProduct({ ...finalProductData, productCode: `${prefix}${randomPart}` });
        }
        resetForm();
    };
    
    const handleDelete = () => {
        if (editingProduct) {
            onDeleteProduct(editingProduct.id);
            resetForm();
        }
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 order-2 lg:order-1">
          <h2 className="text-xl font-bold mb-4">لیست محصولات ({filteredProducts.length})</h2>
          <div className="relative mb-4">
            <input
              type="text"
              placeholder="جستجو در محصولات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full py-2.5 ps-10 pe-4 bg-gray-100 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
              <SearchIcon className="w-5 h-5 text-gray-400" />
            </div>
          </div>
          <div className="space-y-2 p-1">
            {filteredProducts.map(product => {
                const stockStatusColor = product.stock > 10 ? 'text-green-700' : product.stock > 0 ? 'text-orange-700' : 'text-red-700';
                const stockStatusBg = product.stock > 10 ? 'bg-green-100' : product.stock > 0 ? 'bg-orange-100' : 'bg-red-100';
              return (
                <div
                  key={product.id}
                  onClick={() => setEditingProduct(product)}
                  className={`flex items-center space-s-4 p-3 rounded-lg cursor-pointer transition-all ${
                    editingProduct?.id === product.id ? 'bg-blue-100 ring-2 ring-blue-500' : 'bg-white border hover:shadow-md hover:border-blue-400'
                  }`}
                >
                  <img src={product.imageUrl} alt={product.name} className="w-16 h-16 object-cover rounded-md flex-shrink-0" />
                  <div className="flex-grow min-w-0">
                    <p className="font-semibold text-gray-800 truncate">{product.name}</p>
                    <p className="text-sm text-gray-500">{product.price.toLocaleString('fa-IR')} تومان</p>
                  </div>
                  <div className={`flex-shrink-0 text-sm font-bold px-3 py-1 rounded-full ${stockStatusBg} ${stockStatusColor}`}>
                    موجودی: {product.stock}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="lg:col-span-2 order-1 lg:order-2">
          <div>
            <h2 className="text-xl font-bold mb-4">{editingProduct ? 'ویرایش محصول' : 'افزودن محصول جدید'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4 bg-gray-50 p-4 rounded-lg border">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">نام محصول</label>
                    <input type="text" name="name" value={productData.name} onChange={handleChange} className="w-full bg-white border-gray-300 rounded-md shadow-sm" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">قیمت (تومان)</label>
                        <input type="number" name="price" value={productData.price} onChange={handleChange} className="w-full bg-white border-gray-300 rounded-md shadow-sm" required />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">موجودی</label>
                        <input type="number" name="stock" value={productData.stock} onChange={handleChange} className="w-full bg-white border-gray-300 rounded-md shadow-sm" required />
                    </div>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">دسته‌بندی</label>
                    <div className="flex items-center gap-x-2">
                        {isAddingCategory ? (
                            <>
                                <input
                                    type="text"
                                    value={newCategory}
                                    onChange={(e) => setNewCategory(e.target.value)}
                                    className="w-full bg-white border-gray-300 rounded-md shadow-sm"
                                    placeholder="نام دسته‌بندی جدید"
                                    autoFocus
                                    onKeyDown={(e) => e.key === 'Enter' && handleSaveNewCategory()}
                                />
                                <button type="button" onClick={handleSaveNewCategory} className="bg-green-500 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-green-600">ذخیره</button>
                                <button type="button" onClick={() => setIsAddingCategory(false)} className="bg-gray-200 text-gray-700 px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-300">لغو</button>
                            </>
                        ) : (
                           <>
                            <select name="category" value={productData.category} onChange={handleChange} className="w-full bg-white border-gray-300 rounded-md shadow-sm">
                                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                            <button type="button" onClick={() => setIsAddingCategory(true)} className="flex-shrink-0 bg-blue-500 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-blue-600">+ افزودن</button>
                           </>
                        )}
                    </div>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">توضیحات</label>
                    <textarea name="description" rows={3} value={productData.description} onChange={handleChange} className="w-full bg-white border-gray-300 rounded-md shadow-sm"></textarea>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">اصالت کالا</label>
                    <div className="flex items-center space-s-4">
                        <label className="flex items-center"><input type="radio" name="originality" value="original" checked={productData.originality === 'original'} onChange={handleChange} className="w-4 h-4 text-blue-600" /> <span className="ms-2">اصلی</span></label>
                        <label className="flex items-center"><input type="radio" name="originality" value="copy" checked={productData.originality === 'copy'} onChange={handleChange} className="w-4 h-4 text-blue-600" /> <span className="ms-2">کپی</span></label>
                    </div>
                </div>
                {editingProduct && (
                    <div className="bg-yellow-50 p-2 rounded-md">
                        <label className="block text-sm font-medium text-gray-700 mb-1">کد محصول</label>
                        <Barcode code={editingProduct.productCode} />
                        <p className="font-mono text-xs text-gray-600 mt-1">{editingProduct.productCode}</p>
                    </div>
                )}
                 <div className="border-t pt-4">
                    <h3 className="text-md font-semibold text-gray-800 mb-2">مشخصات فنی</h3>
                    <div className="space-y-2">
                        {productData.specs.map((spec, index) => (
                            <div key={index} className="flex items-center gap-x-2">
                                <input type="text" placeholder="ویژگی" value={spec.key} onChange={e => handleSpecChange(index, 'key', e.target.value)} className="w-full bg-white border-gray-300 rounded-md shadow-sm p-2 text-sm" />
                                <input type="text" placeholder="مقدار" value={spec.value} onChange={e => handleSpecChange(index, 'value', e.target.value)} className="w-full bg-white border-gray-300 rounded-md shadow-sm p-2 text-sm" />
                                <button type="button" onClick={() => removeSpecField(index)} className="p-2 text-red-500 hover:bg-red-50 rounded-full flex-shrink-0" aria-label="حذف ویژگی"><TrashIcon className="w-4 h-4" /></button>
                            </div>
                        ))}
                    </div>
                    <button type="button" onClick={addSpecField} className="mt-2 flex items-center text-sm font-medium text-blue-600 hover:text-blue-800"><PlusIcon className="w-4 h-4 me-1" /> افزودن ویژگی</button>
                </div>

                <div className="border-t pt-4 flex flex-col gap-y-2">
                    <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2.5 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                        {editingProduct ? 'به‌روزرسانی محصول' : 'ثبت محصول'}
                    </button>
                    {editingProduct && (
                        <>
                            <button type="button" onClick={handleDelete} className="w-full bg-red-600 text-white font-bold py-2.5 px-4 rounded-lg hover:bg-red-700 transition-colors">
                                حذف محصول
                            </button>
                            <button type="button" onClick={resetForm} className="w-full bg-gray-200 text-gray-700 font-bold py-2.5 px-4 rounded-lg hover:bg-gray-300 transition-colors">
                                لغو ویرایش
                            </button>
                        </>
                    )}
                </div>
            </form>
          </div>
        </div>
      </div>
    );
};


const DiscountsView: React.FC<{
  discounts: DiscountCoupon[];
  users: User[];
  onAddCoupon: (couponData: Omit<DiscountCoupon, 'id' | 'isUsed'>) => void;
  onRemoveCoupon: (couponId: string) => void;
}> = ({ discounts, users, onAddCoupon, onRemoveCoupon }) => {
    const initialFormState = { code: '', percentage: '', expiryDate: '', assignedUserMobile: 'none' };
    const [formData, setFormData] = useState(initialFormState);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const percentage = Number(formData.percentage);
        if (!formData.code || isNaN(percentage) || percentage <= 0 || percentage > 100 || !formData.expiryDate) {
            alert('لطفاً تمام فیلدها را به درستی وارد کنید.');
            return;
        }
        onAddCoupon({
            code: formData.code.toUpperCase(),
            percentage: percentage,
            expiryDate: new Date(formData.expiryDate).toISOString(),
            assignedUserMobile: formData.assignedUserMobile === 'none' ? undefined : formData.assignedUserMobile,
        });
        setFormData(initialFormState);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const getCouponStatus = (coupon: DiscountCoupon) => {
        if (coupon.isUsed) return { text: 'استفاده شده', color: 'bg-gray-200 text-gray-800' };
        if (new Date(coupon.expiryDate) < new Date()) return { text: 'منقضی شده', color: 'bg-red-100 text-red-800' };
        return { text: 'فعال', color: 'bg-green-100 text-green-800' };
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
            <h3 className="text-xl font-bold mb-4">ایجاد کد تخفیف جدید</h3>
            <form onSubmit={handleSubmit} className="p-4 bg-gray-50 border rounded-lg space-y-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">کد تخفیف</label>
                    <input type="text" name="code" value={formData.code} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm bg-white" placeholder="مثال: BAHAR1403" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">درصد تخفیف</label>
                    <input type="number" name="percentage" value={formData.percentage} onChange={handleChange} min="1" max="100" className="w-full border-gray-300 rounded-md shadow-sm bg-white" required />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">تاریخ انقضا</label>
                    <input type="date" name="expiryDate" value={formData.expiryDate} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm bg-white" required />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">اختصاص به کاربر (اختیاری)</label>
                    <select name="assignedUserMobile" value={formData.assignedUserMobile} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm bg-white">
                        <option value="none">برای همه کاربران</option>
                        {users.map(user => <option key={user.id} value={user.mobile}>{user.name} - {user.mobile}</option>)}
                    </select>
                </div>
                 <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2.5 px-4 rounded-lg hover:bg-blue-700">
                    ایجاد کد
                </button>
            </form>
        </div>
        <div className="lg:col-span-2">
            <h3 className="text-xl font-bold mb-4">لیست کدهای تخفیف</h3>
            <div className="space-y-3">
                {discounts.length > 0 ? discounts.map(coupon => {
                    const status = getCouponStatus(coupon);
                    return (
                        <div key={coupon.id} className="p-3 bg-white border rounded-lg flex flex-wrap justify-between items-center gap-3">
                            <div>
                                <p className="font-bold text-lg font-mono text-indigo-600">{coupon.code}</p>
                                <p className="text-sm text-gray-700">{coupon.percentage}% تخفیف</p>
                                <p className="text-xs text-gray-500 mt-1">
                                    انقضا: {new Date(coupon.expiryDate).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}
                                </p>
                            </div>
                            <div className="text-sm text-gray-600">
                                {coupon.assignedUserMobile ? `برای: ${coupon.assignedUserMobile}` : 'عمومی'}
                            </div>
                            <div className="flex items-center gap-x-3">
                                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${status.color}`}>{status.text}</span>
                                <button onClick={() => onRemoveCoupon(coupon.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-full">
                                    <TrashIcon className="w-5 h-5"/>
                                </button>
                            </div>
                        </div>
                    )
                }) : <p className="text-center text-gray-500 py-6">هیچ کد تخفیفی ایجاد نشده است.</p>}
            </div>
        </div>
      </div>
    );
};

const AdminPage: React.FC<AdminPageProps> = (props) => {
  const { products, orders, purchaseInvoices, onAddProduct, onUpdateProduct, onDeleteProduct, onPurchase, announcements, announcementSpeed, onUpdateAnnouncements, onAddManualInvoice, discounts, onAddCoupon, onRemoveCoupon, onBackup, onRestore, setIsCheckScannerOpen } = props;
  const { isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedUserForAccounting, setSelectedUserForAccounting] = useState<User | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedRequestedOrder, setSelectedRequestedOrder] = useState<RequestedOrder | null>(null);
  const [isAddCustomerModalOpen, setIsAddCustomerModalOpen] = useState(false);
  const [currentDateTime, setCurrentDateTime] = useState('');

  const { users, addUser, deleteUser, addTransaction } = useCredit();
  const { requestedOrders } = useRequestTracking();
  const { getTicketsForAdmin } = useSupport();
  const { checks } = useCheck();
  const { addNotification } = useNotification();
  
  const [viewedSalesOrderIds, setViewedSalesOrderIds] = useState<Set<string>>(() => {
    try {
      const item = window.localStorage.getItem('viewedSalesOrderIds');
      return item ? new Set(JSON.parse(item)) : new Set();
    } catch (error) {
      console.warn("Error reading viewedSalesOrderIds from localStorage", error);
      return new Set();
    }
  });

  const [viewedRequestedOrderIds, setViewedRequestedOrderIds] = useState<Set<string>>(() => {
    try {
      const item = window.localStorage.getItem('viewedRequestedOrderIds');
      return item ? new Set(JSON.parse(item)) : new Set();
    } catch (error) {
      console.warn("Error reading viewedRequestedOrderIds from localStorage", error);
      return new Set();
    }
  });
  
  const [viewedLoanRequestIds, setViewedLoanRequestIds] = useState<Set<string>>(() => {
    try {
        const item = window.localStorage.getItem('viewedLoanRequestIds');
        return item ? new Set(JSON.parse(item)) : new Set();
    } catch (error) {
        console.warn("Error reading viewedLoanRequestIds from localStorage", error);
        return new Set();
    }
  });

  const unreadSalesOrdersCount = useMemo(() => orders.filter(order => !viewedSalesOrderIds.has(order.id)).length, [orders, viewedSalesOrderIds]);
  const unreadRequestedOrdersCount = useMemo(() => requestedOrders.filter(order => !viewedRequestedOrderIds.has(order.id)).length, [requestedOrders, viewedRequestedOrderIds]);
  const unreadLoanRequestsCount = useMemo(() => users.filter(u => u.creditAccount.loanRequest && !viewedLoanRequestIds.has(u.creditAccount.loanRequest.id)).length, [users, viewedLoanRequestIds]);
  const unreadTicketsCount = useMemo(() => getTicketsForAdmin().filter(t => t.status === 'open' || t.status === 'pending_admin').length, [getTicketsForAdmin]);
  const pendingChecksCount = useMemo(() => checks.filter(c => c.status === 'pending').length, [checks]);

  const TABS: { name: string; tab: AdminTab; count?: number; icon?: React.ReactNode; }[] = useMemo(() => [
    { name: 'داشبورد', tab: 'dashboard', icon: <DashboardIcon className="w-4 h-4" /> },
    { name: 'هزینه‌ها', tab: 'expenses', icon: <CashIcon className="w-4 h-4" /> },
    { name: 'فاکتورهای خرید', tab: 'purchaseInvoices' },
    { name: 'فاکتور فروش', tab: 'manualInvoice' },
    { name: 'مدیریت محصولات', tab: 'productManagement' },
    { name: 'مدیریت قیمت‌ها', tab: 'quickPricing' },
    { name: 'آمار محصولات', tab: 'productAnalytics' },
    { name: 'تخفیفات', tab: 'discounts' },
    { name: 'اطلاعیه ها', tab: 'announcements' },
    { name: 'مشتریان', tab: 'customers' },
    { name: 'حسابداری', tab: 'accounting' },
    { name: 'مدیریت چک', tab: 'checkManagement', icon: <CheckManagementIcon className="w-4 h-4" />, count: pendingChecksCount },
    { name: 'سفارشات فروش', tab: 'orders', count: unreadSalesOrdersCount },
    { name: 'سفارشات درخواستی', tab: 'requestedOrders', count: unreadRequestedOrdersCount },
    { name: 'تیکت‌های پشتیبانی', tab: 'supportTickets', count: unreadTicketsCount },
    { name: 'اعتبارات', tab: 'credit', count: unreadLoanRequestsCount },
    { name: 'مدیریت ظاهر سایت', tab: 'siteAppearance', icon: <PaintBrushIcon className="w-4 h-4" /> },
    { name: 'پشتیبان‌گیری', tab: 'backup', icon: <DatabaseIcon className="w-4 h-4" /> },
    { name: 'سئو', tab: 'seo', icon: <SeoIcon className="w-4 h-4" /> },
    { name: 'تنظیمات', tab: 'settings' },
  ], [pendingChecksCount, unreadSalesOrdersCount, unreadRequestedOrdersCount, unreadTicketsCount, unreadLoanRequestsCount]);

  useEffect(() => {
    if (sessionStorage.getItem('checkAlertShown')) return;
    const today = new Date();
    const upcomingChecks = checks.filter(c => {
        if (c.status !== 'pending') return false;
        const dueDate = new Date(c.dueDate);
        const diffTime = dueDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays >= 0 && diffDays <= 3;
    });
    if (upcomingChecks.length > 0) {
        addNotification(`هشدار: ${upcomingChecks.length} چک در ۳ روز آینده سررسید می‌شود.`, 'info');
        sessionStorage.setItem('checkAlertShown', 'true');
    }
  }, [checks, addNotification]);

  useEffect(() => {
    const timer = setInterval(() => {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat('fa-IR', {
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', second: '2-digit',
            hour12: false, numberingSystem: 'latn'
        }).format(now);
        setCurrentDateTime(formatted.replace(/،/g, ' '));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => { window.localStorage.setItem('viewedSalesOrderIds', JSON.stringify(Array.from(viewedSalesOrderIds))) }, [viewedSalesOrderIds]);
  useEffect(() => { window.localStorage.setItem('viewedRequestedOrderIds', JSON.stringify(Array.from(viewedRequestedOrderIds))) }, [viewedRequestedOrderIds]);
  useEffect(() => { window.localStorage.setItem('viewedLoanRequestIds', JSON.stringify(Array.from(viewedLoanRequestIds))) }, [viewedLoanRequestIds]);
  
  const markLoanRequestAsViewed = (requestId: string) => setViewedLoanRequestIds(prev => new Set(prev).add(requestId));
  
  if (!isAdmin) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold mb-4">دسترسی غیرمجاز</h1>
        <p className="text-gray-600">این صفحه فقط برای مدیران سیستم قابل مشاهده است.</p>
      </div>
    );
  }
  
  const handleSelectUser = (user: User) => { setSelectedUser(user); setSelectedUserForAccounting(null); setSelectedOrder(null); setSelectedRequestedOrder(null); };
  const handleSelectUserForAccounting = (user: User) => { setSelectedUserForAccounting(user); setSelectedUser(null); setSelectedOrder(null); setSelectedRequestedOrder(null); };
  const handleSelectOrder = (order: Order) => { setSelectedOrder(order); setSelectedUser(null); setSelectedUserForAccounting(null); setSelectedRequestedOrder(null); setViewedSalesOrderIds(prev => new Set(prev).add(order.id)); };
  const handleSelectRequestedOrder = (order: RequestedOrder) => { setSelectedRequestedOrder(order); setSelectedUser(null); setSelectedUserForAccounting(null); setSelectedOrder(null); setViewedRequestedOrderIds(prev => new Set(prev).add(order.id)); };
  const handleBackToList = () => { setSelectedUser(null); setSelectedUserForAccounting(null); setSelectedOrder(null); setSelectedRequestedOrder(null); };
  const handleAddUser = (userData: { name: string; mobile: string; address: string; email?: string }) => { addUser(userData); setIsAddCustomerModalOpen(false); };

  const renderContent = () => {
    if (selectedUser) return <CustomerDetailView user={selectedUser} onBack={handleBackToList} />;
    if (selectedUserForAccounting) return <UserAccountDetailView user={selectedUserForAccounting} onBack={handleBackToList} />;
    if (selectedOrder) return <OrderDetailView order={selectedOrder} onBack={handleBackToList} />;
    if (selectedRequestedOrder) return <RequestedOrderDetailView order={selectedRequestedOrder} onBack={handleBackToList} />;


    switch (activeTab) {
      case 'dashboard':
        return <DashboardView products={products} orders={orders} purchaseInvoices={purchaseInvoices} users={users} />;
      case 'purchaseInvoices':
        return <PurchaseInvoiceView products={products} onStockUpdate={onPurchase} onAddProduct={onAddProduct} />;
      case 'manualInvoice':
        return <ManualInvoiceView 
            users={users} 
            products={products} 
            onSave={(user, items, discount) => {
                const newOrder = onAddManualInvoice(user, items, discount);
                handleSelectOrder(newOrder);
            }} 
        />;
      case 'productManagement':
        return <ProductManagementView onAddProduct={onAddProduct} onUpdateProduct={onUpdateProduct} onDeleteProduct={onDeleteProduct} products={products} />;
      case 'quickPricing':
        return <QuickPricingView products={products} onUpdateProduct={onUpdateProduct} />;
      case 'productAnalytics':
        return <ProductAnalyticsView products={products} orders={orders} />;
      case 'discounts':
        return <DiscountsView discounts={discounts} users={users} onAddCoupon={onAddCoupon} onRemoveCoupon={onRemoveCoupon} />;
      case 'announcements':
        return <AnnouncementsView currentAnnouncements={announcements} currentSpeed={announcementSpeed} onSave={onUpdateAnnouncements} />;
      case 'customers':
        return <CustomerListView users={users} onSelectUser={handleSelectUser} onAddUser={() => setIsAddCustomerModalOpen(true)} onDeleteUser={deleteUser} />;
      case 'accounting':
        return <AccountingView users={users} orders={orders} onSelectUser={handleSelectUserForAccounting} />;
      case 'checkManagement':
        return <CheckManagementView users={users} addTransaction={addTransaction} onScanCheck={() => setIsCheckScannerOpen(true)} />;
      case 'orders':
        return <OrderListView orders={orders} onSelectOrder={handleSelectOrder} viewedIds={viewedSalesOrderIds} />;
       case 'requestedOrders':
        return <RequestedOrderListView orders={requestedOrders} onSelectOrder={handleSelectRequestedOrder} viewedIds={viewedRequestedOrderIds} />;
      case 'supportTickets':
        return <SupportTicketView users={users} />;
      case 'credit':
        return <CreditView users={users} markAsViewed={markLoanRequestAsViewed} />;
      case 'expenses':
        return <ExpensesView />;
      case 'siteAppearance':
        return <SiteAppearanceView />;
      case 'backup':
        return <BackupView onBackup={onBackup} onRestore={onRestore} />;
      case 'seo':
        return <SeoView />;
      case 'settings':
        return <SettingsView />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-xl animate-fade-in min-h-[70vh]">
      <div className="mb-6 border-b pb-4">
        <h1 className="text-3xl font-bold text-gray-800">پنل مدیریت</h1>
        <div className="text-left text-sm font-medium text-gray-600 mt-2" dir="ltr">
            {currentDateTime}
        </div>
      </div>
      <div 
        role="tablist"
        aria-label="بخش‌های پنل مدیریت"
        className="flex items-center gap-x-2 bg-gray-100 p-1.5 rounded-xl mb-6 overflow-x-auto"
      >
        {TABS.map((tabInfo) => (
            <TabButton 
                key={tabInfo.tab}
                name={tabInfo.name}
                tab={tabInfo.tab}
                activeTab={activeTab}
                count={tabInfo.count}
                icon={tabInfo.icon}
                onClick={tab => setActiveTab(tab)}
            />
        ))}
      </div>
      <div id={`admin-panel-${activeTab}`} role="tabpanel" aria-labelledby={`admin-tab-${activeTab}`}>
        {renderContent()}
      </div>
      {isAddCustomerModalOpen && (
        <AddCustomerModal 
          onClose={() => setIsAddCustomerModalOpen(false)}
          onSave={handleAddUser}
        />
      )}
    </div>
  );
};

export default AdminPage;
