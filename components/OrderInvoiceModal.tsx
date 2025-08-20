import React, { useMemo } from 'react';
import type { Order } from '../types.ts';
import { useAuth } from '../context/AuthContext.tsx';
import CloseIcon from './icons/CloseIcon.tsx';
import PrintIcon from './icons/PrintIcon.tsx';
import PumpinoLogo from './icons/PumpinoLogo.tsx';

interface OrderInvoiceModalProps {
  order: Order | null;
  onClose: () => void;
}

const OrderInvoiceModal: React.FC<OrderInvoiceModalProps> = ({ order, onClose }) => {
  const { user } = useAuth();

  const previousBalance = useMemo(() => {
    if (!user || user.mobile !== order?.userMobile) return 0;
    
    const totalDeposits = user.transactions
      .filter(t => t.type === 'deposit')
      .reduce((sum, t) => sum + t.amount, 0);
      
    const totalPayments = user.transactions
      .filter(t => t.type === 'payment')
      .reduce((sum, t) => sum + t.amount, 0);

    // If positive, it's a debt. If negative, it's a credit.
    return (totalPayments - totalDeposits);
  }, [user, order]);

  if (!order) return null;

  const formattedOrderId = order.id.slice(-5).padStart(5, '0');
  const orderDate = new Date(order.date);
  const formattedDate = orderDate.toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' });
  const formattedTime = orderDate.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', hour12: false, numberingSystem: 'latn' });

  const totalPayable = order.finalTotal + previousBalance;

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    const itemsText = order.items.map(item => `- ${item.name} (تعداد: ${item.quantity}) = ${(item.price * item.quantity).toLocaleString('fa-IR')}`).join('\n');
    const shareText = `فاکتور فروشگاه پمپینو\nشماره سفارش: ${formattedOrderId}\nتاریخ: ${formattedDate}\nمبلغ کل: ${totalPayable.toLocaleString('fa-IR')} تومان\n\nاقلام:\n${itemsText}`;
    
    try {
      await navigator.clipboard.writeText(shareText);
      alert('اطلاعات فاکتور در کلیپ‌بورد شما کپی شد.');
    } catch (err) {
      console.error('Error sharing:', err);
      alert('متاسفانه امکان کپی اطلاعات وجود ندارد.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-3xl relative" onClick={(e) => e.stopPropagation()}>
        
        {/* Printable Invoice Area - Styled to resemble A5 proportions */}
        <div id="printable-user-invoice" className="p-6 bg-white text-black text-xs w-full">
          {/* Header */}
          <header className="flex justify-between items-center pb-4 border-b border-gray-200">
            <div className="text-left text-black">
              <h1 className="text-xl font-bold text-black">فاکتور فروش</h1>
              <p className="mt-1 text-black">شماره سفارش: <span className="font-mono">{formattedOrderId}</span></p>
              <p className="text-black">تاریخ: {formattedDate} | ساعت: {formattedTime}</p>
            </div>
            <div className="flex flex-col items-end">
                <PumpinoLogo className="h-12 w-auto" />
            </div>
          </header>

          {/* Seller/Buyer Info */}
          <section className="grid grid-cols-2 gap-4 my-4 text-[11px] text-black">
            <div className="space-y-1">
              <p className="font-bold">فروشنده:</p>
              <p>فروشگاه پمپینو</p>
              <p>آدرس: تهران، خیابان سعدی، پلاک ۱۲۳</p>
              <p>تلفن: ۰۲۱-۱۲۳۴۵۶۷۸</p>
            </div>
            <div className="border-s-2 border-gray-200 ps-4 space-y-1">
              <p className="font-bold">خریدار:</p>
              <p>{order.shippingInfo.name}</p>
              <p>{order.shippingInfo.address}</p>
              <p>{order.shippingInfo.mobile}</p>
            </div>
          </section>

          {/* Items Table */}
          <section className="min-h-[250px]">
            <table className="w-full border-collapse text-xs text-black">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border p-2 text-right w-[5%] font-bold">ردیف</th>
                  <th className="border p-2 text-right w-[45%] font-bold">شرح کالا</th>
                  <th className="border p-2 text-center w-[10%] font-bold">تعداد</th>
                  <th className="border p-2 text-center w-[20%] font-bold">قیمت واحد (تومان)</th>
                  <th className="border p-2 text-center w-[20%] font-bold">قیمت کل (تومان)</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, index) => (
                  <tr key={item.id} className="align-top">
                    <td className="border p-2 text-center">{index + 1}</td>
                    <td className="border p-2">
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-black/80 text-[10px] mt-1">{item.description}</p>
                    </td>
                    <td className="border p-2 text-center">{item.quantity}</td>
                    <td className="border p-2 text-center">{item.price.toLocaleString('fa-IR')}</td>
                    <td className="border p-2 text-center font-semibold">{(item.price * item.quantity).toLocaleString('fa-IR')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* Footer with Totals and Messages */}
          <footer className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-5 gap-4 text-black">
            <div className="col-span-3 text-[10px] space-y-2">
                <p className="font-bold text-xs">توضیحات:</p>
                <ul className="list-disc list-inside">
                    <li>جنس فروخته شده پس گرفته نمی‌شود.</li>
                    <li>اعتبار این فاکتور ۷۲ ساعت می‌باشد.</li>
                </ul>
            </div>
            <div className="col-span-2 text-xs space-y-1">
                <div className="flex justify-between p-1 border-b"><span>جمع کل</span><span>{order.total.toLocaleString('fa-IR')}</span></div>
                <div className="flex justify-between p-1 border-b"><span>تخفیف</span><span>{order.discount.toLocaleString('fa-IR')}</span></div>
                <div className="flex justify-between p-1 border-b">
                  <span className="font-semibold">بدهی / بستانکاری قبلی</span>
                  <span className="font-semibold">{previousBalance.toLocaleString('fa-IR')}</span>
                </div>
                <div className="flex justify-between p-2 mt-1 bg-gray-100 rounded font-bold">
                  <span>مبلغ قابل پرداخت</span>
                  <span>{totalPayable.toLocaleString('fa-IR')} تومان</span>
                </div>
            </div>
          </footer>
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-gray-50 border-t rounded-b-lg flex justify-between items-center no-print">
            <div className="flex items-center gap-x-2">
                <button
                    onClick={handlePrint}
                    className="flex items-center space-s-2 bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <PrintIcon className="w-5 h-5"/>
                    <span>چاپ</span>
                </button>
                 <button
                    onClick={handleShare}
                    className="bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
                >
                    کپی اطلاعات
                </button>
            </div>
            <button
                onClick={onClose}
                className="text-gray-600 font-semibold py-2 px-4 rounded-lg hover:bg-gray-200"
            >
                بستن
            </button>
        </div>
        <button onClick={onClose} className="absolute top-4 end-4 text-gray-400 hover:text-gray-700 no-print" aria-label="بستن">
          <CloseIcon className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default OrderInvoiceModal;