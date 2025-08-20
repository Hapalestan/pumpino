import React, { useState } from 'react';
import { useSettings } from '../../context/SettingsContext.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import type { HomepageContentSettings, IconName } from '../../types.ts';
import SaveIcon from '../icons/SaveIcon.tsx';
import TrashIcon from '../icons/TrashIcon.tsx';
import PlusIcon from '../icons/PlusIcon.tsx';

const iconOptions: { value: IconName; label: string }[] = [
    { value: 'SupportIcon', label: 'پشتیبانی' },
    { value: 'GuaranteeIcon', label: 'ضمانت' },
    { value: 'ShippingIcon', label: 'حمل و نقل' },
    { value: 'ShieldCheckIcon', label: 'امنیت/اعتماد' },
    { value: 'QualityIcon', label: 'کیفیت' },
    { value: 'WrenchIcon', label: 'ابزار/فنی' },
    { value: 'SealIcon', label: 'آب بندی' },
    { value: 'ElectricIcon', label: 'الکتریکی' },
    { value: 'AccessoryIcon', label: 'لوازم جانبی' },
];


const SiteAppearanceView: React.FC = () => {
    const { settings, updateSettings } = useSettings();
    const { addNotification } = useNotification();
    const [formState, setFormState] = useState<HomepageContentSettings>(settings.homepageContent);

    const handleSave = () => {
        updateSettings('homepageContent', formState);
        addNotification('تغییرات ظاهر سایت با موفقیت ذخیره شد.', 'success');
    };

    const handleHeroChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormState(prev => ({ ...prev, hero: { ...prev.hero, [e.target.name]: e.target.value } }));
    };

    const handleFeatureChange = (index: number, field: 'title' | 'description' | 'icon', value: string) => {
        const newFeatures = [...formState.features];
        newFeatures[index] = { ...newFeatures[index], [field]: value };
        setFormState(prev => ({ ...prev, features: newFeatures }));
    };
    
    const handleWhyUsChange = (index: number, field: 'title' | 'description' | 'icon', value: string) => {
        const newWhyUs = [...formState.whyUs];
        newWhyUs[index] = { ...newWhyUs[index], [field]: value };
        setFormState(prev => ({ ...prev, whyUs: newWhyUs }));
    };
    
    const handleFooterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
         setFormState(prev => ({ ...prev, footer: { ...prev.footer, [e.target.name]: e.target.value } }));
    };
    
    const handleFooterContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
         setFormState(prev => ({ ...prev, footer: { ...prev.footer, contactInfo: { ...prev.footer.contactInfo, [e.target.name]: e.target.value } } }));
    };
    
    const handleFooterLinkChange = (type: 'quickLinks' | 'categoryLinks', index: number, field: 'title' | 'url', value: string) => {
        const newLinks = [...formState.footer[type]];
        newLinks[index] = { ...newLinks[index], [field]: value };
        setFormState(prev => ({ ...prev, footer: { ...prev.footer, [type]: newLinks } }));
    };

    const addFooterLink = (type: 'quickLinks' | 'categoryLinks') => {
        const newLinks = [...formState.footer[type], { title: '', url: '#' }];
         setFormState(prev => ({ ...prev, footer: { ...prev.footer, [type]: newLinks } }));
    };

    const removeFooterLink = (type: 'quickLinks' | 'categoryLinks', index: number) => {
        const newLinks = formState.footer[type].filter((_, i) => i !== index);
        setFormState(prev => ({ ...prev, footer: { ...prev.footer, [type]: newLinks } }));
    };


    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            <div className="flex justify-between items-center">
                 <h2 className="text-2xl font-bold text-gray-800">مدیریت ظاهر و محتوای صفحه اصلی</h2>
                 <button onClick={handleSave} className="flex items-center gap-x-2 bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700">
                    <SaveIcon className="w-5 h-5" />
                    <span>ذخیره تمام تغییرات</span>
                </button>
            </div>

            <Section title="بخش اصلی (Hero Section)">
                 <FormRow label="URL تصویر پس‌زمینه" htmlFor="imageUrl">
                    <input type="text" name="imageUrl" id="imageUrl" value={formState.hero.imageUrl} onChange={handleHeroChange} className="w-full mt-1 p-2 border border-gray-300 rounded-md bg-white text-black" />
                </FormRow>
                <FormRow label="عنوان اصلی" htmlFor="title">
                    <input type="text" name="title" id="title" value={formState.hero.title} onChange={handleHeroChange} className="w-full mt-1 p-2 border border-gray-300 rounded-md bg-white text-black" />
                </FormRow>
                 <FormRow label="زیرنویس" htmlFor="subtitle">
                    <input type="text" name="subtitle" id="subtitle" value={formState.hero.subtitle} onChange={handleHeroChange} className="w-full mt-1 p-2 border border-gray-300 rounded-md bg-white text-black" />
                </FormRow>
            </Section>
            
            <Section title="کارت‌های ویژگی (زیر بنر اصلی)">
                <div className="space-y-4">
                {formState.features.map((feature, index) => (
                    <div key={index} className="p-3 border rounded-md bg-gray-50 grid grid-cols-1 md:grid-cols-3 gap-4">
                         <FormRow label="آیکن">
                            <select value={feature.icon} onChange={e => handleFeatureChange(index, 'icon', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-white text-black">
                                {iconOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                            </select>
                        </FormRow>
                        <FormRow label="عنوان">
                             <input type="text" value={feature.title} onChange={e => handleFeatureChange(index, 'title', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-white text-black" />
                        </FormRow>
                         <FormRow label="توضیحات">
                             <input type="text" value={feature.description} onChange={e => handleFeatureChange(index, 'description', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-white text-black" />
                        </FormRow>
                    </div>
                ))}
                </div>
            </Section>

            <Section title="بخش 'چرا ما؟'">
                <div className="space-y-4">
                {formState.whyUs.map((item, index) => (
                    <div key={index} className="p-3 border rounded-md bg-gray-50 grid grid-cols-1 md:grid-cols-3 gap-4">
                         <FormRow label="آیکن">
                            <select value={item.icon} onChange={e => handleWhyUsChange(index, 'icon', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-white text-black">
                                {iconOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                            </select>
                        </FormRow>
                        <FormRow label="عنوان">
                             <input type="text" value={item.title} onChange={e => handleWhyUsChange(index, 'title', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-white text-black" />
                        </FormRow>
                         <FormRow label="توضیحات">
                             <input type="text" value={item.description} onChange={e => handleWhyUsChange(index, 'description', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-white text-black" />
                        </FormRow>
                    </div>
                ))}
                </div>
            </Section>

            <Section title="فوتر (Footer)">
                <FormRow label="توضیحات کوتاه فوتر">
                    <textarea name="description" value={formState.footer.description} onChange={handleFooterChange} rows={2} className="w-full mt-1 p-2 border border-gray-300 rounded-md bg-white text-black"></textarea>
                </FormRow>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                    <FormRow label="آدرس"><input type="text" name="address" value={formState.footer.contactInfo.address} onChange={handleFooterContactChange} className="w-full mt-1 p-2 border border-gray-300 rounded-md bg-white text-black"/></FormRow>
                    <FormRow label="تلفن"><input type="text" name="phone" value={formState.footer.contactInfo.phone} onChange={handleFooterContactChange} className="w-full mt-1 p-2 border border-gray-300 rounded-md bg-white text-black"/></FormRow>
                    <FormRow label="ایمیل"><input type="text" name="email" value={formState.footer.contactInfo.email} onChange={handleFooterContactChange} className="w-full mt-1 p-2 border border-gray-300 rounded-md bg-white text-black"/></FormRow>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
                    <LinkEditor title="لینک‌های دسترسی سریع" links={formState.footer.quickLinks} onAdd={() => addFooterLink('quickLinks')} onRemove={(i) => removeFooterLink('quickLinks', i)} onChange={(i, f, v) => handleFooterLinkChange('quickLinks', i, f, v)} />
                    <LinkEditor title="لینک‌های دسته‌بندی‌ها" links={formState.footer.categoryLinks} onAdd={() => addFooterLink('categoryLinks')} onRemove={(i) => removeFooterLink('categoryLinks', i)} onChange={(i, f, v) => handleFooterLinkChange('categoryLinks', i, f, v)} />
                </div>
            </Section>

        </div>
    );
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border space-y-4">
        <h3 className="text-xl font-bold text-gray-800 pb-3 border-b">{title}</h3>
        {children}
    </div>
);

const FormRow: React.FC<{ label: string; children: React.ReactNode; htmlFor?: string }> = ({ label, children, htmlFor }) => (
    <div>
        <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        {children}
    </div>
);

const LinkEditor: React.FC<{
    title: string;
    links: { title: string; url: string }[];
    onAdd: () => void;
    onRemove: (index: number) => void;
    onChange: (index: number, field: 'title' | 'url', value: string) => void;
}> = ({ title, links, onAdd, onRemove, onChange }) => (
    <div>
        <h4 className="font-semibold mb-2">{title}</h4>
        <div className="space-y-2">
            {links.map((link, index) => (
                <div key={index} className="flex items-center gap-x-2 p-2 bg-gray-50 rounded-md">
                    <input type="text" placeholder="عنوان" value={link.title} onChange={e => onChange(index, 'title', e.target.value)} className="w-full p-1.5 border border-gray-300 rounded-md bg-white text-black" />
                    <input type="text" placeholder="URL" value={link.url} onChange={e => onChange(index, 'url', e.target.value)} className="w-full p-1.5 border border-gray-300 rounded-md bg-white text-black" />
                    <button onClick={() => onRemove(index)} className="p-2 text-red-500 hover:bg-red-100 rounded-full"><TrashIcon className="w-5 h-5"/></button>
                </div>
            ))}
        </div>
        <button onClick={onAdd} className="flex items-center gap-x-1 text-sm font-medium text-blue-600 hover:text-blue-800 mt-2">
            <PlusIcon className="w-4 h-4" /> افزودن لینک
        </button>
    </div>
);

export default SiteAppearanceView;
