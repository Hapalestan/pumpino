import React from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useCredit } from '../context/CreditContext.tsx';
import CreditIcon from '../components/icons/CreditIcon.tsx';

const CreditPage: React.FC = () => {
  const { user } = useAuth();
  const { creditAccount, requestLoan, payOffLoan } = useCredit();

  if (!user || !creditAccount) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold mb-4">صفحه اعتبارات</h1>
        <p className="text-gray-600">برای مشاهده این صفحه، لطفا ابتدا وارد حساب کاربری خود شوید.</p>
      </div>
    );
  }

  const { availableCredit, activeLoan, loanRequest } = creditAccount;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800">مدیریت اعتبار خرید</h1>
        <p className="text-gray-600 mt-2">اعتبار خود را مشاهده کرده و از تسهیلات خرید اعتباری استفاده کنید.</p>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h2 className="text-xl font-bold mb-4">وضعیت کلی اعتبار</h2>
        <div className="flex items-center justify-center bg-blue-50 p-6 rounded-lg">
          <div className="text-center">
            <p className="text-lg text-blue-800">اعتبار خرید در دسترس شما</p>
            <p className="text-4xl font-bold text-blue-600 my-2">{availableCredit.toLocaleString('fa-IR')} تومان</p>
            <p className="text-sm text-gray-500">این اعتبار بر اساس سابقه خرید شما محاسبه شده است.</p>
          </div>
        </div>
      </div>
      
      {activeLoan ? (
        <div className="bg-white p-6 rounded-lg shadow-md border border-yellow-300">
            <h2 className="text-xl font-bold mb-4 text-yellow-800">وام فعال</h2>
            <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
                    <div className="bg-gray-50 p-3 rounded-md">
                        <p className="text-sm text-gray-600">مبلغ کل وام</p>
                        <p className="font-bold text-lg">{activeLoan.totalAmount.toLocaleString('fa-IR')}</p>
                    </div>
                     <div className="bg-gray-50 p-3 rounded-md">
                        <p className="text-sm text-gray-600">مانده بدهی</p>
                        <p className="font-bold text-lg text-red-600">{activeLoan.remainingAmount.toLocaleString('fa-IR')}</p>
                    </div>
                     <div className="bg-gray-50 p-3 rounded-md">
                        <p className="text-sm text-gray-600">تاریخ دریافت</p>
                        <p className="font-bold text-lg">{new Date(activeLoan.issueDate).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}</p>
                    </div>
                </div>
                <div>
                    <h3 className="font-semibold mb-2">جزئیات اقساط</h3>
                    <div className="space-y-2">
                        {activeLoan.installments.map((inst, index) => (
                             <div key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded-md text-sm">
                                <span>قسط {index + 1}</span>
                                <span><span className="font-semibold">مبلغ:</span> {inst.amount.toLocaleString('fa-IR')} تومان</span>
                                <span><span className="font-semibold">سررسید:</span> {new Date(inst.dueDate).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}</span>
                                <span className={`font-bold px-2 py-0.5 rounded-full text-xs ${inst.status === 'unpaid' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                                    {inst.status === 'unpaid' ? 'پرداخت نشده' : 'پرداخت شده'}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
                 <button 
                    onClick={payOffLoan}
                    className="w-full mt-4 bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 transition-colors"
                >
                    پرداخت کامل و تسویه وام
                </button>
            </div>
        </div>
      ) : loanRequest ? (
        <div className="bg-white p-6 rounded-lg shadow-md border border-orange-300">
            <h2 className="text-xl font-bold mb-3 text-orange-800">درخواست شما در حال بررسی است</h2>
            <div className="bg-orange-50 p-4 rounded-md text-center">
                <p className="text-gray-700">
                    درخواست وام شما به مبلغ <span className="font-bold">{loanRequest.amount.toLocaleString('fa-IR')} تومان</span> در تاریخ <span className="font-bold">{new Date(loanRequest.date).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}</span> ثبت شده و در انتظار تایید مدیر می‌باشد.
                </p>
                <p className="text-sm text-gray-500 mt-2">نتیجه از طریق همین صفحه به شما اطلاع داده خواهد شد.</p>
            </div>
        </div>
      ) : (
        <div className="bg-white p-6 rounded-lg shadow-md border border-green-300">
            <h2 className="text-xl font-bold mb-2 text-green-800">دریافت وام خرید</h2>
            <p className="text-gray-600 mb-4">شما در حال حاضر هیچ وام فعالی ندارید و می‌توانید تا سقف اعتبارتان درخواست وام کنید.</p>
             <button 
                onClick={() => requestLoan(availableCredit)}
                disabled={availableCredit <= 0}
                className="w-full flex items-center justify-center bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
                <CreditIcon className="w-6 h-6 ms-2" />
                <span>درخواست وام به مبلغ {availableCredit.toLocaleString('fa-IR')} تومان</span>
            </button>
            <p className="text-xs text-gray-500 mt-3 text-center">پس از تایید مدیر، مبلغ وام به حساب شما اضافه و در ۳ قسط ماهانه تقسیم خواهد شد.</p>
        </div>
      )}

    </div>
  );
};

export default CreditPage;