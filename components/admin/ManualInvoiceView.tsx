import React, { useState, useMemo, useEffect } from 'react';
import type { User, Product, CartItem } from '../../types.ts';
import PlusIcon from '../icons/PlusIcon.tsx';
import TrashIcon from '../icons/TrashIcon.tsx';
import SearchIcon from '../icons/SearchIcon.tsx';

// Props interface
interface ManualInvoiceViewProps {
    users: User[];
    products: Product[];
    onSave: (user: User, items: CartItem[], discount: number) => void;
}

const ManualInvoiceView: React.FC<ManualInvoiceViewProps> = ({ users, products, onSave }) => {
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [invoiceItems, setInvoiceItems] = useState<CartItem[]>([]);
    const [discount, setDiscount] = useState<number>(0);

    const handleUserSelect = (user: User) => {
        setSelectedUser(user);
    };

    const handleProductSelect = (product: Product) => {
        if (invoiceItems.some(item => item.id === product.id)) return;
        if (product.stock <= 0) {
            alert('این محصول موجودی ندارد.');
            return;
        }
        const newItem: CartItem = { ...product, quantity: 1 };
        setInvoiceItems(prev => [...prev, newItem]);
    };
    
    const updateItem = (productId: number, newQuantity: number, newPrice: number) => {
        setInvoiceItems(prev => prev.map(item => {
            if (item.id === productId) {
                // Ensure quantity doesn't exceed stock
                const product = products.find(p => p.id === productId);
                const maxQuantity = product ? product.stock : item.quantity;
                const safeQuantity = Math.max(1, Math.min(newQuantity, maxQuantity));

                return { ...item, quantity: safeQuantity, price: newPrice };
            }
            return item;
        }));
    };
    
    const removeItem = (productId: number) => {
        setInvoiceItems(prev => prev.filter(item => item.id !== productId));
    };

    const handleSaveInvoice = () => {
        if (!selectedUser) {
            alert('لطفا یک مشتری را انتخاب کنید.');
            return;
        }
        if (invoiceItems.length === 0) {
            alert('لطفا حداقل یک محصول به فاکتور اضافه کنید.');
            return;
        }
        onSave(selectedUser, invoiceItems, discount);
    };

    const { subtotal, total } = useMemo(() => {
        const sub = invoiceItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const tot = sub - discount;
        return { subtotal: sub, total: tot };
    }, [invoiceItems, discount]);

    return (
        <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold">صدور فاکتور فروش</h2>

            {/* User Selection */}
            <div className="bg-white p-4 rounded-lg shadow-sm border">
                <h3 className="font-bold text-lg mb-2">۱. انتخاب مشتری</h3>
                {selectedUser ? (
                    <div className="flex justify-between items-center bg-blue-50 p-3 rounded-lg">
                        <div>
                            <p className="font-bold">{selectedUser.name}</p>
                            <p className="text-sm text-gray-600">{selectedUser.mobile}</p>
                        </div>
                        <button onClick={() => setSelectedUser(null)} className="text-sm font-semibold text-red-600 hover:underline">تغییر مشتری</button>
                    </div>
                ) : (
                    <UserSearch users={users} onUserSelect={handleUserSelect} />
                )}
            </div>

            {/* Product Selection and Items */}
            <div className="bg-white p-4 rounded-lg shadow-sm border">
                <h3 className="font-bold text-lg mb-2">۲. افزودن کالا</h3>
                <ProductSearch products={products} onProductSelect={handleProductSelect} />

                <div className="mt-4 space-y-3">
                    {invoiceItems.map(item => (
                        <InvoiceItemRow key={item.id} item={item} onUpdate={updateItem} onRemove={removeItem} />
                    ))}
                    {invoiceItems.length === 0 && <p className="text-center text-gray-500 py-4">هنوز کالایی به فاکتور اضافه نشده است.</p>}
                </div>
            </div>

            {/* Totals and Actions */}
            <div className="bg-white p-4 rounded-lg shadow-sm border grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                    <div className="flex justify-between items-center">
                        <span className="font-medium">جمع جزء:</span>
                        <span className="font-semibold">{subtotal.toLocaleString('fa-IR')} تومان</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <label className="font-medium">تخفیف (تومان):</label>
                        <input 
                            type="number"
                            value={discount}
                            onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))}
                            className="w-32 p-1.5 border border-gray-300 rounded-md text-left bg-white"
                        />
                    </div>
                    <div className="border-t pt-3 flex justify-between items-center text-xl font-bold text-blue-600">
                        <span>مبلغ نهایی:</span>
                        <span>{total.toLocaleString('fa-IR')} تومان</span>
                    </div>
                </div>
                <div className="flex items-end">
                    <button 
                        onClick={handleSaveInvoice}
                        disabled={!selectedUser || invoiceItems.length === 0}
                        className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
                    >
                        صادر کردن فاکتور
                    </button>
                </div>
            </div>
        </div>
    );
};

