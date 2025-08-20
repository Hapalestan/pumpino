import React, { useState } from 'react';
import { useSettings } from '../../context/SettingsContext.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import type { AppSettings, InvoiceSettings, PrinterSettings, PaymentGatewaySettings, SmsSettings, NotificationSettings, ReminderSettings, ShopStatusSettings } from '../../types.ts';
import ToggleSwitch from '../ToggleSwitch.tsx';
import SaveIcon from '../icons/SaveIcon.tsx';

type SettingsSection = 'invoice' | 'printer' | 'payment' | 'sms' | 'notifications' | 'shopStatus' | 'reminders';

const SettingsView: React.FC = () => {
    const [activeSection, setActiveSection] = useState<SettingsSection>('invoice');

    const renderSection = () => {
        switch(activeSection) {
            case 'invoice': return <InvoiceSettingsForm />;
            case 'printer': return <PrinterSettingsForm />;
            case 'payment': return <PaymentGatewaySettingsForm />;
            case 'sms': return <SmsSettingsForm />;
            case 'notifications': return <NotificationSettingsForm />;
            case 'shopStatus': return <ShopStatusSettingsForm />;
            case 'reminders': return <ReminderSettingsForm />;
            default: return null;
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-1">
                <nav className="flex flex-col space-y-1">
                    <SettingsMenuButton label="تنظیمات فاکتور" section="invoice" activeSection={activeSection} onClick={setActiveSection} />
                    <SettingsMenuButton label="تنظیمات چاپگر" section="printer" activeSection={activeSection} onClick={setActiveSection} />
                    <SettingsMenuButton label="درگاه پرداخت" section="payment" activeSection={activeSection} onClick={setActiveSection} />
                    <SettingsMenuButton label="سامانه پیامک" section="sms" activeSection={activeSection} onClick={setActiveSection} />
                    <SettingsMenuButton label="اطلاع‌رسانی‌ها" section="notifications" activeSection={activeSection} onClick={setActiveSection} />
                    <SettingsMenuButton label="وضعیت فروشگاه" section="shopStatus" activeSection={activeSection} onClick={setActiveSection} />
                    <SettingsMenuButton label="یادآورها" section="reminders" activeSection={activeSection} onClick={setActiveSection} />
                </nav>
            </div>
            <div className="md:col-span-3 bg-white p-6 rounded-lg shadow-sm border">
                {renderSection()}
            </div>
        </div>
    );
};

const SettingsMenuButton: React.FC<{ label: string; section: SettingsSection; activeSection: SettingsSection; onClick: (section: SettingsSection) => void; }> = ({ label, section, activeSection, onClick }) => (
    <button
        onClick={() => onClick(section)}
        className={`w-full text-right px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeSection === section ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'
        }`}
    >
        {label}
    </button>
);


// --- Sub-components for each settings section ---

const SectionWrapper: React.FC<{ title: string; children: React.ReactNode; onSave: () => void }> = ({ title, children, onSave }) => {
    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-800 border-b pb-3">{title}</h2>
            {children}
            <div className="border-t pt-4 flex justify-end">
                <button
                    onClick={onSave}
                    className="flex items-center gap-x-2 bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <SaveIcon className="w-5 h-5" />
                    <span>ذخیره تغییرات</span>
                </button>
            </div>
        </div>
    );
};

const FormRow: React.FC<{ label: string; children: React.ReactNode; htmlFor?: string }> = ({ label, children, htmlFor }) => (
    <div>
        <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        {children}
    </div>
);

