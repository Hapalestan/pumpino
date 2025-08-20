import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useNotification } from '../context/NotificationContext.tsx';
import { useSupport } from '../context/SupportContext.tsx';
import { useOrderHistory } from '../context/OrderHistoryContext.tsx';
import { useCredit } from '../context/CreditContext.tsx';
import { useCart } from '../context/CartContext.tsx';
import type { Order, SupportTicket, Product } from '../types.ts';
import CloseIcon from '../components/icons/CloseIcon.tsx';
import TicketIcon from '../components/icons/TicketIcon.tsx';
import TicketConversation from '../components/TicketConversation.tsx';
import SendIcon from '../components/icons/SendIcon.tsx';
import OrderInvoiceModal from '../components/OrderInvoiceModal.tsx';
import UserIcon from '../components/icons/UserIcon.tsx';
import EditIcon from '../components/icons/EditIcon.tsx';
import RepeatIcon from '../components/icons/RepeatIcon.tsx';

// --- Modals ---

const EditProfileModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { user, updateUser } = useAuth();
    const { addNotification } = useNotification();
    const [formData, setFormData] = useState({ name: '', address: '', email: '' });

    useEffect(() => {
        if (user) {
            setFormData({ name: user.name, address: user.address, email: user.email || '' });
        }
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateUser(formData);
        addNotification('اطلاعات شما با موفقیت به‌روزرسانی شد.', 'success');
        onClose();
    };
    
    if (!user) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg p-6 relative" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-3 end-3 text-gray-500 hover:text-gray-800 p-1 rounded-full" aria-label="بستن"><CloseIcon className="w-6 h-6" /></button>
                <h2 className="text-xl font-bold text-gray-800 mb-4">ویرایش اطلاعات کاربری</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">نام و نام خانوادگی</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">آدرس ایمیل</label>
                        <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">آدرس</label>
                        <textarea name="address" rows={3} value={formData.address} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm" required></textarea>
                    </div>
                    <div className="flex justify-end pt-2">
                        <button type="submit" className="bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700">ذخیره تغییرات</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const CreateTicketModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const { createTicket } = useSupport();
    const { addNotification } = useNotification();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!subject.trim() || !message.trim()) {
            addNotification('لطفا موضوع و متن پیام را وارد کنید.', 'info');
            return;
        }
        createTicket({ subject, message });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg p-6 relative" onClick={(e) => e.stopPropagation()}>
                 <button onClick={onClose} className="absolute top-3 end-3 text-gray-500 hover:text-gray-800 p-1 rounded-full" aria-label="بستن"><CloseIcon className="w-6 h-6" /></button>
                 <h2 className="text-xl font-bold text-gray-800 mb-4">ایجاد تیکت جدید</h2>
                 <form onSubmit={handleSubmit} className="space-y-4">
                     <div>
                        <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">موضوع</label>
                        <input type="text" id="subject" value={subject} onChange={e => setSubject(e.target.value)} className="w-full border-gray-300 rounded-md shadow-sm" required />
                     </div>
                     <div>
                        <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">پیام شما</label>
                        <textarea id="message" value={message} onChange={e => setMessage(e.target.value)} rows={5} className="w-full border-gray-300 rounded-md shadow-sm" required></textarea>
                     </div>
                     <div className="flex justify-end pt-2">
                        <button type="submit" className="bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700">ارسال تیکت</button>
                     </div>
                 </form>
            </div>
        </div>
    );
};

const ViewTicketModal: React.FC<{ ticket: SupportTicket; onClose: () => void }> = ({ ticket, onClose }) => {
    const [reply, setReply] = useState('');
    const { addReply } = useSupport();
    const { addNotification } = useNotification();

    const handleReplySubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!reply.trim()) {
            addNotification('لطفا متن پاسخ را وارد کنید.', 'info');
            return;
        }
        addReply({ ticketId: ticket.id, text: reply, sender: 'user' });
        setReply('');
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl flex flex-col h-[80vh]" onClick={(e) => e.stopPropagation()}>
                <header className="p-4 border-b flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-800 truncate">موضوع: {ticket.subject}</h2>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-500 hover:bg-gray-100" aria-label="بستن"><CloseIcon className="w-6 h-6" /></button>
                </header>
                <div className="flex-grow overflow-y-auto p-4">
                    <TicketConversation messages={ticket.messages} />
                </div>
                <footer className="p-4 bg-gray-50 border-t">
                    <form onSubmit={handleReplySubmit} className="flex items-center gap-x-2">
                        <input type="text" value={reply} onChange={e => setReply(e.target.value)} placeholder="پاسخ خود را بنویسید..." className="flex-grow border-gray-300 rounded-lg shadow-sm" />
                        <button type="submit" className="bg-blue-600 text-white p-2.5 rounded-lg hover:bg-blue-700 flex-shrink-0"><SendIcon className="w-5 h-5" /></button>
                    </form>
                </footer>
            </div>
        </div>
    );
};


