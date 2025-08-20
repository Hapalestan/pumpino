import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import type { ShippingInfo, ShippingMethod } from '../types.ts';
import TruckIcon from '../components/icons/TruckIcon.tsx';

interface CheckoutPageProps {
  onPlaceOrder: (shippingInfo: ShippingInfo, shippingMethod: ShippingMethod) => void;
  onBack: () => void;
}

const shippingMethods: { id: ShippingMethod; name: string; description: string }[] = [
  { id: 'pickup', name: 'تحویل حضوری', description: 'مراجعه به انبار و دریافت کالا' },
  { id: 'courier', name: 'پیک موتوری', description: 'ارسال سریع در محدوده شهر' },
  { id: 'tipax', name: 'تیپاکس', description: 'ارسال به سراسر کشور (۱ تا ۳ روز کاری)' },
  { id: 'freight', name: 'باربری', description: 'مناسب برای سفارشات حجیم و سنگین' },
];

const CheckoutPage: React.FC<CheckoutPageProps> = ({ onPlaceOrder, onBack }) => {
  const { cartItems, cartTotal } = useCart();
  const { user } = useAuth();

  const [shippingInfo, setShippingInfo] = useState<ShippingInfo>({
    name: '',
    address: '',
    mobile: '',
  });
  const [useAlternate, setUseAlternate] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<ShippingMethod>('tipax');

  useEffect(() => {
    if (user && !useAlternate) {
      setShippingInfo({
        name: user.name,
        address: user.address,
        mobile: user.mobile,
      });
    } else if (useAlternate) {
      setShippingInfo({ name: '', address: '', mobile: '' });
    }
  }, [user, useAlternate]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setShippingInfo(prev => ({...prev, [name]: value}));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple validation
    if (!shippingInfo.name || !shippingInfo.address || !shippingInfo.mobile) {
      alert('لطفا تمام فیلدهای اطلاعات ارسال را پر کنید.');
      return;
    }
    onPlaceOrder(shippingInfo, selectedMethod);
  };
  
  if (cartItems.length === 0) {
      return (
          <div className="text-center py-20">
              <h1 className="text-2xl font-bold mb-4">سبد خرید شما خالی است</h1>
              <p className="text-gray-600 mb-6">برای ادامه، لطفا ابتدا محصولی به سبد خرید خود اضافه کنید.</p>
              <button onClick={onBack} className="bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700">
                  بازگشت به فروشگاه
              </button>
          </div>
      )
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
      {/* Main Content */}
      <div className="lg:col-span-2 space-y-6">
        {/* Shipping Details */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold mb-4">۱. اطلاعات ارسال</h2>
          <div className="flex items-center mb-4">
              <input type="checkbox" id="useAlternate" checked={useAlternate} onChange={e => setUseAlternate(e.target.checked)} className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500" />
              <label htmlFor="useAlternate" className="ms-2 text-sm font-medium text-gray-900">ارسال به آدرس و شماره موبایل دیگر</label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">نام و نام خانوادگی گیرنده</label>
              <input type="text" name="name" id="name" value={shippingInfo.name} onChange={handleInputChange} className="w-full border-gray-300 rounded-md shadow-sm bg-white disabled:bg-white" required disabled={!useAlternate && !!user} />
            </div>
            <div>
              <label htmlFor="mobile" className="block text-sm font-medium text-gray-700 mb-1">شماره موبایل</label>
              <input type="tel" name="mobile" id="mobile" value={shippingInfo.mobile} onChange={handleInputChange} className="w-full border-gray-300 rounded-md shadow-sm bg-white" required />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">آدرس دقیق</label>
              <textarea name="address" id="address" rows={3} value={shippingInfo.address} onChange={handleInputChange} className="w-full border-gray-300 rounded-md shadow-sm bg-white disabled:bg-white" required disabled={!useAlternate && !!user}></textarea>
            </div>
          </div>
        </div>

        {/* Shipping Method */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold mb-4">۲. روش ارسال</h2>
          <div className="space-y-3">
            {shippingMethods.map(method => (
                <label key={method.id} htmlFor={method.id} className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${selectedMethod === method.id ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-500' : 'border-gray-300 hover:border-gray-400'}`}>
                    <input type="radio" name="shippingMethod" id={method.id} value={method.id} checked={selectedMethod === method.id} onChange={() => setSelectedMethod(method.id)} className="w-5 h-5 text-blue-600 focus:ring-blue-500" />
                    <div className="ms-4">
                        <p className="font-semibold text-gray-800">{method.name}</p>
                        <p className="text-sm text-gray-500">{method.description}</p>
                    </div>
                </label>
            ))}
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className="lg:col-span-1">
        <div className="bg-white p-6 rounded-lg shadow-md sticky top-28">
            <h2 className="text-xl font-bold mb-4 border-b pb-3">خلاصه سفارش</h2>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-2 mb-4">
                {cartItems.map(item => (
                    <div key={item.id} className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">{item.name} <span className="font-mono">x{item.quantity}</span></span>
                        <span className="font-semibold text-gray-800">{(item.price * item.quantity).toLocaleString('fa-IR')}</span>
                    </div>
                ))}
            </div>
             <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-base">
                    <span className="text-gray-600">جمع جزء:</span>
                    <span className="font-semibold">{cartTotal.toLocaleString('fa-IR')} تومان</span>
                </div>
                <div className="flex justify-between text-base">
                    <span className="text-gray-600">هزینه ارسال:</span>
                    <span className="font-semibold">وابسته به روش</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-blue-600 pt-2 border-t">
                    <span>مبلغ نهایی:</span>
                    <span>{cartTotal.toLocaleString('fa-IR')} تومان</span>
                </div>
            </div>
            <button type="submit" className="w-full mt-6 bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                پرداخت و ثبت نهایی
            </button>
             <button type="button" onClick={onBack} className="w-full text-center text-gray-600 hover:text-blue-600 mt-3 font-medium text-sm">
                بازگشت به سبد خرید
            </button>
        </div>
      </div>
    </form>
  );
};

export default CheckoutPage;