const InvoiceSettingsForm: React.FC = () => {
    const { settings, updateSettings } = useSettings();
    const { addNotification } = useNotification();
    const [formState, setFormState] = useState<InvoiceSettings>(settings.invoice);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({...prev, [name]: name === 'vatPercent' ? Number(value) : value }));
    };

    const handleSave = () => {
        updateSettings('invoice', formState);
        addNotification('تنظیمات فاکتور ذخیره شد.', 'success');
    };

    return (
        <SectionWrapper title="تنظیمات فاکتور" onSave={handleSave}>
            <FormRow label="نام فروشگاه" htmlFor="shopName">
                <input type="text" id="shopName" name="shopName" value={formState.shopName} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" />
            </FormRow>
            <FormRow label="آدرس" htmlFor="shopAddress">
                <input type="text" id="shopAddress" name="shopAddress" value={formState.shopAddress} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" />
            </FormRow>
            <FormRow label="تلفن" htmlFor="shopPhone">
                <input type="text" id="shopPhone" name="shopPhone" value={formState.shopPhone} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" />
            </FormRow>
            <FormRow label="URL لوگو" htmlFor="logoUrl">
                <input type="text" id="logoUrl" name="logoUrl" value={formState.logoUrl} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" />
            </FormRow>
            <FormRow label="متن پاورقی فاکتور" htmlFor="footerText">
                <input type="text" id="footerText" name="footerText" value={formState.footerText} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" />
            </FormRow>
            <FormRow label="مالیات بر ارزش افزوده (%)" htmlFor="vatPercent">
                <input type="number" id="vatPercent" name="vatPercent" value={formState.vatPercent} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" />
            </FormRow>
             <div className="border-t pt-6 mt-6">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">ارسال خودکار فاکتور</h3>
                <div className="space-y-4">
                    <ToggleSwitch 
                        id="sendInvoiceNotification"
                        label="ارسال کپی فاکتور به کانال اطلاع‌رسانی"
                        checked={formState.sendInvoiceNotification}
                        onChange={checked => setFormState(p => ({...p, sendInvoiceNotification: checked}))}
                    />
                    {formState.sendInvoiceNotification && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                            <FormRow label="پیام‌رسان">
                                <select name="invoiceNotificationPlatform" value={formState.invoiceNotificationPlatform} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white">
                                    <option value="telegram">تلگرام</option>
                                    <option value="rubika">روبیکا</option>
                                    <option value="bale">بله</option>
                                </select>
                            </FormRow>
                            <FormRow label="آدرس/ID کانال" htmlFor="invoiceNotificationChannelId">
                                <input type="text" id="invoiceNotificationChannelId" name="invoiceNotificationChannelId" value={formState.invoiceNotificationChannelId} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" placeholder="@my_shop_invoices" />
                            </FormRow>
                        </div>
                    )}
                </div>
            </div>
        </SectionWrapper>
    );
};

const PrinterSettingsForm: React.FC = () => {
    const { settings, updateSettings } = useSettings();
    const { addNotification } = useNotification();
    const [formState, setFormState] = useState<PrinterSettings>(settings.printer);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const finalValue = type === 'number' ? Number(value) : value;
        setFormState(prev => ({...prev, [name]: finalValue }));
    };

    const handleSave = () => {
        updateSettings('printer', formState);
        addNotification('تنظیمات چاپگر ذخیره شد.', 'success');
    };

    return (
        <SectionWrapper title="تنظیمات چاپگر" onSave={handleSave}>
            <FormRow label="چاپگر پیش‌فرض">
                 <select name="defaultPrinter" value={formState.defaultPrinter} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white">
                    <option value="thermal">حرارتی (فیش پرینتر)</option>
                    <option value="a4">A4 / A5</option>
                    <option value="dot-matrix">سوزنی</option>
                </select>
            </FormRow>
            <ToggleSwitch id="autoPrint" label="چاپ خودکار فاکتور پس از صدور" checked={formState.autoPrint} onChange={checked => setFormState(p => ({...p, autoPrint: checked}))} />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                 <FormRow label="تعداد نسخه" htmlFor="printCopies"><input type="number" name="printCopies" value={formState.printCopies} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" /></FormRow>
                 <FormRow label="حاشیه بالا (mm)" htmlFor="marginTop"><input type="number" name="marginTop" value={formState.marginTop} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" /></FormRow>
                 <FormRow label="حاشیه پایین (mm)" htmlFor="marginBottom"><input type="number" name="marginBottom" value={formState.marginBottom} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" /></FormRow>
                 <FormRow label="حاشیه راست/چپ (mm)" htmlFor="marginLeft"><input type="number" name="marginLeft" value={formState.marginLeft} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" /></FormRow>
            </div>
        </SectionWrapper>
    );
};

