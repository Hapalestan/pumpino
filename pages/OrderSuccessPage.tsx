import React from 'react';
import type { Order } from '../types.ts';
import CheckCircleIcon from '../components/icons/CheckCircleIcon.tsx';

interface OrderSuccessPageProps {
  order: Order;
  onGoHome: () => void;
}

const shippingMethodNames: Record<string, string> = {
    pickup: 'تحویل حضوری',
    courier: 'پیک موتوری',
    tipax: 'تیپاکس',
    freight: 'باربری'
};

const OrderSuccessPage: React.FC<OrderSuccessPageProps> = ({ order, onGoHome }) => {
  return (
    <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-xl p-6 md:p-10 animate-fade-in">
        <div className="text-center">
            <CheckCircleIcon className="w-20 h-20 text-green-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-3">سفارش شما با موفقیت ثبت شد!</h1>
            <p className="text-gray-600 mb-2">از خرید شما سپاسگزاریم. سفارش شما با شماره <span className="font-bold font-mono text-blue-600">{order.id}</span> در حال پردازش است.</p>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
                به زودی خلاصه‌ای از سفارش به شماره موبایل شما پیامک خواهد شد.
            </p>
        </div>

        <div className="border rounded-lg p-4 md:p-6 text-right my-6 bg-gray-50/50 space-y-6">
            <div>
                 <h2 className="font-bold text-lg mb-3">خلاصه سفارش</h2>
                 <div className="space-y-2 border-b pb-4">
                    {order.items.map(item => (
                        <div key={item.id} className="flex justify-between items-center text-sm">
                            <span className="font-medium text-gray-700">{item.name} (x{item.quantity})</span>
                            <span className="text-gray-600 font-mono">{(item.price * item.quantity).toLocaleString('fa-IR')} ت</span>
                        </div>
                    ))}
                 </div>
                 <div className="flex justify-between items-center font-bold pt-3">
                     <span>مبلغ کل پرداخت شده:</span>
                     <span className="text-blue-600 text-lg">{order.finalTotal.toLocaleString('fa-IR')} تومان</span>
                 </div>
            </div>
            
             <div>
                 <h2 className="font-bold text-lg mb-3">اطلاعات ارسال</h2>
                 <div className="text-sm text-gray-700 space-y-2">
                     <p><span className="font-semibold">گیرنده:</span> {order.shippingInfo.name}</p>
                     <p><span className="font-semibold">آدرس:</span> {order.shippingInfo.address}</p>
                     <p><span className="font-semibold">موبایل:</span> {order.shippingInfo.mobile}</p>
                     <p><span className="font-semibold">روش ارسال:</span> {shippingMethodNames[order.shippingMethod]}</p>
                 </div>
            </div>
        </div>
      
        <div className="text-center">
            <button 
            onClick={onGoHome} 
            className="bg-blue-600 text-white font-bold py-3 px-8 rounded-lg text-lg hover:bg-blue-700 transition-transform hover:scale-105 inline-block"
            >
            بازگشت به صفحه اصلی
            </button>
        </div>
    </div>
  );
};

export default OrderSuccessPage;
