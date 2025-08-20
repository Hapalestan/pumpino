import React from 'react';
import { useNotification } from '../context/NotificationContext.tsx';
import CloseIcon from './icons/CloseIcon.tsx';
import CheckCircleIcon from './icons/CheckCircleIcon.tsx';

// Simple info icon
const InfoIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);


const NotificationCenter: React.FC = () => {
    const { notifications, removeNotification } = useNotification();

    if (notifications.length === 0) {
        return null;
    }

    return (
        <div className="fixed top-5 end-5 z-[100] w-full max-w-sm space-y-3">
            {notifications.map((notification) => {
                const isSuccess = notification.type === 'success';
                const baseClasses = 'w-full flex items-start p-4 rounded-lg shadow-lg border-s-4 animate-fade-in-up';
                const colorClasses = isSuccess 
                    ? 'bg-green-50 border-green-500 text-green-800'
                    : 'bg-blue-50 border-blue-500 text-blue-800';

                return (
                    <div key={notification.id} className={`${baseClasses} ${colorClasses}`} role="alert">
                        <div className="flex-shrink-0">
                            {isSuccess ? <CheckCircleIcon className="w-6 h-6 text-green-500"/> : <InfoIcon className="w-6 h-6 text-blue-500"/> }
                        </div>
                        <div className="me-3 ms-2 text-sm font-medium flex-grow">
                            {notification.message}
                        </div>
                        <button 
                            onClick={() => removeNotification(notification.id)}
                            className={`-mx-1.5 -my-1.5 p-1.5 rounded-lg inline-flex h-8 w-8 focus:ring-2 ${isSuccess ? 'hover:bg-green-100 focus:ring-green-400' : 'hover:bg-blue-100 focus:ring-blue-400'}`}
                            aria-label="بستن"
                        >
                           <CloseIcon className="w-5 h-5"/>
                        </button>
                    </div>
                )
            })}
        </div>
    );
};

export default NotificationCenter;
