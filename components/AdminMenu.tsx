import React, { useState, useEffect, useRef } from 'react';
import AdminIcon from './icons/AdminIcon.tsx';
import ChevronDownIcon from './icons/ChevronDownIcon.tsx';
import DashboardIcon from './icons/DashboardIcon.tsx';

interface AdminMenuProps {
    onAdminClick: () => void;
}

const MenuItem: React.FC<{ onClick: () => void; children: React.ReactNode; className?: string; disabled?: boolean }> = ({ onClick, children, className = '', disabled = false }) => (
    <a
        href="#"
        onClick={(e) => { e.preventDefault(); if (!disabled) onClick(); }}
        className={`flex items-center w-full text-right px-4 py-2 text-sm ${disabled ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-100'} ${className}`}
    >
        {children}
    </a>
);


const AdminMenu: React.FC<AdminMenuProps> = ({ onAdminClick }) => {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLinkClick = (action: () => void) => {
        action();
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={menuRef}>
            {/* This button will be for desktop */}
            <button
                onClick={() => setIsOpen(prev => !prev)}
                className="hidden md:flex items-center space-s-2 text-gray-600 hover:text-indigo-600 transition-colors"
                aria-label="پنل مدیریت"
            >
                <AdminIcon className="h-6 w-6" />
                <span className="font-medium">پنل مدیریت</span>
                <ChevronDownIcon className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {/* This button will be for mobile */}
            <button
                onClick={() => setIsOpen(prev => !prev)}
                className="md:hidden p-2 text-gray-600 hover:text-indigo-600 rounded-full hover:bg-indigo-50 transition-colors focus:outline-none"
                aria-label="پنل مدیریت"
            >
                <AdminIcon className="h-7 w-7" />
            </button>


            {isOpen && (
                <div className="absolute start-0 mt-2 w-56 bg-white rounded-lg shadow-xl ring-1 ring-black ring-opacity-5 z-50 animate-fade-in-up">
                    <div className="py-1">
                        <MenuItem onClick={() => handleLinkClick(onAdminClick)}>
                            <DashboardIcon className="w-5 h-5 me-3" />
                            داشبورد اصلی
                        </MenuItem>
                        <MenuItem onClick={() => {}} disabled>
                            گزارشات فروش
                        </MenuItem>
                        <MenuItem onClick={() => {}} disabled>
                            تنظیمات سایت
                        </MenuItem>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminMenu;
