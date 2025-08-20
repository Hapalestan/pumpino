import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useActivity } from '../context/ActivityContext.tsx';
import CloseIcon from './icons/CloseIcon.tsx';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const { addActivity } = useActivity();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Basic validation for an Iranian mobile number (starts with 09, 11 digits)
    if (/^09\d{9}$/.test(mobile)) {
      login(mobile);
      addActivity('login', 'شما با موفقیت وارد شدید.');
      setError('');
      setMobile('');
      onClose();
    } else {
      setError('لطفاً یک شماره موبایل معتبر (مانند 09123456789) وارد کنید.');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-2xl w-full max-w-sm p-6 relative animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3 end-3 text-gray-500 hover:text-gray-800 p-1 rounded-full"
          aria-label="بستن"
        >
          <CloseIcon className="w-6 h-6" />
        </button>
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">ورود | ثبت نام</h2>
        <p className="text-center text-gray-500 mb-6">با شماره موبایل خود وارد شوید</p>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="mobile" className="block text-gray-700 font-medium mb-2">شماره موبایل</label>
            <input
              type="tel"
              id="mobile"
              name="mobile"
              dir="ltr"
              className={`w-full px-4 py-3 border ${error ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors`}
              placeholder="09123456789"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              required
              autoFocus
            />
            {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300"
          >
            ادامه
          </button>
        </form>
        <p className="text-xs text-gray-500 text-center mt-4">
          ورود شما به معنای پذیرش <a href="#" className="text-blue-600 hover:underline">شرایط و قوانین</a> فروشگاه است.
        </p>
      </div>
    </div>
  );
};

export default LoginModal;