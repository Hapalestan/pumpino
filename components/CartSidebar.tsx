import React from 'react';
import { useCart } from '../context/CartContext.tsx';
import CloseIcon from './icons/CloseIcon.tsx';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
  isShopActive: boolean;
}

const CartSidebar: React.FC<CartSidebarProps> = ({ isOpen, onClose, onCheckout, isShopActive }) => {
  const { cartItems, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount } = useCart();

  const handleQuantityChange = (itemId: number, value: string) => {
    const quantity = parseInt(value, 10);
    if (!isNaN(quantity)) {
        updateQuantity(itemId, quantity);
    } else if (value === '') {
        // Allow user to clear input before typing new number
        // You might want a blur event to handle empty input, e.g., default to 1 or remove.
        // For now, we wait for a valid number.
    }
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      ></div>
      {/* Sidebar */}
      <aside
        className={`fixed top-0 start-0 h-full w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-heading"
      >
        {/* Header */}
        <header className="flex items-center justify-between p-4 border-b">
          <h2 id="cart-heading" className="text-xl font-bold text-gray-800">سبد خرید ({cartCount})</h2>
          <button onClick={onClose} className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors" aria-label="بستن سبد خرید">
            <CloseIcon className="w-6 h-6" />
          </button>
        </header>
        
        {/* Cart Content */}
        {cartItems.length > 0 ? (
          <>
            {/* Cart Items */}
            <div className="flex-grow overflow-y-auto p-4 space-y-4">
              {cartItems.map((item) => {
                const hasDiscount = item.discountPercent && item.discountPercent > 0;
                const finalPrice = hasDiscount ? item.price * (1 - (item.discountPercent ?? 0) / 100) : item.price;

                return (
                  <div key={item.id} className="flex items-start space-s-4 bg-gray-50 p-3 rounded-lg">
                    <img src={item.imageUrl} alt={item.name} className="w-24 h-24 object-cover rounded-md border" />
                    <div className="flex-grow flex flex-col h-24">
                      <div className="flex justify-between items-start">
                          <h3 className="font-semibold text-gray-800 flex-1 me-2">{item.name}</h3>
                          <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500 p-1" aria-label={`حذف ${item.name}`}>
                             <CloseIcon className="w-5 h-5"/>
                          </button>
                      </div>
                      {hasDiscount ? (
                        <div>
                          <p className="text-sm text-red-600 font-semibold">{finalPrice.toLocaleString('fa-IR')} تومان</p>
                          <p className="text-xs text-gray-500"><del>{item.price.toLocaleString('fa-IR')}</del></p>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 mt-1">
                          {item.price.toLocaleString('fa-IR')} تومان
                        </p>
                      )}
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center border rounded-md bg-white">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="px-3 py-1 text-lg font-bold text-gray-500 hover:bg-gray-100 rounded-e-md">-</button>
                          <input
                            type="number"
                            className="w-12 text-center font-semibold border-0 bg-transparent focus:ring-0"
                            value={item.quantity}
                            onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                            onBlur={(e) => { if (e.target.value === '') updateQuantity(item.id, 1);}} // Reverts to 1 if left empty
                            aria-label={`تعداد ${item.name}`}
                            min="1"
                          />
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="px-3 py-1 text-lg font-bold text-gray-500 hover:bg-gray-100 rounded-s-md">+</button>
                        </div>
                        <p className="font-semibold text-gray-900">
                          {(finalPrice * item.quantity).toLocaleString('fa-IR')} ت
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            {/* Footer */}
            <footer className="p-4 border-t bg-white">
              <div className="flex justify-between items-center mb-2">
                 <h3 className="text-lg font-semibold text-gray-800">جمع کل:</h3>
                 <p className="text-xl font-bold text-blue-600">{cartTotal.toLocaleString('fa-IR')} تومان</p>
              </div>
               <p className="text-sm text-gray-500 mb-4">هزینه ارسال در مرحله بعد محاسبه خواهد شد.</p>
               {!isShopActive && (
                 <div className="bg-red-100 border border-red-200 text-red-700 text-sm p-3 rounded-md mb-4 text-center">
                    فروشگاه موقتاً غیرفعال است. امکان تسویه حساب وجود ندارد.
                 </div>
               )}
              <button 
                onClick={onCheckout}
                disabled={!isShopActive}
                className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                ادامه جهت تسویه حساب
              </button>
              <button 
                onClick={clearCart} 
                className="w-full text-center text-red-500 hover:text-red-700 mt-3 font-medium text-sm"
              >
                خالی کردن سبد خرید
              </button>
            </footer>
          </>
        ) : (
          <div className="flex-grow flex flex-col items-center justify-center text-center p-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-24 h-24 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">سبد خرید شما خالی است</h3>
            <p className="text-gray-500 mb-6 max-w-xs">به نظر می‌رسد هنوز محصولی به سبد خرید خود اضافه نکرده‌اید.</p>
            <button onClick={onClose} className="bg-blue-600 text-white font-semibold px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors">
              ادامه خرید
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

export default CartSidebar;
