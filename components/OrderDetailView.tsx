import React from 'react';
import type { Order } from '../types.ts';
import PrintIcon from './icons/PrintIcon.tsx';
import ShareIcon from './icons/ShareIcon.tsx';

interface OrderDetailViewProps {
  order: Order;
  onBack: () => void;
}

const shippingMethodNames: Record<string, string> = {
    pickup: 'تحویل حضوری',
    courier: 'پیک موتوری',
    tipax: 'تیپاکس',
    freight: 'باربری'
};

const OrderDetailView: React.FC<OrderDetailViewProps> = ({ order, onBack }) => {

    const handlePrint = () => {
        window.print();
    };
    
    const handleShare = async () => {
        const itemsText = order.items.map(item => `- ${item.name} (تعداد: ${item.quantity}) = ${(item.price * item.quantity).toLocaleString('fa-IR')} ت`).join('\n');
        const shareText = `فاکتور فروشگاه پمپینو\n` +
            `شماره سفارش: ${order.id}\n` +
            `تاریخ: ${new Date(order.date).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}\n` +
            `مشتری: ${order.shippingInfo.name}\n` +
            `مبلغ نهایی: ${order.finalTotal.toLocaleString('fa-IR')} تومان\n\n` +
            `اقلام:\n${itemsText}`;
        
        try {
            await navigator.clipboard.writeText(shareText);
            alert('اطلاعات فاکتور در کلیپ‌بورد شما کپی شد.');
        } catch (err) {
            console.error('Failed to copy: ', err);
            alert('خطا در کپی کردن اطلاعات.');
        }
    };


    return (
        <div>
            <div className="flex justify-between items-center mb-4 no-print">
                <button onClick={onBack} className="text-blue-600 hover:text-blue-800">&rarr; بازگشت</button>
                 <div className="flex items-center gap-x-2">
                    <button 
                        onClick={handleShare}
                        className="flex items-center space-s-2 bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
                    >
                        <ShareIcon className="w-5 h-5"/>
                        <span>اشتراک‌گذاری</span>
                    </button>
                    <button 
                        onClick={handlePrint} 
                        className="flex items-center space-s-2 bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <PrintIcon className="w-5 h-5"/>
                        <span>چاپ فاکتور</span>
                    </button>
                </div>
            </div>
            
            <div id="printable-invoice" className="bg-white border rounded-lg p-8">
                {/* Header */}
                <div className="flex justify-between items-start pb-4 border-b">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">فاکتور فروش</h2>
                        <p className="text-sm text-gray-500">فروشگاه پمپینو</p>
                    </div>
                    <div className="text-left">
                        <p><span className="font-semibold">شماره سفارش:</span> {order.id}</p>
                        <p><span className="font-semibold">تاریخ:</span> {new Date(order.date).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}</p>
                    </div>
                </div>

                {/* Customer & Shipping Info */}
                <div className="grid grid-cols-2 gap-8 my-6">
                    <div>
                        <h3 className="font-bold text-gray-600 mb-2">صورتحساب برای:</h3>
                        <p>{order.shippingInfo.name}</p>
                        <p>{order.shippingInfo.address}</p>
                        <p>{order.shippingInfo.mobile}</p>
                    </div>
                    <div className="text-left">
                         <h3 className="font-bold text-gray-600 mb-2">روش ارسال:</h3>
                         <p>{shippingMethodNames[order.shippingMethod]}</p>
                    </div>
                </div>

                {/* Items Table */}
                <table className="w-full text-right text-sm">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-3 font-semibold text-gray-600">محصول</th>
                            <th className="p-3 font-semibold text-gray-600 text-center">تعداد</th>
                            <th className="p-3 font-semibold text-gray-600">قیمت واحد</th>
                            <th className="p-3 font-semibold text-gray-600 text-left">مبلغ کل</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {order.items.map(item => (
                            <tr key={item.id}>
                                <td className="p-3">{item.name}</td>
                                <td className="p-3 text-center">{item.quantity}</td>
                                <td className="p-3">{item.price.toLocaleString('fa-IR')}</td>
                                <td className="p-3 text-left font-semibold">{(item.price * item.quantity).toLocaleString('fa-IR')}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                 {/* Totals */}
                <div className="mt-8 flex justify-end">
                    <div className="w-full max-w-xs space-y-2">
                        <div className="flex justify-between text-gray-700">
                            <span>جمع جزء:</span>
                            <span>{order.total.toLocaleString('fa-IR')} تومان</span>
                        </div>
                         <div className="flex justify-between text-gray-700">
                            <span>تخفیف:</span>
                            <span>{order.discount.toLocaleString('fa-IR')} تومان</span>
                        </div>
                        <div className="flex justify-between text-gray-800 font-bold text-lg border-t pt-2">
                            <span>مبلغ نهایی:</span>
                            <span className="text-blue-600">{order.finalTotal.toLocaleString('fa-IR')} تومان</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderDetailView;