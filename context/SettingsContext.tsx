import React, { createContext, useState, useContext, useMemo, useCallback, useEffect } from 'react';
import type { AppSettings, InvoiceSettings, PrinterSettings, PaymentGatewaySettings, SmsSettings, NotificationSettings, BackupSettings, SeoSettings, ReminderSettings, ShopStatusSettings, HomepageContentSettings } from '../types.ts';

const defaultHomepageContent: HomepageContentSettings = {
  hero: {
    imageUrl: 'https://picsum.photos/seed/hero-pump/1200/500',
    title: 'پمپینو، مرکز تخصصی قطعات پمپ',
    subtitle: 'انواع پروانه، سیل مکانیکی، خازن و دیگر لوازم یدکی پمپ‌های آب را با ضمانت اصالت کالا از ما بخواهید.',
  },
  features: [
    { icon: 'SupportIcon', title: 'مشاوره فنی رایگان', description: 'برای انتخاب دقیق‌ترین قطعه، از متخصصین ما کمک بگیرید.' },
    { icon: 'GuaranteeIcon', title: 'ضمانت اصالت کالا', description: 'تمامی قطعات با تضمین کیفیت و اصالت عرضه می‌شوند.' },
    { icon: 'ShippingIcon', title: 'ارسال سریع', description: 'سفارش شما در کوتاه‌ترین زمان به سراسر کشور ارسال می‌شود.' },
  ],
  whyUs: [
     { icon: 'ShieldCheckIcon', title: 'تخصص و تجربه', description: 'سال‌ها تجربه در زمینه تامین قطعات پمپ، تضمین‌کننده مشاوره دقیق و انتخاب صحیح برای شماست.' },
     { icon: 'QualityIcon', title: 'کیفیت برتر', description: 'ما تنها با معتبرترین تولیدکنندگان همکاری کرده و کیفیت قطعات را برای عملکرد طولانی‌مدت تضمین می‌کنیم.' },
     { icon: 'SupportIcon', title: 'پشتیبانی پاسخگو', description: 'از لحظه انتخاب تا پس از خرید، تیم پشتیبانی ما همراه شماست تا تجربه‌ای بی‌دغدغه داشته باشید.' },
  ],
  footer: {
    description: 'تامین کننده انواع قطعات یدکی پمپ‌های صنعتی و خانگی با بهترین کیفیت و قیمت.',
    contactInfo: {
      address: 'تهران، خیابان سعدی، پلاک ۱۲۳',
      phone: '۰۲۱-۱۲۳۴۵۶۷۸',
      email: 'info@pumpino.com',
    },
    quickLinks: [
      { title: 'صفحه اصلی', url: '#' },
      { title: 'همه محصولات', url: '#' },
      { title: 'قوانین و مقررات', url: '#' },
      { title: 'سوالات متداول', url: '#' },
    ],
    categoryLinks: [
      { title: 'قطعات اصلی', url: '#' },
      { title: 'آب بندی', url: '#' },
      { title: 'قطعات الکتریکی', url: '#' },
      { title: 'تجهیزات جانبی', url: '#' },
    ],
  }
};


