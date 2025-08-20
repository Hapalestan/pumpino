
import React from 'react';
import type { RequestedOrderStatus } from '../types.ts';
import CheckCircleIcon from './icons/CheckCircleIcon.tsx';

interface OrderStatusIndicatorProps {
  currentStatus: RequestedOrderStatus;
}

const OrderStatusIndicator: React.FC<OrderStatusIndicatorProps> = ({ currentStatus }) => {
  const statuses: RequestedOrderStatus[] = ['submitted', 'reviewing', 'priced', 'completed'];
  const currentIndex = statuses.indexOf(currentStatus);

  if (currentStatus === 'rejected') {
      return (
          <div className="p-3 bg-red-50 text-red-700 font-semibold rounded-md text-center">
              متاسفانه این درخواست رد شده است.
          </div>
      )
  }

  return (
    <div className="flex items-center w-full">
      {statuses.map((status, index) => {
        const isCompleted = index < currentIndex;
        const isActive = index === currentIndex;
        const isLast = index === statuses.length - 1;

        return (
          <React.Fragment key={status}>
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center border-2
                  ${isCompleted ? 'bg-blue-600 border-blue-600 text-white' : ''}
                  ${isActive ? 'bg-white border-blue-600 text-blue-600' : ''}
                  ${!isCompleted && !isActive ? 'bg-white border-gray-300 text-gray-400' : ''}
                `}
              >
                {isCompleted ? <CheckCircleIcon className="w-5 h-5" /> : <span>{index + 1}</span>}
              </div>
              <p className={`text-xs mt-2 text-center whitespace-nowrap ${isActive || isCompleted ? 'font-semibold text-gray-800' : 'text-gray-500'}`}>
                {status === 'submitted' && 'ثبت شده'}
                {status === 'reviewing' && 'در حال بررسی'}
                {status === 'priced' && 'قیمت‌گذاری شده'}
                {status === 'completed' && 'تکمیل شده'}
              </p>
            </div>
            {!isLast && (
              <div
                className={`flex-grow h-1 mx-2 rounded
                  ${isCompleted ? 'bg-blue-600' : 'bg-gray-300'}
                `}
              ></div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default OrderStatusIndicator;
