import React from 'react';
import { useSubscription } from '../context/SubscriptionContext.tsx';
import BellIcon from './icons/BellIcon.tsx';

interface PriceAlertToggleProps {
  productId: number;
}

const PriceAlertToggle: React.FC<PriceAlertToggleProps> = ({ productId }) => {
  const { subscribe, unsubscribe, isSubscribed } = useSubscription();
  const subscribed = isSubscribed(productId);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (subscribed) {
      unsubscribe(productId);
    } else {
      subscribe(productId);
    }
  };

  return (
    <button
      onClick={handleClick}
      title={subscribed ? 'لغو اعلان تغییر قیمت' : 'اطلاع از تغییر قیمت'}
      className={`p-2 rounded-full transition-colors duration-200 ${
        subscribed 
        ? 'text-yellow-500 bg-yellow-100 hover:bg-yellow-200' 
        : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
      }`}
      aria-label="اعلان تغییر قیمت"
    >
      <BellIcon isSubscribed={subscribed} className="w-5 h-5" />
    </button>
  );
};

export default PriceAlertToggle;
