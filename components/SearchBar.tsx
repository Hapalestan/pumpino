import React, { useState, useEffect, useRef } from 'react';
import type { Product } from '../types.ts';
import { useCart } from '../context/CartContext.tsx';
import SearchIcon from './icons/SearchIcon.tsx';

interface SearchBarProps {
  products: Product[];
  onProductSelect: (product: Product) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ products, onProductSelect }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const { addToCart } = useCart();

  useEffect(() => {
    if (query.trim() === '') {
      setResults([]);
      return;
    }

    const lowercasedQuery = query.toLowerCase();
    const filteredProducts = products.filter(product =>
      product.name.toLowerCase().includes(lowercasedQuery)
    );
    setResults(filteredProducts);
  }, [query, products]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelectProduct = (product: Product) => {
    setQuery('');
    setResults([]);
    setIsFocused(false);
    onProductSelect(product);
  };

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
      e.stopPropagation();
      addToCart(product, 1);
  }

  return (
    <div className="relative w-full max-w-lg" ref={searchRef}>
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          placeholder="جستجوی محصول..."
          className="w-full py-2.5 ps-10 pe-4 bg-gray-100 border-2 border-transparent rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
        />
        <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
          <SearchIcon className="w-5 h-5 text-gray-400" />
        </div>
      </div>
      {isFocused && query && (
        <div className="absolute top-full mt-2 w-full bg-white rounded-lg shadow-xl overflow-hidden z-50 border max-h-96 overflow-y-auto">
          {results.length > 0 ? (
            <ul>
              {results.map(product => (
                <li key={product.id} className="border-b last:border-b-0">
                  <div className="flex items-center p-3 hover:bg-gray-50 transition-colors">
                    <img src={product.imageUrl} alt={product.name} className="w-16 h-16 object-cover rounded-md me-4" />
                    <div className="flex-grow">
                      <a href="#" onClick={(e) => { e.preventDefault(); handleSelectProduct(product); }} className="font-semibold text-gray-800 hover:text-blue-600">{product.name}</a>
                      <p className="text-sm text-blue-600 font-medium mt-1">{product.price.toLocaleString('fa-IR')} تومان</p>
                    </div>
                    {product.stock > 0 && (
                        <button 
                        onClick={(e) => handleAddToCart(e, product)}
                        className="bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1.5 rounded-md hover:bg-blue-200 transition-colors"
                        >
                        افزودن
                        </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-4 text-center text-gray-500">
              محصولی یافت نشد.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;