
import React, { useState, useEffect, useRef } from 'react';
import type { User } from '../types.ts';
import { useActivity } from '../context/ActivityContext.tsx';
import UserIcon from './icons/UserIcon.tsx';
import ChevronDownIcon from './icons/ChevronDownIcon.tsx';

interface UserMenuProps {
    user: User | null;
    onProfileClick: () => void;
    onCreditClick: () => void;
    onOrderTrackingClick: () => void;
    onLogout: () => void;
}

const UserMenu: React.FC<UserMenuProps> = ({ user, onProfileClick, onCreditClick, onOrderTrackingClick, onLogout }) => {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const { addActivity } = useActivity();

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        onLogout();
        addActivity('logout', 'شما با موفقیت از حساب کاربری خود خارج شدید.');
        setIsOpen(false);
    }

    const handleLinkClick = (action: () => void) => {
        action();
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={() => setIsOpen(prev => !prev)}
                className="flex items-center space-s-1 text-gray-700 hover:text-blue-600 transition-colors"
            >
                <UserIcon className="h-6 w-6" />
                <span className="hidden sm:inline font-medium">{user?.name}</span>
                <ChevronDownIcon className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute start-0 md:end-0 md:start-auto mt-2 w-48 bg-white rounded-lg shadow-xl ring-1 ring-black ring-opacity-5 z-50 animate-fade-in-up">
                    <div className="py-1">
                        <MenuItem onClick={() => handleLinkClick(onProfileClick)}>پروفایل من</MenuItem>
                        <MenuItem onClick={() => handleLinkClick(onCreditClick)}>اعتبار خرید</MenuItem>
                        <MenuItem onClick={() => handleLinkClick(onOrderTrackingClick)}>پیگیری سفارشات</MenuItem>
                        <div className="border-t my-1"></div>
                        <MenuItem onClick={handleLogout} className="text-red-600">خروج</MenuItem>
                    </div>
                </div>
            )}
        </div>
    );
};

const MenuItem: React.FC<{ onClick: () => void; children: React.ReactNode; className?: string }> = ({ onClick, children, className = '' }) => (
    <a
        href="#"
        onClick={(e) => { e.preventDefault(); onClick(); }}
        className={`block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 ${className}`}
    >
        {children}
    </a>
);


export default UserMenu;