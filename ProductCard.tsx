import React from 'react';
import type { Product } from '../types.ts';
import { useCart } from '../context/CartContext.tsx';
import { useOrder } from '../context/OrderContext.tsx';
import PriceAlertToggle from './PriceAlertToggle.tsx';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  isShopActive: boolean;
}

const OriginalityBadge: React.FC<{ originality: 'original' | 'copy' }> = ({ originality }) => {
    const isOriginal = originality === 'original';
    const classes = isOriginal ? 'bg-green-500' : 'bg-orange-500';
    return (
        <div className={`absolute top-2 end-2 text-white text-[10px] font-bold px-2 py-0.5 rounded-full ${classes}`}>
            {isOriginal ? 'اصلی' : 'کپی'}
        </div>
    );
};

const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect, isShopActive }) => {
  const { addToCart } = useCart();
  const { addToOrder } = useOrder();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isShopActive) {
        addToCart(product, 1);
    }
  };
  
  const handleAddToOrder = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isShopActive) {
        addToOrder(product, 1);
    }
  }

  const hasDiscount = product.discountPercent && product.discountPercent > 0;
  const finalPrice = hasDiscount ? product.price * (1 - (product.discountPercent ?? 0) / 100) : product.price;

  return (
    <div 
      className="bg-white rounded-lg shadow-md overflow-hidden group cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col"
      onClick={() => onSelect(product)}
    >
      <div className="relative overflow-hidden h-40">
        <img 
          src={product.imageUrl} 
          alt={product.name} 
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
        />
        {product.stock === 0 && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <span className="text-white font-bold bg-red-600/80 px-3 py-1 rounded-full text-sm">ناموجود</span>
            </div>
        )}
        <OriginalityBadge originality={product.originality} />
      </div>
      <div className="p-3 flex flex-col flex-grow">
        <span className="text-xs text-gray-500 mb-1">{product.category}</span>
        <h3 className="text-base font-bold text-gray-800 truncate mb-2 h-6">{product.name}</h3>
        
        <div className="flex justify-between items-center mb-2">
            <div>
                <p className={`text-base font-semibold ${hasDiscount ? 'text-red-600' : 'text-blue-600'}`}>
                    {finalPrice.toLocaleString('fa-IR')} تومان
                </p>
                {hasDiscount && (
                    <div className="flex items-center gap-x-2">
                        <del className="text-xs text-gray-500">{product.price.toLocaleString('fa-IR')}</del>
                        <span className="bg-red-100 text-red-700 text-xs font-bold px-1.5 py-0.5 rounded-full">
                            {product.discountPercent}%
                        </span>
                    </div>
                )}
            </div>
            <PriceAlertToggle productId={product.id} />
        </div>
        
        <div className="mt-auto pt-2">
          {product.stock > 0 ? (
            <button 
              onClick={handleAddToCart}
              disabled={!isShopActive}
              title={!isShopActive ? 'فروش موقتا متوقف شده است' : 'افزودن به سبد خرید'}
              className="w-full bg-blue-500 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              افزودن به سبد
            </button>
          ) : (
            <button 
              onClick={handleAddToOrder}
              disabled={!isShopActive}
              title={!isShopActive ? 'فروش موقتا متوقف شده است' : 'افزودن به سبد سفارش'}
              className="w-full bg-yellow-500 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              افزودن به سفارش
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