const PaymentGatewaySettingsForm: React.FC = () => {
    const { settings, updateSettings } = useSettings();
    const { addNotification } = useNotification();
    const [formState, setFormState] = useState<PaymentGatewaySettings>(settings.paymentGateway);
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setFormState(p => ({...p, [e.target.name]: e.target.value }));
    const handleSave = () => { updateSettings('paymentGateway', formState); addNotification('تنظیمات درگاه پرداخت ذخیره شد.', 'success'); };

    return (
        <SectionWrapper title="تنظیمات درگاه پرداخت" onSave={handleSave}>
             <FormRow label="درگاه فعال">
                 <select name="activeGateway" value={formState.activeGateway} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white">
                    <option value="zarinpal">زرین‌پال</option>
                    <option value="mellat">بانک ملت</option>
                    <option value="saman">بانک سامان</option>
                    <option value="payir">Pay.ir</option>
                    <option value="idpay">IDPay</option>
                    <option value="bitpay">BitPay</option>
                </select>
            </FormRow>
             <FormRow label="کلید API زرین‌پال" htmlFor="zarinpalApiKey"><input type="password" name="zarinpalApiKey" value={formState.zarinpalApiKey} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" /></FormRow>
             <FormRow label="شناسه ترمینال بانک ملت" htmlFor="mellatTerminalId"><input type="password" name="mellatTerminalId" value={formState.mellatTerminalId} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" /></FormRow>
             <FormRow label="شناسه ترمینال بانک سامان" htmlFor="samanTerminalId"><input type="password" name="samanTerminalId" value={formState.samanTerminalId} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" /></FormRow>
             <FormRow label="کلید API Pay.ir" htmlFor="payirApiKey"><input type="password" name="payirApiKey" value={formState.payirApiKey} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" /></FormRow>
             <FormRow label="کلید API IDPay" htmlFor="idpayApiKey"><input type="password" name="idpayApiKey" value={formState.idpayApiKey} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" /></FormRow>
             <FormRow label="کلید API BitPay" htmlFor="bitpayApiKey"><input type="password" name="bitpayApiKey" value={formState.bitpayApiKey} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" /></FormRow>
            
             <div className="border-t pt-6 mt-6">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">ارسال رسید پرداخت</h3>
                <div className="space-y-4">
                    <ToggleSwitch 
                        id="sendReceiptNotification"
                        label="ارسال رسید پرداخت‌های موفق به کانال اطلاع‌رسانی"
                        checked={formState.sendReceiptNotification}
                        onChange={checked => setFormState(p => ({...p, sendReceiptNotification: checked}))}
                    />
                    {formState.sendReceiptNotification && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                            <FormRow label="پیام‌رسان">
                                <select name="receiptNotificationPlatform" value={formState.receiptNotificationPlatform} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white">
                                    <option value="telegram">تلگرام</option>
                                    <option value="rubika">روبیکا</option>
                                    <option value="bale">بله</option>
                                </select>
                            </FormRow>
                            <FormRow label="آدرس/ID کانال" htmlFor="receiptNotificationChannelId">
                                <input type="text" id="receiptNotificationChannelId" name="receiptNotificationChannelId" value={formState.receiptNotificationChannelId} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" placeholder="@my_shop_payments" />
                            </FormRow>
                        </div>
                    )}
                </div>
            </div>
        </SectionWrapper>
    );
};

