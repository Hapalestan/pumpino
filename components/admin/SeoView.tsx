import React, { useState } from 'react';
import { useSettings } from '../../context/SettingsContext.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import type { SeoSettings } from '../../types.ts';
import SaveIcon from '../icons/SaveIcon.tsx';

const SeoView: React.FC = () => {
    const { settings, updateSettings } = useSettings();
    const { addNotification } = useNotification();
    const [formState, setFormState] = useState<SeoSettings>(settings.seo);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = () => {
        updateSettings('seo', formState);
        addNotification('تنظیمات سئو با موفقیت ذخیره شد.', 'success');
    };
    
    return (
        <div className="max-w-4xl mx-auto animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">تنظیمات سئو (SEO)</h2>
            <div className="bg-white p-6 rounded-lg shadow-sm border space-y-6">
                <div>
                    <label htmlFor="metaTitle" className="block text-sm font-medium text-gray-700 mb-1">
                        عنوان متا (Meta Title)
                    </label>
                    <input
                        type="text"
                        id="metaTitle"
                        name="metaTitle"
                        value={formState.metaTitle}
                        onChange={handleChange}
                        className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white"
                        maxLength={60}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                        بهترین طول برای عنوان بین 50 تا 60 کاراکتر است. (کاراکترهای فعلی: {formState.metaTitle.length})
                    </p>
                </div>

                <div>
                    <label htmlFor="metaDescription" className="block text-sm font-medium text-gray-700 mb-1">
                        توضیحات متا (Meta Description)
                    </label>
                    <textarea
                        id="metaDescription"
                        name="metaDescription"
                        value={formState.metaDescription}
                        onChange={handleChange}
                        rows={4}
                        className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white"
                        maxLength={160}
                    />
                     <p className="text-xs text-gray-500 mt-1">
                        بهترین طول برای توضیحات بین 150 تا 160 کاراکتر است. (کاراکترهای فعلی: {formState.metaDescription.length})
                    </p>
                </div>

                <div>
                    <label htmlFor="metaKeywords" className="block text-sm font-medium text-gray-700 mb-1">
                        کلمات کلیدی متا (Meta Keywords)
                    </label>
                    <input
                        type="text"
                        id="metaKeywords"
                        name="metaKeywords"
                        value={formState.metaKeywords}
                        onChange={handleChange}
                        className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                        کلمات کلیدی را با کاما (,) از هم جدا کنید. مثال: پمپ آب, قطعات یدکی پمپ
                    </p>
                </div>
                 <div className="border-t pt-4 flex justify-end">
                    <button
                        onClick={handleSave}
                        className="flex items-center gap-x-2 bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <SaveIcon className="w-5 h-5" />
                        <span>ذخیره تنظیمات سئو</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SeoView;