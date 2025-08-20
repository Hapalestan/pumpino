import React from 'react';
import type { Product, IconName } from '../types.ts';
import ProductCard from '../components/ProductCard.tsx';
import MegaphoneIcon from '../components/icons/MegaphoneIcon.tsx';
import CameraIcon from '../components/icons/CameraIcon.tsx';
import WrenchIcon from '../components/icons/WrenchIcon.tsx';
import SealIcon from '../components/icons/SealIcon.tsx';
import ElectricIcon from '../components/icons/ElectricIcon.tsx';
import AccessoryIcon from '../components/icons/AccessoryIcon.tsx';
import { useSettings } from '../context/SettingsContext.tsx';
import IconMapper from '../components/IconMapper.tsx';


interface HomePageProps {
  products: Product[];
  onProductSelect: (product: Product) => void;
  announcements: string[];
  announcementSpeed: number;
  onCameraSearchClick: () => void;
  isShopActive: boolean;
  inactiveMessage: string;
}

const HomePage: React.FC<HomePageProps> = ({ products, onProductSelect, announcements, announcementSpeed, onCameraSearchClick, isShopActive, inactiveMessage }) => {
  const featuredProducts = products;
  const { settings } = useSettings();
  const { hero, features, whyUs } = settings.homepageContent;
  
  const categories = [
    { name: 'قطعات اصلی', icon: <WrenchIcon className="w-10 h-10 text-blue-500" /> },
    { name: 'آب بندی', icon: <SealIcon className="w-10 h-10 text-blue-500" /> },
    { name: 'قطعات الکتریکی', icon: <ElectricIcon className="w-10 h-10 text-blue-500" /> },
    { name: 'تجهیزات جانبی', icon: <AccessoryIcon className="w-10 h-10 text-blue-500" /> },
  ];

  return (
    <div className="space-y-16">
       {!isShopActive && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-8 -mt-8" role="alert">
            <p className="font-bold">اطلاعیه مهم</p>
            <p>{inactiveMessage}</p>
        </div>
       )}

      {/* Hero Section */}
      <section className="relative bg-gray-800 rounded-lg overflow-hidden -mt-8">
        <img 
          src={hero.imageUrl} 
          alt="Pump parts" 
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative container mx-auto px-6 py-24 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-tight">
            {hero.title}
          </h1>
          <p className="mt-4 text-lg text-gray-200 max-w-2xl mx-auto">
            {hero.subtitle}
          </p>
           <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {features.map((feature, index) => (
                <FeatureCard 
                    key={index} 
                    icon={<IconMapper iconName={feature.icon} className="w-8 h-8"/>} 
                    title={feature.title} 
                    description={feature.description} 
                />
              ))}
            </div>
        </div>
      </section>
      
      {/* Announcements Ticker */}
      <section>
        <div className="bg-blue-50 border-t border-b border-blue-200">
            <div className="container mx-auto flex items-center gap-x-4 py-2">
                <div className="flex-shrink-0 flex items-center bg-blue-500 text-white px-3 py-1 rounded-md text-sm">
                    <MegaphoneIcon className="w-5 h-5 me-2" />
                    <span className="font-bold">اطلاعیه‌ها</span>
                </div>
                <div className="flex-grow overflow-hidden">
                    <div
                      className="flex whitespace-nowrap animate-scroll-horizontal hover:pause-animation"
                      style={{ animationDuration: `${announcementSpeed}s` }}
                    >
                        {[...announcements, ...announcements].map((text, index) => (
                        <span key={index} className="text-blue-800 font-medium px-8">{text}</span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
      </section>

      {/* Categories Section */}
      <section>
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">دسته‌بندی‌های اصلی</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <div key={cat.name} className="bg-white p-6 rounded-lg shadow-md border border-gray-200 text-center cursor-pointer hover:shadow-xl hover:-translate-y-1 hover:border-blue-500 transition-all duration-300">
              <div className="flex justify-center items-center mb-4 bg-blue-50 w-20 h-20 rounded-full mx-auto">
                {cat.icon}
              </div>
              <h3 className="text-lg font-bold text-gray-800">{cat.name}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products Section */}
      <section id="products">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">محصولات ویژه</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {featuredProducts.map(product => (
            <ProductCard key={product.id} product={product} onSelect={onProductSelect} isShopActive={isShopActive} />
          ))}
        </div>
      </section>

       {/* Why Us Section */}
      <section className="bg-gray-100 rounded-lg p-10">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-10">چرا پمپینو؟</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              {whyUs.map((item, index) => (
                <WhyUsCard
                    key={index}
                    icon={<IconMapper iconName={item.icon} className="w-10 h-10 text-blue-600" />}
                    title={item.title}
                    description={item.description}
                />
              ))}
          </div>
      </section>

       {/* Visual Search FAB */}
      <button
        onClick={onCameraSearchClick}
        className="fixed bottom-6 end-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 z-30 flex items-center gap-x-2"
        aria-label="جستجوی تصویری"
      >
        <CameraIcon className="w-6 h-6" />
        <span className="hidden sm:inline font-bold">جستجوی تصویری</span>
      </button>
    </div>
  );
};


const FeatureCard: React.FC<{ icon: React.ReactNode, title: string, description: string }> = ({ icon, title, description }) => (
  <div className="bg-white/10 backdrop-blur-sm p-6 rounded-lg text-white border border-white/20 text-center">
    <div className="flex justify-center items-center mb-4">
      {icon}
    </div>
    <h3 className="text-lg font-bold">{title}</h3>
    <p className="mt-2 text-sm text-gray-300">{description}</p>
  </div>
);

const WhyUsCard: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
    <div>
        <div className="flex justify-center items-center mb-4">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-gray-800">{title}</h3>
        <p className="mt-2 text-gray-600">{description}</p>
    </div>
);


export default HomePage;