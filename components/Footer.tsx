import React from 'react';
import PumpinoLogo from './icons/PumpinoLogo.tsx';
import { useSettings } from '../context/SettingsContext.tsx';

const Footer: React.FC = () => {
  const { settings } = useSettings();
  const { description, contactInfo, quickLinks, categoryLinks } = settings.homepageContent.footer;

  return (
    <footer className="bg-gray-800 text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1 flex flex-col items-center md:items-start">
            <div className="flex items-center mb-4">
              <PumpinoLogo className="h-12 w-auto" />
            </div>
            <p className="text-gray-400 text-center md:text-right">
              {description}
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4 border-b-2 border-blue-400 pb-2">دسترسی سریع</h3>
            <ul className="space-y-2">
              {quickLinks.map((link, index) => (
                <li key={index}><a href={link.url} className="text-gray-400 hover:text-white transition-colors">{link.title}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4 border-b-2 border-blue-400 pb-2">دسته‌بندی‌ها</h3>
            <ul className="space-y-2">
              {categoryLinks.map((link, index) => (
                <li key={index}><a href={link.url} className="text-gray-400 hover:text-white transition-colors">{link.title}</a></li>
              ))}
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4 border-b-2 border-blue-400 pb-2">تماس با ما</h3>
            <ul className="space-y-2 text-gray-400">
              <li>آدرس: {contactInfo.address}</li>
              <li>تلفن: {contactInfo.phone}</li>
              <li>ایمیل: {contactInfo.email}</li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-gray-700 text-center text-gray-500">
          <p>&copy; {new Date().getFullYear()} پمپینو. تمام حقوق محفوظ است.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;