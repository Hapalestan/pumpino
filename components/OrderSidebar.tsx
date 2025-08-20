import React from 'react';
import { useOrder } from '../context/OrderContext.tsx';
import CloseIcon from './icons/CloseIcon.tsx';
import OrderIcon from './icons/OrderIcon.tsx';

interface OrderSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderSubmit: () => void;
  isShopActive: boolean;
}

const OrderSidebar: React.FC<OrderSidebarProps> = ({ isOpen, onClose, onOrderSubmit, isShopActive }) => {
  const { orderItems, removeFromOrder, updateQuantity, clearOrder, orderCount } = useOrder();

  return (
    <>
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      ></div>
      <aside
        className={`fixed top-0 start-0 h-full w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-heading"
      >
        <header className="flex items-center justify-between p-4 border-b">
          <h2 id="order-heading" className="text-xl font-bold text-gray-800">سبد سفارش ({orderCount})</h2>
          <button onClick={onClose} className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors" aria-label="بستن سبد سفارش">
            <CloseIcon className="w-6 h-6" />
          </button>
        </header>
        
        {orderItems.length > 0 ? (
          <>
            <div className="flex-grow overflow-y-auto p-4 space-y-4">
              {orderItems.map((item) => (
                <div key={item.id} className="flex items-start space-s-4 bg-gray-50 p-3 rounded-lg">
                  <img src={item.imageUrl} alt={item.name} className="w-24 h-24 object-cover rounded-md border" />
                  <div className="flex-grow flex flex-col h-24">
                    <div className="flex justify-between items-start">
                        <h3 className="font-semibold text-gray-800 flex-1 me-2">{item.name}</h3>
                        <button onClick={() => removeFromOrder(item.id)} className="text-gray-400 hover:text-red-500 p-1" aria-label={`حذف ${item.name}`}>
                           <CloseIcon className="w-5 h-5"/>
                        </button>
                    </div>
                    <p className="text-sm text-yellow-600 mt-1 font-medium">
                      ناموجود
                    </p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center border rounded-md bg-white">
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="px-3 py-1 text-lg font-bold text-gray-500 hover:bg-gray-100 rounded-e-md">-</button>
                        <span className="px-4 text-sm font-semibold">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="px-3 py-1 text-lg font-bold text-gray-500 hover:bg-gray-100 rounded-s-md">+</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <footer className="p-4 border-t bg-white">
               <p className="text-sm text-gray-600 bg-yellow-50 p-3 rounded-md border border-yellow-200 mb-4">
                 توجه: محصولات موجود در این سبد ناموجود هستند. پس از ثبت نهایی، درخواست شما بررسی شده و قیمت و زمان تحویل به شما اطلاع داده خواهد شد.
               </p>
                {!isShopActive && (
                 <div className="bg-red-100 border border-red-200 text-red-700 text-sm p-3 rounded-md mb-4 text-center">
                    فروشگاه موقتاً غیرفعال است. امکان ثبت درخواست وجود ندارد.
                 </div>
               )}
              <button 
                onClick={onOrderSubmit}
                disabled={!isShopActive}
                className="w-full bg-yellow-500 text-white font-bold py-3 rounded-lg hover:bg-yellow-600 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                ثبت نهایی سفارش
              </button>
              <button 
                onClick={clearOrder} 
                className="w-full text-center text-red-500 hover:text-red-700 mt-3 font-medium text-sm"
              >
                خالی کردن سبد سفارش
              </button>
            </footer>
          </>
        ) : (
          <div className="flex-grow flex flex-col items-center justify-center text-center p-6">
            <OrderIcon className="w-24 h-24 text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">سبد سفارش شما خالی است</h3>
            <p className="text-gray-500 mb-6 max-w-xs">شما می‌توانید محصولات ناموجود را به این سبد اضافه کرده و درخواست خود را ثبت کنید.</p>
            <button onClick={onClose} className="bg-blue-600 text-white font-semibold px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors">
              بازگشت به فروشگاه
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

export default OrderSidebar;
