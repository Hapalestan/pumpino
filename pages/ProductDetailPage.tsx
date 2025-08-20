import React, { useState, useEffect } from 'react';
import type { Product } from '../types.ts';
import { useCart } from '../context/CartContext.tsx';
import { useOrder } from '../context/OrderContext.tsx';
import ProductCard from '../components/ProductCard.tsx';
import PriceAlertToggle from '../components/PriceAlertToggle.tsx';

interface ProductDetailPageProps {
  product: Product;
  onBack: () => void;
  products: Product[];
  onProductSelect: (product: Product) => void;
  isShopActive: boolean;
}

const OriginalityBadge: React.FC<{ originality: 'original' | 'copy' }> = ({ originality }) => {
    const isOriginal = originality === 'original';
    const classes = isOriginal 
        ? 'bg-green-100 text-green-800 border-green-300' 
        : 'bg-orange-100 text-orange-800 border-orange-300';
    return (
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${classes}`}>
            {isOriginal ? 'کالای اصلی' : 'کالای کپی'}
        </span>
    );
};


const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ product, onBack, products, onProductSelect, isShopActive }) => {
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { addToOrder } = useOrder();
  const isOutOfStock = product.stock === 0;
  
  const hasDiscount = product.discountPercent && product.discountPercent > 0;
  const finalPrice = hasDiscount ? product.price * (1 - (product.discountPercent ?? 0) / 100) : product.price;

  useEffect(() => {
    setQuantity(1);
  }, [product.id]);

  const handleAddToCart = () => {
    if (quantity > 0 && !isOutOfStock && isShopActive) {
      addToCart(product, quantity);
    }
  };
  
  const handleAddToOrder = () => {
      if(isOutOfStock && isShopActive) {
          addToOrder(product, quantity);
      }
  }

  const similarProducts = products.filter(
    p => p.category === product.category && p.id !== product.id
  );
  
  const sortedPriceHistory = [...product.priceHistory].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());


  return (
    <div className="space-y-12">
      <div className="bg-white rounded-lg shadow-xl p-6 md:p-8 animate-fade-in">
        <button onClick={onBack} className="mb-6 text-blue-600 hover:text-blue-800 font-medium transition-colors">
          &rarr; بازگشت به لیست محصولات
        </button>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          <div className="relative rounded-lg overflow-hidden border">
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
            {isOutOfStock && (
              <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                  <span className="text-white font-bold text-xl bg-red-600 px-4 py-2 rounded">ناموجود</span>
              </div>
            )}
          </div>
          
          <div className="flex flex-col">
            <div className="flex items-start justify-between mb-2">
                <div>
                    <span className="text-sm text-gray-500">{product.category}</span>
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mt-1">{product.name}</h1>
                </div>
                <OriginalityBadge originality={product.originality} />
            </div>
            <p className="text-gray-600 mb-6 leading-relaxed">{product.description}</p>
            
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">مشخصات فنی</h3>
                    <ul className="space-y-2">
                        {product.specs.map(spec => (
                        <li key={spec.key} className="flex justify-between">
                            <span className="font-medium text-gray-600">{spec.key}:</span>
                            <span className="text-gray-800">{spec.value}</span>
                        </li>
                        ))}
                    </ul>
                </div>
                 <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">تاریخچه قیمت</h3>
                    {sortedPriceHistory.length > 0 ? (
                        <ul className="space-y-2 text-sm max-h-32 overflow-y-auto">
                            {sortedPriceHistory.map((entry, index) => (
                                <li key={index} className="flex justify-between items-center bg-gray-50 p-1.5 rounded-md">
                                    <span className="text-gray-600">{new Date(entry.date).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}</span>
                                    <span className={`font-semibold ${index === 0 ? 'text-blue-600' : 'text-gray-500'}`}>{entry.price.toLocaleString('fa-IR')} تومان</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-gray-500">تاریخچه‌ای برای قیمت این محصول وجود ندارد.</p>
                    )}
                </div>
            </div>

            <div className="mt-auto pt-6 border-t">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                 <div className="flex items-center gap-x-4">
                    {hasDiscount ? (
                        <div className="flex flex-col">
                           <div className="flex items-baseline gap-x-2">
                             <p className="text-3xl font-bold text-red-600">{finalPrice.toLocaleString('fa-IR')}</p>
                             <p className="text-2xl font-bold text-red-600">تومان</p>
                           </div>
                           <div className="flex items-center gap-x-2">
                              <del className="text-md text-gray-500">{product.price.toLocaleString('fa-IR')}</del>
                               <span className="bg-red-100 text-red-700 text-sm font-bold px-2 py-0.5 rounded-full">
                                  {product.discountPercent}%
                              </span>
                           </div>
                        </div>
                    ) : (
                        <p className="text-3xl font-bold text-blue-600">
                           {product.price.toLocaleString('fa-IR')} تومان
                        </p>
                    )}
                    <PriceAlertToggle productId={product.id} />
                </div>
                <div className="flex items-center border rounded-lg">
                  <button disabled={isOutOfStock} onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-3 py-2 text-lg font-bold text-gray-600 hover:bg-gray-100 rounded-e-lg disabled:opacity-50 disabled:cursor-not-allowed">-</button>
                  <input type="text" value={quantity} readOnly className="w-12 text-center font-semibold border-0 bg-transparent" />
                  <button disabled={isOutOfStock} onClick={() => setQuantity(q => q + 1)} className="px-3 py-2 text-lg font-bold text-gray-600 hover:bg-gray-100 rounded-s-lg disabled:opacity-50 disabled:cursor-not-allowed">+</button>
                </div>
              </div>
              {isOutOfStock ? (
                  <button
                      onClick={handleAddToOrder}
                      disabled={!isShopActive}
                      title={!isShopActive ? 'فروش موقتا متوقف شده است' : 'افزودن به سبد سفارش'}
                      className="w-full bg-yellow-500 text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-yellow-600 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                      افزودن به سبد سفارش
                  </button>
              ) : (
                  <button
                      onClick={handleAddToCart}
                      disabled={!isShopActive}
                      title={!isShopActive ? 'فروش موقتا متوقف شده است' : 'افزودن به سبد خرید'}
                      className="w-full bg-blue-600 text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-blue-700 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                      افزودن به سبد خرید
                  </button>
              )}
               {!isShopActive && <p className="text-center text-red-600 text-sm mt-2">فروش در حال حاضر متوقف شده است.</p>}
            </div>
          </div>
        </div>
      </div>

      {similarProducts.length > 0 && (
        <section className="animate-fade-in">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">محصولات مشابه</h2>
          <div className="flex overflow-x-auto space-s-4 pb-4 -mx-4 px-4">
            {similarProducts.map(similarProduct => (
              <div key={similarProduct.id} className="flex-shrink-0 w-60 md:w-64">
                <ProductCard
                  product={similarProduct}
                  onSelect={onProductSelect}
                  isShopActive={isShopActive}
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetailPage;