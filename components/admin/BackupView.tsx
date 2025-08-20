import React, { useState, useRef } from 'react';
import { useSettings } from '../../context/SettingsContext.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import ToggleSwitch from '../ToggleSwitch.tsx';

interface BackupViewProps {
    onBackup: (type: 'manual' | 'timed' | 'operation') => string | null;
    onRestore: (backupJson: string) => void;
}

const BackupView: React.FC<BackupViewProps> = ({ onBackup, onRestore }) => {
    const { settings, updateSettings } = useSettings();
    const { addNotification } = useNotification();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleBackupSettingChange = (key: keyof typeof settings.backup, value: boolean) => {
        updateSettings('backup', { [key]: value });
    };

    const handleDownloadBackup = () => {
        const backupJson = onBackup('manual');
        if (backupJson) {
            const blob = new Blob([backupJson], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const timestamp = new Date().toISOString().replace(/:/g, '-').slice(0, 19);
            a.download = `pump-shop-backup-${timestamp}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            addNotification('فایل پشتیبان با موفقیت دانلود شد.', 'success');
        }
    };
    
    const handleEmailBackup = () => {
        addNotification("این قابلیت در حال حاضر پیاده‌سازی نشده است.", "info");
    };

    const handleRestoreClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (!file.name.endsWith('.json')) {
                addNotification('فایل نامعتبر است. لطفاً یک فایل پشتیبان با فرمت .json انتخاب کنید.', 'info');
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                const content = e.target?.result as string;
                if (window.confirm("آیا اطمینان دارید؟ بازیابی اطلاعات، تمام داده‌های فعلی را با اطلاعات فایل پشتیبان جایگزین خواهد کرد. این عمل غیرقابل بازگشت است.")) {
                    onRestore(content);
                }
            };
            reader.readAsText(file);
        }
         // Reset file input to allow selecting the same file again
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const formatDate = (dateString: string | null) => {
        if (!dateString) return 'انجام نشده';
        return new Date(dateString).toLocaleString('fa-IR', {
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', numberingSystem: 'latn'
        });
    };

    return (
        <div className="space-y-8 max-w-4xl mx-auto animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-800">پشتیبان‌گیری و بازیابی</h2>
            
            {/* Manual Backup */}
            <Section title="پشتیبان‌گیری دستی">
                <p className="text-sm text-gray-600 mb-4">یک نسخه کامل از تمام اطلاعات فروشگاه (محصولات، سفارشات، کاربران، تنظیمات و...) را در قالب یک فایل JSON دانلود کنید.</p>
                <div className="flex flex-wrap gap-4">
                    <button onClick={handleDownloadBackup} className="bg-blue-600 text-white font-semibold py-2 px-5 rounded-lg hover:bg-blue-700 transition-colors">دانلود پشتیبان روی دستگاه</button>
                    <button onClick={handleEmailBackup} className="bg-gray-600 text-white font-semibold py-2 px-5 rounded-lg hover:bg-gray-700 transition-colors">ارسال پشتیبان به ایمیل</button>
                </div>
            </Section>

            {/* Automatic Backup */}
            <Section title="پشتیبان‌گیری خودکار">
                 <ToggleSwitch 
                    id="autoBackupEnabled"
                    label="فعال‌سازی پشتیبان‌گیری خودکار"
                    checked={settings.backup.autoBackupEnabled}
                    onChange={checked => handleBackupSettingChange('autoBackupEnabled', checked)}
                />
                {settings.backup.autoBackupEnabled && (
                    <div className="mt-4 pt-4 border-t space-y-3 animate-fade-in">
                        <ToggleSwitch 
                            id="autoBackupInterval"
                            label="پشتیبان‌گیری خودکار هر ۱ دقیقه یک‌بار (در حافظه مرورگر)"
                            checked={settings.backup.autoBackupInterval}
                            onChange={checked => handleBackupSettingChange('autoBackupInterval', checked)}
                        />
                         <ToggleSwitch 
                            id="autoBackupOnOperation"
                            label="پشتیبان‌گیری خودکار پس از هر عملیات مهم (ثبت سفارش، ویرایش محصول و...)"
                            checked={settings.backup.autoBackupOnOperation}
                            onChange={checked => handleBackupSettingChange('autoBackupOnOperation', checked)}
                        />
                    </div>
                )}
            </Section>
            
            {/* Restore */}
            <Section title="بازیابی اطلاعات">
                <p className="text-sm text-gray-600 mb-4">
                    <span className="font-bold text-red-600">هشدار:</span> بازیابی اطلاعات تمام داده‌های فعلی را حذف و با اطلاعات فایل پشتیبان جایگزین می‌کند.
                </p>
                <button onClick={handleRestoreClick} className="bg-red-600 text-white font-semibold py-2 px-5 rounded-lg hover:bg-red-700 transition-colors">بازیابی از فایل...</button>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".json" className="hidden" />
            </Section>
            
             {/* Status */}
            <Section title="وضعیت پشتیبان‌گیری">
                <div className="text-sm text-gray-700 space-y-2">
                    <p>آخرین پشتیبان‌گیری دستی: <span className="font-semibold">{formatDate(settings.backup.lastManualBackup)}</span></p>
                    <p>آخرین پشتیبان‌گیری خودکار: <span className="font-semibold">{formatDate(settings.backup.lastAutoBackup)}</span></p>
                </div>
            </Section>
        </div>
    );
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-bold text-gray-800 mb-3">{title}</h3>
        {children}
    </div>
);


export default BackupView;