// Sub-components for ManualInvoiceView

const UserSearch: React.FC<{ users: User[], onUserSelect: (user: User) => void }> = ({ users, onUserSelect }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<User[]>([]);

    useEffect(() => {
        if (!query.trim()) {
            setResults([]);
            return;
        }
        const lowerQuery = query.toLowerCase();
        setResults(users.filter(u => 
            u.name.toLowerCase().includes(lowerQuery) || 
            u.mobile.includes(lowerQuery)
        ).slice(0, 5));
    }, [query, users]);

    const handleSelect = (user: User) => {
        onUserSelect(user);
        setQuery('');
        setResults([]);
    };
    
    return (
         <div className="relative">
            <div className="relative">
                <input 
                    type="text" 
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="جستجوی مشتری بر اساس نام یا موبایل..."
                    className="w-full p-2 ps-10 border-gray-300 rounded-md shadow-sm bg-white"
                />
                 <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
                    <SearchIcon className="w-5 h-5 text-gray-400" />
                </div>
            </div>
            {results.length > 0 && (
                <ul className="absolute top-full mt-1 w-full bg-white rounded-md shadow-lg border z-10 max-h-60 overflow-y-auto">
                    {results.map(user => (
                        <li key={user.id} onClick={() => handleSelect(user)} className="p-3 hover:bg-gray-100 cursor-pointer border-b last:border-0">
                            <p className="font-semibold">{user.name}</p>
                            <p className="text-sm text-gray-500">{user.mobile}</p>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

const ProductSearch: React.FC<{ products: Product[], onProductSelect: (product: Product) => void }> = ({ products, onProductSelect }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<Product[]>([]);
    
    useEffect(() => {
        if(query.trim() === '') {
            setResults([]);
            return;
        }
        setResults(products.filter(p => p.name.toLowerCase().includes(query.toLowerCase())).slice(0, 5));
    }, [query, products]);

    const handleSelect = (product: Product) => {
        onProductSelect(product);
        setQuery('');
        setResults([]);
    };

    return (
        <div className="relative">
            <div className="relative">
                <input 
                    type="text" 
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="جستجوی نام محصول..."
                    className="w-full p-2 ps-10 border-gray-300 rounded-md shadow-sm bg-white"
                />
                 <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
                    <SearchIcon className="w-5 h-5 text-gray-400" />
                </div>
            </div>
            {results.length > 0 && (
                <ul className="absolute top-full mt-1 w-full bg-white rounded-md shadow-lg border z-10 max-h-60 overflow-y-auto">
                    {results.map(product => (
                        <li key={product.id} onClick={() => handleSelect(product)} className="p-3 hover:bg-gray-100 cursor-pointer border-b last:border-0">
                            {product.name}
                            <span className="text-xs text-gray-500 me-2">(موجودی: {product.stock})</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

const InvoiceItemRow: React.FC<{ item: CartItem, onUpdate: (id: number, qty: number, price: number) => void, onRemove: (id: number) => void }> = ({ item, onUpdate, onRemove }) => {
    
    const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onUpdate(item.id, Number(e.target.value), item.price);
    };

    const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onUpdate(item.id, item.quantity, Number(e.target.value));
    };

    return (
        <div className="p-3 bg-white border rounded-lg grid grid-cols-1 md:grid-cols-5 gap-3 items-center">
            <div className="md:col-span-2">
                <p className="font-semibold text-gray-800">{item.name}</p>
                <p className="text-xs text-gray-500">موجودی: {item.stock}</p>
            </div>
            <div>
                <label className="text-xs text-gray-500">تعداد</label>
                <input 
                    type="number" 
                    value={item.quantity} 
                    onChange={handleQuantityChange}
                    className="w-full mt-1 p-1.5 border rounded-md bg-white"
                    min="1"
                    max={item.stock}
                />
            </div>
            <div>
                <label className="text-xs text-gray-500">قیمت واحد</label>
                <input 
                    type="number" 
                    value={item.price} 
                    onChange={handlePriceChange}
                    className="w-full mt-1 p-1.5 border rounded-md bg-white"
                    min="0"
                />
            </div>
            <div className="flex flex-col items-end">
                <p className="font-bold text-gray-800 text-left">{(item.price * item.quantity).toLocaleString('fa-IR')} ت</p>
                <button onClick={() => onRemove(item.id)} className="p-1 text-red-500 hover:text-red-700 mt-1">
                    <TrashIcon className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
};

export default ManualInvoiceView;
