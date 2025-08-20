import React, { useState } from 'react';
import { useActivity } from '../context/ActivityContext.tsx';
import { useOrderHistory } from '../context/OrderHistoryContext.tsx';
import type { Order, UserActivity } from '../types.ts';
import OrderInvoiceModal from './OrderInvoiceModal.tsx';
import CloseIcon from './icons/CloseIcon.tsx';

interface ActivityCenterProps {
    isOpen: boolean;
    onClose: () => void;
}

const timeSince = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " سال پیش";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " ماه پیش";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " روز پیش";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " ساعت پیش";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " دقیقه پیش";
    return "همین الان";
};

const ActivityCenter: React.FC<ActivityCenterProps> = ({ isOpen, onClose }) => {
    const { activities } = useActivity();
    const { orders } = useOrderHistory();
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    const handleOrderClick = (orderId: string) => {
        const order = orders.find(o => o.id === orderId);
        if (order) {
            setSelectedOrder(order);
        }
    };
    
    if (!isOpen) return null;

    return (
        <>
            <div 
                className="fixed inset-0 bg-black bg-opacity-20 z-30"
                onClick={onClose}
            ></div>
            <div className="absolute top-full end-0 mt-2 w-full max-w-sm bg-white rounded-lg shadow-xl ring-1 ring-black ring-opacity-5 z-50 animate-fade-in-up">
                <div className="flex justify-between items-center p-3 border-b">
                    <h3 className="font-bold text-gray-800">مرکز رویدادها</h3>
                    <button onClick={onClose} className="p-1 text-gray-500 hover:text-gray-800"><CloseIcon className="w-5 h-5"/></button>
                </div>
                <div className="max-h-96 overflow-y-auto">
                    {activities.length > 0 ? (
                        activities.map(activity => (
                             <div key={activity.id} className="p-3 border-b hover:bg-gray-50">
                                <p className="text-sm text-gray-700">{activity.message}</p>
                                {activity.type === 'order_placed' && activity.orderId && (
                                    <button 
                                        onClick={() => handleOrderClick(activity.orderId!)}
                                        className="text-xs text-blue-600 hover:underline font-semibold"
                                    >
                                        مشاهده فاکتور
                                    </button>
                                )}
                                <p className="text-xs text-gray-400 mt-1 text-left">{timeSince(new Date(activity.timestamp))}</p>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-gray-500 py-8">رویداد جدیدی وجود ندارد.</p>
                    )}
                </div>
            </div>
             {selectedOrder && <OrderInvoiceModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />}
        </>
    );
};

export default ActivityCenter;