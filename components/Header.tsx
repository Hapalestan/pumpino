import React, { useState } from 'react';
import { useCart } from '../context/CartContext.tsx';
import { useOrder } from '../context/OrderContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useActivity } from '../context/ActivityContext.tsx';
import CartIcon from './icons/CartIcon.tsx';
import OrderIcon from './icons/OrderIcon.tsx';
import PumpinoLogo from './icons/PumpinoLogo.tsx';
import UserIcon from './icons/UserIcon.tsx';
import NotificationBellIcon from './icons/NotificationBellIcon.tsx';
import UserMenu from './UserMenu.tsx';
import SearchBar from './SearchBar.tsx';
import type { Product } from '../types.ts';
import AdminMenu from './AdminMenu.tsx';
import ActivityCenter from './ActivityCenter.tsx';

interface HeaderProps {
  onCartClick: () => void;
  onOrderClick: () => void;
  onHomeClick: () => void;
  onLoginClick: () => void;
  products: Product[];
  onProductSelect: (product: Product) => void;
  onAdminClick: () => void;
  onCreditClick: () => void;
  onProfileClick: () => void;
  onOrderTrackingClick: () => void;
}

const Header: React.FC<HeaderProps> = (props) => {
  const { 
    onCartClick, 
    onOrderClick, 
    onHomeClick, 
    onLoginClick, 
    products, 
    onProductSelect, 
    onAdminClick, 
    onCreditClick, 
    onProfileClick,
    onOrderTrackingClick
  } = props;
  const { cartCount } = useCart();
  const { orderCount } = useOrder();
  const { isAuthenticated, user, isAdmin, logout } = useAuth();
  const { unreadCount, markAllAsRead } = useActivity();
  const [isActivityCenterOpen, setActivityCenterOpen] = useState(false);
  
  const handleBellClick = () => {
      setActivityCenterOpen(prev => !prev);
      if (!isActivityCenterOpen && unreadCount > 0) {
          markAllAsRead();
      }
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-y-3 gap-x-4 py-3 md:h-20 md:flex-nowrap">
          
          <div 
            className="flex items-center cursor-pointer flex-shrink-0"
            onClick={onHomeClick}
          >
            <PumpinoLogo className="h-10 w-auto" />
          </div>
          
          <div className="w-full md:w-auto md:flex-grow md:flex md:justify-center md:px-4 order-3 md:order-2">
            <SearchBar products={products} onProductSelect={onProductSelect} />
          </div>

          <div className="flex items-center space-s-2 sm:space-s-4 flex-shrink-0 order-2 md:order-3">
            {isAuthenticated ? (
               <div className="flex items-center space-s-2 sm:space-s-4">
                 {isAdmin && <AdminMenu onAdminClick={onAdminClick} />}
                 <UserMenu 
                    user={user}
                    onProfileClick={onProfileClick}
                    onCreditClick={onCreditClick}
                    onOrderTrackingClick={onOrderTrackingClick}
                    onLogout={logout}
                 />
                 <div className="h-8 border-s border-gray-200 mx-2"></div>
                 <button onClick={handleBellClick} className="relative p-2 text-gray-600 hover:text-blue-600 rounded-full hover:bg-gray-100 transition-colors">
                    <NotificationBellIcon className="h-7 w-7" />
                     {unreadCount > 0 && (
                        <span className="absolute top-0 start-0 block h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center transform -translate-x-1/3 -translate-y-1/3">
                            {unreadCount}
                        </span>
                     )}
                 </button>
               </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="flex items-center space-s-2 text-gray-600 hover:text-blue-600 transition-colors"
                aria-label="ورود یا ثبت نام"
              >
                <UserIcon className="h-6 w-6" />
                <span className="font-medium">ورود | ثبت نام</span>
              </button>
            )}

            <div className="h-8 border-s border-gray-200 mx-2"></div>

            <button
              onClick={onOrderClick}
              className="relative p-2 text-gray-600 hover:text-blue-600 rounded-full hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              aria-label="سبد سفارش"
            >
              <OrderIcon className="h-7 w-7" />
              {orderCount > 0 && (
                <span className="absolute top-0 start-0 block h-5 w-5 rounded-full bg-yellow-500 text-white text-xs flex items-center justify-center transform -translate-x-1/3 -translate-y-1/3">
                  {orderCount}
                </span>
              )}
            </button>
            
            <button
              onClick={onCartClick}
              className="relative p-2 text-gray-600 hover:text-blue-600 rounded-full hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              aria-label="سبد خرید"
            >
              <CartIcon className="h-7 w-7" />
              {cartCount > 0 && (
                <span className="absolute top-0 start-0 block h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center transform -translate-x-1/3 -translate-y-1/3">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
      {isAuthenticated && <ActivityCenter isOpen={isActivityCenterOpen} onClose={() => setActivityCenterOpen(false)} />}
    </header>
  );
};

export default Header;