const defaultSettings: AppSettings = {
  invoice: {
    shopName: 'فروشگاه قطعات پمپ',
    shopAddress: 'تهران، خیابان سعدی، پلاک ۱۲۳',
    shopPhone: '۰۲۱-۱۲۳۴۵۶۷۸',
    logoUrl: '',
    footerText: 'از خرید شما متشکریم!',
    vatPercent: 9,
    sendInvoiceNotification: false,
    invoiceNotificationPlatform: 'telegram',
    invoiceNotificationChannelId: '',
  },
  printer: {
    defaultPrinter: 'a4',
    autoPrint: false,
    printCopies: 1,
    marginTop: 10,
    marginBottom: 10,
    marginLeft: 10,
    marginRight: 10,
  },
  paymentGateway: {
    activeGateway: 'zarinpal',
    zarinpalApiKey: '',
    mellatTerminalId: '',
    samanTerminalId: '',
    payirApiKey: '',
    idpayApiKey: '',
    bitpayApiKey: '',
    sendReceiptNotification: false,
    receiptNotificationPlatform: 'telegram',
    receiptNotificationChannelId: '',
  },
  sms: {
    provider: 'kavenegar',
    apiKey: '',
    orderConfirmationTemplate: 'مشتری گرامی، سفارش شما با شماره {order_id} ثبت شد.',
    orderShippedTemplate: 'سفارش شما با شماره {order_id} ارسال گردید.',
    loanReminderTemplate: 'مشتری گرامی {user_name}، سررسید قسط وام شما به مبلغ {amount} نزدیک است.',
  },
  notifications: {
    admin: {
      newOrder: true,
      outOfStock: true,
      newTicket: true,
      expenseRegistration: false,
    },
    user: {
      orderStatusChange: true,
      ticketReply: true,
    },
  },
  backup: {
    autoBackupEnabled: false,
    autoBackupInterval: false,
    autoBackupOnOperation: false,
    lastAutoBackup: null,
    lastManualBackup: null,
  },
  seo: {
    metaTitle: 'پمپینو - فروشگاه تخصصی قطعات پمپ',
    metaDescription: 'فروشگاه تخصصی پمپینو، ارائه‌دهنده انواع قطعات پمپ با بهترین کیفیت و ضمانت اصالت کالا. ارسال سریع به سراسر کشور.',
    metaKeywords: 'قطعات پمپ, پمپ آب, مکانیکال سیل, پروانه پمپ, خازن پمپ, لوازم یدکی پمپ',
  },
  reminders: {
    loanReminderEnabled: true,
    loanReminderDaysBefore: 3,
  },
  shopStatus: {
    isShopActive: true,
    inactiveMessage: 'به دلیل به‌روزرسانی سیستم، فروشگاه موقتا از دسترس خارج است. از صبر شما سپاسگزاریم.',
  },
  homepageContent: defaultHomepageContent,
};


interface SettingsContextType {
  settings: AppSettings;
  updateSettings: <K extends keyof AppSettings>(key: K, newValues: Partial<AppSettings[K]>) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const usePersistentSettings = (): [AppSettings, React.Dispatch<React.SetStateAction<AppSettings>>] => {
    const [settings, setSettings] = useState<AppSettings>(() => {
        try {
            const item = window.localStorage.getItem('appSettings');
            if (item) {
                const parsed = JSON.parse(item);
                // Deep merge to ensure new settings fields are added
                return {
                    invoice: { ...defaultSettings.invoice, ...parsed.invoice },
                    printer: { ...defaultSettings.printer, ...parsed.printer },
                    paymentGateway: { ...defaultSettings.paymentGateway, ...parsed.paymentGateway },
                    sms: { ...defaultSettings.sms, ...parsed.sms },
                    notifications: {
                        admin: { ...defaultSettings.notifications.admin, ...parsed.notifications?.admin },
                        user: { ...defaultSettings.notifications.user, ...parsed.notifications?.user }
                    },
                    backup: { ...defaultSettings.backup, ...parsed.backup },
                    seo: { ...defaultSettings.seo, ...parsed.seo },
                    reminders: { ...defaultSettings.reminders, ...parsed.reminders },
                    shopStatus: { ...defaultSettings.shopStatus, ...parsed.shopStatus },
                    homepageContent: { ...defaultSettings.homepageContent, ...parsed.homepageContent },
                };
            }
            return defaultSettings;
        } catch (error) {
            console.warn(`Error reading localStorage key “appSettings”:`, error);
            return defaultSettings;
        }
    });

    useEffect(() => {
        try {
            window.localStorage.setItem('appSettings', JSON.stringify(settings));
        } catch (error) {
            console.warn(`Error setting localStorage key “appSettings”:`, error);
        }
    }, [settings]);

    return [settings, setSettings];
};

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = usePersistentSettings();

  const updateSettings = useCallback(<K extends keyof AppSettings>(key: K, newValues: Partial<AppSettings[K]>) => {
    setSettings(prev => ({
        ...prev,
        [key]: {
            ...prev[key],
            ...newValues
        }
    }));
  }, [setSettings]);


  const value = useMemo(() => ({
    settings,
    updateSettings,
  }), [settings, updateSettings]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};