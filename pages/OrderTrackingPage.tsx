

import React from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRequestTracking } from '../context/RequestTrackingContext.tsx';
import type { RequestedOrder } from '../types.ts';
import OrderStatusIndicator from '../components/OrderStatusIndicator.tsx';

const OrderTrackingPage: React.FC = () => {
    const { user, isAuthenticated } = useAuth();
    const { requestedOrders } = useRequestTracking();

    if (!isAuthenticated || !user) {
        return (
            <div className="text-center py-20">
                <h1 className="text-2xl font-bold mb-4">پیگیری سفارشات</h1>
                <p className="text-gray-600">برای مشاهده این صفحه، لطفا ابتدا وارد حساب کاربری خود شوید.</p>
            </div>
        );
    }
    
    const userOrders = requestedOrders.filter(order => order.userMobile === user.mobile);

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            <div className="text-center">
                <h1 className="text-3xl font-bold text-gray-800">پیگیری سفارشات کالاهای ناموجود</h1>
                <p className="text-gray-600 mt-2">در این بخش می‌توانید وضعیت درخواست‌های خود را مشاهده کنید.</p>
            </div>

            {userOrders.length > 0 ? (
                <div className="space-y-6">
                    {userOrders.map(order => (
                        <div key={order.id} className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                            <div className="flex flex-wrap justify-between items-center mb-4 pb-4 border-b">
                                <div>
                                    <p className="font-bold text-lg">شماره درخواست: <span className="font-mono text-blue-600">{order.id}</span></p>
                                    <p className="text-sm text-gray-500">تاریخ ثبت: {new Date(order.date).toLocaleString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}</p>
                                </div>
                                <div className={`px-3 py-1 text-sm font-semibold rounded-full ${order.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                    {order.status}
                                </div>
                            </div>
                            
                            <div className="mb-4">
                                <h3 className="font-semibold mb-3">وضعیت</h3>
                                <OrderStatusIndicator currentStatus={order.status} />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h3 className="font-semibold mb-2">اقلام درخواستی</h3>
                                    <ul className="space-y-2 text-sm">
                                        {order.items.map(item => (
                                            <li key={item.id} className="flex justify-between p-2 bg-gray-50 rounded-md">
                                                <span>{item.name}</span>
                                                <span className="text-gray-600">تعداد: {item.quantity}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div>
                                     <h3 className="font-semibold mb-2">یادداشت کارشناس</h3>
                                     {order.adminNotes || order.quotedPrice ? (
                                        <div className="bg-blue-50 border border-blue-200 p-3 rounded-md text-sm space-y-2">
                                            {order.quotedPrice && (
                                                <p><span className="font-bold">قیمت اعلامی:</span> <span className="text-blue-700 font-semibold">{order.quotedPrice.toLocaleString('fa-IR')} تومان</span></p>
                                            )}
                                            {order.adminNotes && (
                                                <p>{order.adminNotes}</p>
                                            )}
                                        </div>
                                     ) : (
                                        <p className="text-sm text-gray-500">هنوز یادداشتی ثبت نشده است.</p>
                                     )}
                                </div>
                            </div>

                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 bg-white rounded-lg shadow-md">
                    <p className="text-gray-600">شما هیچ درخواست فعالی برای کالاهای ناموجود ندارید.</p>
                </div>
            )}
        </div>
    );
};

export default OrderTrackingPage;