// --- Main Component ---
interface ProfilePageProps {
  products: Product[];
}

const ProfilePage: React.FC<ProfilePageProps> = ({ products }) => {
  const { user } = useAuth();
  const { getTicketsForCurrentUser } = useSupport();
  const { orders } = useOrderHistory();
  const { creditAccount } = useCredit();
  const { addToCart } = useCart();
  const { addNotification } = useNotification();

  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [isCreateTicketModalOpen, setCreateTicketModalOpen] = useState(false);
  
  const userOrders = useMemo(() => {
    if (!user) return [];
    return orders.filter(o => o.userMobile === user.mobile);
  }, [orders, user]);

  const stats = useMemo(() => {
    const totalSpent = userOrders.reduce((sum, order) => sum + order.finalTotal, 0);
    return {
      orderCount: userOrders.length,
      totalSpent,
    };
  }, [userOrders]);

  const handleReorder = (order: Order) => {
    let addedCount = 0;
    const outOfStockItems: string[] = [];

    order.items.forEach(item => {
      const productInfo = products.find(p => p.id === item.id);
      if (productInfo && productInfo.stock >= item.quantity) {
        addToCart(productInfo, item.quantity);
        addedCount++;
      } else {
        outOfStockItems.push(item.name);
      }
    });

    if (addedCount > 0) {
      addNotification(`${addedCount} کالا از سفارش قبلی شما به سبد خرید اضافه شد.`, 'success');
    }
    if (outOfStockItems.length > 0) {
      addNotification(`کالاهای: ${outOfStockItems.join(', ')} به دلیل عدم موجودی اضافه نشدند.`, 'info');
    }
  };
  
  if (!user) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold mb-4">صفحه پروفایل</h1>
        <p className="text-gray-600">برای مشاهده این صفحه، لطفا ابتدا وارد حساب کاربری خود شوید.</p>
      </div>
    );
  }

  const userTickets = getTicketsForCurrentUser();

  const getStatusChip = (status: SupportTicket['status']) => {
    switch(status) {
        case 'open': return <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">باز</span>;
        case 'pending_admin': return <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded-full">در انتظار پشتیبان</span>;
        case 'pending_user': return <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">در انتظار شما</span>;
        case 'closed': return <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded-full">بسته شده</span>;
    }
  }

  return (
    <>
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
            <h1 className="text-3xl font-bold text-gray-800 text-center">داشبورد کاربری</h1>
            
            {/* User Info & Stats */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                <div className="md:col-span-3 bg-white p-6 rounded-lg shadow-md border">
                    <div className="flex flex-col sm:flex-row items-start gap-6">
                        <div className="p-4 bg-blue-100 rounded-full">
                            <UserIcon className="w-10 h-10 text-blue-600" />
                        </div>
                        <div className="flex-grow">
                            <h2 className="text-2xl font-bold text-gray-800">{user.name}</h2>
                            <p className="text-gray-600 mt-1">{user.mobile}</p>
                            <p className="text-gray-600 mt-1">{user.address}</p>
                        </div>
                        <button onClick={() => setEditModalOpen(true)} className="flex items-center gap-x-2 bg-gray-200 text-gray-800 font-semibold px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors flex-shrink-0">
                            <EditIcon className="w-4 h-4" />
                            <span>ویرایش</span>
                        </button>
                    </div>
                </div>
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 md:grid-cols-1 gap-4">
                    <StatCard title="کل سفارشات" value={stats.orderCount.toString()} />
                    <StatCard title="مجموع خرید" value={stats.totalSpent.toLocaleString('fa-IR')} unit="تومان" />
                    <StatCard title="اعتبار در دسترس" value={creditAccount?.availableCredit.toLocaleString('fa-IR') ?? '0'} unit="تومان" />
                </div>
            </div>

            {/* Invoices Card */}
            <div className="bg-white p-6 rounded-lg shadow-md border">
                <h2 className="text-xl font-bold text-gray-800 mb-4">سفارش‌های من</h2>
                {userOrders.length > 0 ? (
                    <div className="space-y-3">
                    {userOrders.map(order => (
                        <div key={order.id} className="p-4 border rounded-lg flex flex-wrap justify-between items-center gap-4 bg-gray-50">
                            <div className="flex-grow">
                                <p className="font-semibold text-gray-700">شماره سفارش: <span className="font-mono text-gray-900">{order.id}</span></p>
                                <p className="text-sm text-gray-500">تاریخ: {new Date(order.date).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}</p>
                                <p className="font-bold text-lg text-blue-600 mt-2">{order.finalTotal.toLocaleString('fa-IR')} تومان</p>
                            </div>
                            <div className="flex items-center gap-x-2 w-full sm:w-auto">
                                <button onClick={() => handleReorder(order)} className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-x-2 bg-green-100 text-green-700 text-sm font-bold px-4 py-2 rounded-lg hover:bg-green-200 transition-colors">
                                    <RepeatIcon className="w-5 h-5" />
                                    <span>سفارش مجدد</span>
                                </button>
                                <button onClick={() => setSelectedOrder(order)} className="flex-grow sm:flex-grow-0 bg-blue-100 text-blue-700 text-sm font-bold px-4 py-2 rounded-lg hover:bg-blue-200 transition-colors">
                                    مشاهده جزئیات
                                </button>
                            </div>
                        </div>
                    ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-4">شما تاکنون سفارشی ثبت نکرده‌اید.</p>
                )}
            </div>
            
            {/* Support Tickets Card */}
            <div className="bg-white p-6 rounded-lg shadow-md border">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-800">تیکت‌های پشتیبانی</h2>
                    <button onClick={() => setCreateTicketModalOpen(true)} className="flex items-center gap-x-2 bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700">
                        <TicketIcon className="w-5 h-5" />
                        <span>تیکت جدید</span>
                    </button>
                </div>
                 {userTickets.length > 0 ? (
                    <div className="space-y-3">
                    {userTickets.map(ticket => (
                        <div key={ticket.id} className="p-4 border rounded-lg flex flex-wrap justify-between items-center gap-4 bg-gray-50 cursor-pointer hover:bg-gray-100" onClick={() => setSelectedTicket(ticket)}>
                            <div className="flex-grow">
                                <div className="flex items-center gap-x-3 mb-1">
                                    <p className="font-semibold text-gray-800">{ticket.subject}</p>
                                    {getStatusChip(ticket.status)}
                                </div>
                                <p className="text-sm text-gray-500">آخرین بروزرسانی: {new Date(ticket.messages.slice(-1)[0].timestamp).toLocaleString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', numberingSystem: 'latn' })}</p>
                            </div>
                             <span className="text-sm font-semibold text-blue-600">مشاهده مکالمه &rarr;</span>
                        </div>
                    ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-4">شما تاکنون تیکتی ثبت نکرده‌اید.</p>
                )}
            </div>

        </div>

        {/* Modals Render */}
        {isEditModalOpen && <EditProfileModal onClose={() => setEditModalOpen(false)} />}
        <OrderInvoiceModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
        {isCreateTicketModalOpen && <CreateTicketModal onClose={() => setCreateTicketModalOpen(false)} />}
        {selectedTicket && <ViewTicketModal ticket={selectedTicket} onClose={() => setSelectedTicket(null)} />}
    </>
  );
};

const StatCard: React.FC<{title: string, value: string, unit?: string}> = ({ title, value, unit }) => (
    <div className="bg-white p-4 rounded-lg shadow-md border text-center">
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-blue-600 mt-1">
            {value} <span className="text-base font-medium">{unit}</span>
        </p>
    </div>
);


export default ProfilePage;