const SmsSettingsForm: React.FC = () => {
    const { settings, updateSettings } = useSettings();
    const { addNotification } = useNotification();
    const [formState, setFormState] = useState<SmsSettings>(settings.sms);
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setFormState(p => ({...p, [e.target.name]: e.target.value }));
    const handleSave = () => { updateSettings('sms', formState); addNotification('تنظیمات سامانه پیامک ذخیره شد.', 'success'); };
    
    return (
         <SectionWrapper title="تنظیمات سامانه پیامک" onSave={handleSave}>
            <FormRow label="سرویس‌دهنده">
                 <select name="provider" value={formState.provider} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white">
                    <option value="kavenegar">کاوه نگار</option>
                    <option value="melipayamak">ملی پیامک</option>
                </select>
            </FormRow>
            <FormRow label="کلید API" htmlFor="apiKey"><input type="password" name="apiKey" value={formState.apiKey} onChange={handleChange} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white" /></FormRow>
            <FormRow label="الگوی تایید سفارش">
                <textarea name="orderConfirmationTemplate" value={formState.orderConfirmationTemplate} onChange={handleChange} rows={3} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white"></textarea>
                <p className="text-xs text-gray-500 mt-1">از متغیر `{"{order_id}"}` برای شماره سفارش استفاده کنید.</p>
            </FormRow>
             <FormRow label="الگوی ارسال سفارش">
                <textarea name="orderShippedTemplate" value={formState.orderShippedTemplate} onChange={handleChange} rows={3} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white"></textarea>
                 <p className="text-xs text-gray-500 mt-1">از متغیر `{"{order_id}"}` برای شماره سفارش استفاده کنید.</p>
            </FormRow>
              <FormRow label="الگوی یادآوری وام">
                <textarea name="loanReminderTemplate" value={formState.loanReminderTemplate} onChange={handleChange} rows={3} className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white"></textarea>
                 <p className="text-xs text-gray-500 mt-1">متغیرهای مجاز: `{"{user_name}"}`, `{"{amount}"}`</p>
            </FormRow>
        </SectionWrapper>
    );
};

const NotificationSettingsForm: React.FC = () => {
    const { settings, updateSettings } = useSettings();
    const { addNotification } = useNotification();
    const [formState, setFormState] = useState<NotificationSettings>(settings.notifications);

    const handleAdminChange = (key: keyof NotificationSettings['admin'], checked: boolean) => {
        setFormState(p => ({ ...p, admin: { ...p.admin, [key]: checked } }));
    };
    const handleUserChange = (key: keyof NotificationSettings['user'], checked: boolean) => {
        setFormState(p => ({ ...p, user: { ...p.user, [key]: checked } }));
    };

    const handleSave = () => {
        updateSettings('notifications', formState);
        addNotification('تنظیمات اطلاع‌رسانی‌ها ذخیره شد.', 'success');
    };

    return (
        <SectionWrapper title="تنظیمات اطلاع‌رسانی‌ها" onSave={handleSave}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <h3 className="font-semibold mb-3">اطلاع‌رسانی‌های مدیر (پیامک)</h3>
                    <div className="space-y-3">
                        <ToggleSwitch id="adminNewOrder" label="سفارش جدید" checked={formState.admin.newOrder} onChange={c => handleAdminChange('newOrder', c)} />
                        <ToggleSwitch id="adminOutOfStock" label="اتمام موجودی کالا" checked={formState.admin.outOfStock} onChange={c => handleAdminChange('outOfStock', c)} />
                        <ToggleSwitch id="adminNewTicket" label="تیکت پشتیبانی جدید" checked={formState.admin.newTicket} onChange={c => handleAdminChange('newTicket', c)} />
                        <ToggleSwitch id="adminExpenseRegistration" label="ثبت هزینه جدید" checked={formState.admin.expenseRegistration} onChange={c => handleAdminChange('expenseRegistration', c)} />
                    </div>
                </div>
                <div>
                    <h3 className="font-semibold mb-3">اطلاع‌رسانی‌های کاربر (پیامک)</h3>
                    <div className="space-y-3">
                       <ToggleSwitch id="userOrderStatus" label="تغییر وضعیت سفارش" checked={formState.user.orderStatusChange} onChange={c => handleUserChange('orderStatusChange', c)} />
                       <ToggleSwitch id="userTicketReply" label="پاسخ به تیکت پشتیبانی" checked={formState.user.ticketReply} onChange={c => handleUserChange('ticketReply', c)} />
                    </div>
                </div>
            </div>
        </SectionWrapper>
    );
};

const ReminderSettingsForm: React.FC = () => {
    const { settings, updateSettings } = useSettings();
    const { addNotification } = useNotification();
    const [formState, setFormState] = useState<ReminderSettings>(settings.reminders);

    const handleSave = () => {
        updateSettings('reminders', formState);
        addNotification('تنظیمات یادآورها ذخیره شد.', 'success');
    };

    return (
        <SectionWrapper title="تنظیمات یادآورها" onSave={handleSave}>
            <h3 className="font-semibold text-lg text-gray-700">یادآور بازپرداخت وام</h3>
            <div className="space-y-4 p-4 bg-gray-50 rounded-md border">
                <ToggleSwitch 
                    id="loanReminderEnabled"
                    label="فعال‌سازی ارسال یادآور برای سررسید اقساط"
                    checked={formState.loanReminderEnabled}
                    onChange={checked => setFormState(p => ({...p, loanReminderEnabled: checked}))}
                />
                {formState.loanReminderEnabled && (
                    <FormRow label="ارسال یادآور چند روز قبل از سررسید؟" htmlFor="loanReminderDaysBefore">
                        <input 
                            type="number"
                            id="loanReminderDaysBefore"
                            name="loanReminderDaysBefore"
                            value={formState.loanReminderDaysBefore}
                            onChange={(e) => setFormState(p => ({...p, loanReminderDaysBefore: Number(e.target.value)}))}
                            className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white max-w-xs"
                            min="1"
                        />
                    </FormRow>
                )}
            </div>
        </SectionWrapper>
    );
};

const ShopStatusSettingsForm: React.FC = () => {
    const { settings, updateSettings } = useSettings();
    const { addNotification } = useNotification();
    const [formState, setFormState] = useState<ShopStatusSettings>(settings.shopStatus);

    const handleSave = () => {
        updateSettings('shopStatus', formState);
        addNotification('وضعیت فروشگاه ذخیره شد.', 'success');
    };
    
    return (
        <SectionWrapper title="وضعیت فروشگاه (حالت اضطراری)" onSave={handleSave}>
             <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 rounded-md">
                <p className="font-bold">حالت اضطراری</p>
                <p className="text-sm">با غیرفعال کردن فروشگاه، کاربران امکان افزودن محصول به سبد خرید و تسویه حساب را نخواهند داشت. این گزینه برای مواقع ضروری مانند انبارگردانی یا بروزرسانی قیمت‌ها کاربرد دارد.</p>
            </div>
            <div className="space-y-4">
                 <ToggleSwitch 
                    id="isShopActive"
                    label="فروشگاه فعال باشد"
                    checked={formState.isShopActive}
                    onChange={checked => setFormState(p => ({...p, isShopActive: checked}))}
                />
                 <FormRow label="پیام نمایش داده شده به کاربر هنگام غیرفعال بودن" htmlFor="inactiveMessage">
                    <textarea
                        id="inactiveMessage"
                        name="inactiveMessage"
                        value={formState.inactiveMessage}
                        onChange={(e) => setFormState(p => ({...p, inactiveMessage: e.target.value}))}
                        rows={3}
                        className="w-full mt-1 border-gray-300 rounded-md shadow-sm bg-white"
                    />
                </FormRow>
            </div>
        </SectionWrapper>
    );
};


export default SettingsView;
