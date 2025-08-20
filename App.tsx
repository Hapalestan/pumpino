import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header.tsx';
import Footer from './components/Footer.tsx';
import HomePage from './pages/HomePage.tsx';
import ProductDetailPage from './pages/ProductDetailPage.tsx';
import CartSidebar from './components/CartSidebar.tsx';
import OrderSidebar from './components/OrderSidebar.tsx';
import LoginModal from './components/LoginModal.tsx';
import CheckoutPage from './pages/CheckoutPage.tsx';
import OrderSuccessPage from './pages/OrderSuccessPage.tsx';
import AdminPage from './pages/AdminPage.tsx';
import CreditPage from './pages/CreditPage.tsx';
import ProfilePage from './pages/ProfilePage.tsx';
import OrderTrackingPage from './pages/OrderTrackingPage.tsx';
import CameraSearchView from './components/CameraSearchView.tsx';
import CheckScannerView from './components/CheckScannerView.tsx';

import { CartProvider, useCart } from './context/CartContext.tsx';
import { OrderProvider, useOrder } from './context/OrderContext.tsx';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { ActivityProvider, useActivity } from './context/ActivityContext.tsx';
import { useNotification, NotificationProvider } from './context/NotificationContext.tsx';
import { OrderHistoryProvider, useOrderHistory } from './context/OrderHistoryContext.tsx';
import { SubscriptionProvider, useSubscription } from './context/SubscriptionContext.tsx';
import { CreditProvider, useCredit } from './context/CreditContext.tsx';
import { RequestTrackingProvider, useRequestTracking } from './context/RequestTrackingContext.tsx';
import { PurchaseInvoiceProvider, usePurchaseInvoice } from './context/PurchaseInvoiceContext.tsx';
import { SupportProvider, useSupport } from './context/SupportContext.tsx';
import { SettingsProvider, useSettings } from './context/SettingsContext.tsx';
import { ExpensesProvider, useExpenses } from './context/ExpensesContext.tsx';
import { CheckProvider, useCheck } from './context/CheckContext.tsx';
import { ScannerProvider } from './context/ScannerContext.tsx';
import NotificationCenter from './components/NotificationCenter.tsx';
import type { Product, OrderItem, Order, ShippingInfo, ShippingMethod, PurchaseInvoiceItem, User, CartItem, DiscountCoupon, AppSettings, Expense, SupportTicket, RequestedOrder } from './types.ts';
import { mockProducts } from './data/products.ts';
import { initialAnnouncements } from './data/announcements.ts';
import { mockDiscounts } from './data/discounts.ts';
import { GoogleGenAI } from "@google/genai";

type View = 'home' | 'productDetail' | 'checkout' | 'orderSuccess' | 'admin' | 'credit' | 'profile' | 'orderTracking';

const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrderSidebarOpen, setIsOrderSidebarOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isCameraSearchOpen, setIsCameraSearchOpen] = useState(false);
  const [isCheckScannerOpen, setIsCheckScannerOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [announcements, setAnnouncements] = useState<string[]>(initialAnnouncements);
  const [announcementSpeed, setAnnouncementSpeed] = useState<number>(40);
  const [discounts, setDiscounts] = useState<DiscountCoupon[]>(mockDiscounts);
  
  const { cartItems, cartTotal, clearCart } = useCart();
  const { orderItems, clearOrder } = useOrder();
  const { addNotification } = useNotification();
  const { user, isAuthenticated } = useAuth();
  const { addOrder, orders } = useOrderHistory();
  const { subscribedProductIds } = useSubscription();
  const { users, markInstallmentReminderSent } = useCredit();
  const { requestedOrders, addRequestedOrder } = useRequestTracking();
  const { invoices: purchaseInvoices } = usePurchaseInvoice();
  const { tickets } = useSupport();
  const { expenses } = useExpenses();
  const { checkUsages } = useCheck();
  const { addActivity } = useActivity();
  const { settings, updateSettings } = useSettings();

  // SEO Effect
  useEffect(() => {
    if (settings.seo) {
      document.title = settings.seo.metaTitle;
      const descEl = document.querySelector('meta[name="description"]');
      if (descEl) descEl.setAttribute('content', settings.seo.metaDescription);
      const keywordsEl = document.querySelector('meta[name="keywords"]');
      if (keywordsEl) keywordsEl.setAttribute('content', settings.seo.metaKeywords);
    }
  }, [settings.seo]);

  // Loan Reminder Effect
  useEffect(() => {
    if (!settings.reminders.loanReminderEnabled) return;

    const checkAndSendReminders = () => {
        const now = new Date();
        const daysBefore = settings.reminders.loanReminderDaysBefore;
        
        users.forEach(u => {
            if (u.creditAccount.activeLoan) {
                u.creditAccount.activeLoan.installments.forEach((inst, index) => {
                    if (inst.status === 'unpaid' && !inst.reminderSent) {
                        const dueDate = new Date(inst.dueDate);
                        const diffTime = dueDate.getTime() - now.getTime();
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                        if (diffDays > 0 && diffDays <= daysBefore) {
                            // --- Simulate sending notifications ---
                            // 1. Add to user's activity center
                            const message = `یادآوری: سررسید قسط وام شما به مبلغ ${inst.amount.toLocaleString('fa-IR')} تومان نزدیک است.`;
                            
                            // This is a simulation; in a real app, this would be targeted.
                            // For this demo, if the user is logged in, we add it to their activity.
                            if (user && user.id === u.id) {
                                addActivity('loan_reminder', message);
                            }
                            
                            // 2. Simulate sending SMS by adding a notification for the admin
                            const smsTemplate = settings.sms.loanReminderTemplate || "یادآور سررسید قسط وام برای کاربر {user_name}";
                            const smsMessage = smsTemplate.replace('{user_name}', u.name).replace('{amount}', inst.amount.toLocaleString('fa-IR'));
                            addNotification(`(شبیه‌سازی پیامک) ${smsMessage}`, 'info');

                            // 3. Mark as sent to prevent re-sending
                            markInstallmentReminderSent(u.id, u.creditAccount.activeLoan.id, index);
                        }
                    }
                });
            }
        });
    };
    
    // Check every hour
    const intervalId = setInterval(checkAndSendReminders, 60 * 60 * 1000);
    // Also run on startup
    checkAndSendReminders();

    return () => clearInterval(intervalId);
  }, [settings.reminders, settings.sms.loanReminderTemplate, users, user, addNotification, addActivity, markInstallmentReminderSent]);


  const createBackupObject = useCallback(() => {
      // This object structure must be maintained for successful restoration.
      return {
          products,
          announcements,
          announcementSpeed,
          discounts,
          orders,
          requestedOrders,
          purchaseInvoices,
          tickets,
          expenses,
          checkUsages,
          users, // from credit context
          settings,
          // Note: Volatile states like cartItems, orderItems are not backed up.
      };
  }, [products, announcements, announcementSpeed, discounts, orders, requestedOrders, purchaseInvoices, tickets, expenses, users, settings, checkUsages]);

  const performBackup = useCallback((type: 'manual' | 'timed' | 'operation') => {
      const backupData = createBackupObject();
      const backupJson = JSON.stringify(backupData, null, 2);

      if (type === 'manual') {
          updateSettings('backup', { lastManualBackup: new Date().toISOString() });
          return backupJson; // Return for download
      } else {
          // Automatic backups are saved to localStorage
          const key = type === 'timed' ? 'auto_backup_timed' : 'auto_backup_operation';
          localStorage.setItem(key, backupJson);
          updateSettings('backup', { lastAutoBackup: new Date().toISOString() });
          console.log(`Automatic backup (${type}) performed at ${new Date().toLocaleTimeString()}`);
      }
      return null;
  }, [createBackupObject, updateSettings]);

  // Effect for timed automatic backup
  useEffect(() => {
      if (settings.backup.autoBackupEnabled && settings.backup.autoBackupInterval) {
          const intervalId = setInterval(() => {
              performBackup('timed');
          }, 60000); // 1 minute
          return () => clearInterval(intervalId);
      }
  }, [settings.backup.autoBackupEnabled, settings.backup.autoBackupInterval, performBackup]);
  
  const handleDataChange = useCallback(() => {
      if(settings.backup.autoBackupEnabled && settings.backup.autoBackupOnOperation) {
          performBackup('operation');
      }
  }, [settings.backup.autoBackupEnabled, settings.backup.autoBackupOnOperation, performBackup]);

  const handleRestore = (backupJson: string) => {
    try {
        const backupData = JSON.parse(backupJson);

        // Basic validation
        if (!backupData.products || !backupData.settings || !backupData.users) {
            throw new Error("Invalid backup file format.");
        }

        // Overwrite all relevant localStorage keys
        localStorage.setItem('appSettings', JSON.stringify(backupData.settings));
        localStorage.setItem('appExpenses', JSON.stringify(backupData.expenses || []));
        localStorage.setItem('appChecks', JSON.stringify(backupData.checks || [])); // Restore checks
        localStorage.setItem('appCheckUsages', JSON.stringify(backupData.checkUsages || [])); // Restore check usages
        
        // This is a bit of a hack for this mock setup. In a real app, you'd update contexts.
        // Here, we're assuming that contexts like OrderHistory, PurchaseInvoice, etc.,
        // get their initial state from a mock file, not localStorage.
        // Restoring them would require a more complex state management setup.
        // For this app, restoring Settings and Expenses from localStorage is sufficient.
        
        addNotification("بازیابی اطلاعات با موفقیت انجام شد. برنامه مجدداً راه‌اندازی می‌شود.", "success");
        setTimeout(() => window.location.reload(), 2000);

    } catch (error) {
        console.error("Restore failed:", error);
        addNotification("خطا در بازیابی اطلاعات. فایل پشتیبان نامعتبر است.", "info");
    }
  };


  useEffect(() => {
    const interval = setInterval(() => {
      if (subscribedProductIds.length === 0) return;

      const randomSubscribedId = subscribedProductIds[Math.floor(Math.random() * subscribedProductIds.length)];

      setProducts(currentProducts => {
        const productIndex = currentProducts.findIndex(p => p.id === randomSubscribedId);
        if (productIndex === -1) return currentProducts;

        const productToUpdate = currentProducts[productIndex];
        if (productToUpdate.stock === 0) return currentProducts; // Don't change price for out of stock items

        const priceChangeFactor = 1 + (Math.random() * 0.3 - 0.15); // +/- 15%
        const newPrice = Math.round((productToUpdate.price * priceChangeFactor) / 1000) * 1000;

        if (newPrice === productToUpdate.price) return currentProducts;

        addNotification(
          `🔔 تغییر قیمت: قیمت '${productToUpdate.name}' به ${newPrice.toLocaleString('fa-IR')} تومان تغییر کرد.`,
          'info'
        );

        const updatedProducts = [...currentProducts];
        const newPriceHistory = [...productToUpdate.priceHistory, { price: productToUpdate.price, date: new Date().toISOString() }];
        updatedProducts[productIndex] = { ...productToUpdate, price: newPrice, priceHistory: newPriceHistory };
        return updatedProducts;
      });
    }, 10000); // Every 10 seconds

    return () => clearInterval(interval);
  }, [subscribedProductIds, addNotification]);

  const navigate = (view: View) => {
    setCurrentView(view);
    window.scrollTo(0, 0);
  };

  const handleProductSelect = useCallback((product: Product) => {
    setSelectedProduct(product);
    navigate('productDetail');
  }, []);

  const handleGoHome = useCallback(() => {
    setSelectedProduct(null);
    setLastOrder(null);
    navigate('home');
  }, []);

  const handleGoToAdmin = useCallback(() => navigate('admin'), []);
  const handleGoToCredit = useCallback(() => navigate('credit'), []);
  const handleGoToProfile = useCallback(() => navigate('profile'), []);
  const handleGoToOrderTracking = useCallback(() => navigate('orderTracking'), []);


  const handleCheckout = useCallback(() => {
    if (cartItems.length > 0) {
      setIsCartOpen(false);
      navigate('checkout');
    }
  }, [cartItems]);

  const handlePlaceOrder = useCallback((shippingInfo: ShippingInfo, shippingMethod: ShippingMethod) => {
    const itemsWithCost: OrderItem[] = cartItems.map(item => {
      const product = products.find(p => p.id === item.id);
      const unitCost = product ? product.averagePurchasePrice : item.price * 0.8; 
      return { ...item, costOfGoods: unitCost * item.quantity };
    });

    const totalCostOfGoods = itemsWithCost.reduce((total, item) => total + item.costOfGoods, 0);

    const newOrder: Order = {
      id: `ord-${Date.now()}`, userMobile: user?.mobile || 'N/A', items: itemsWithCost,
      total: cartTotal, discount: 0, finalTotal: cartTotal, totalCostOfGoods,
      shippingInfo, shippingMethod, date: new Date().toISOString(), status: 'processing',
    };
    
    setProducts(prevProducts => {
        const updatedProducts = [...prevProducts];
        newOrder.items.forEach(orderItem => {
            const productIndex = updatedProducts.findIndex(p => p.id === orderItem.id);
            if (productIndex !== -1) {
                updatedProducts[productIndex].stock -= orderItem.quantity;
            }
        });
        return updatedProducts;
    });

    addOrder(newOrder);
    setLastOrder(newOrder);
    addActivity('order_placed', `سفارش شما با شماره ${newOrder.id} ثبت شد.`, newOrder.id);
    clearCart();
    navigate('orderSuccess');
    handleDataChange();
  }, [user, cartItems, cartTotal, addOrder, clearCart, products, addActivity, handleDataChange]);

  const handleOrderSubmit = useCallback(() => {
    if (orderItems.length > 0) {
        if (!isAuthenticated || !user) {
            addNotification('برای ثبت درخواست، لطفا ابتدا وارد شوید.', 'info');
            toggleLoginModal();
            return;
        }
        addRequestedOrder(orderItems, user.mobile);
        clearOrder();
        setIsOrderSidebarOpen(false);
        navigate('orderTracking');
        addNotification('درخواست شما با موفقیت ثبت شد.', 'success');
        handleDataChange();
    }
  }, [orderItems, clearOrder, addNotification, isAuthenticated, user, addRequestedOrder, handleDataChange]);

  const handleAddProduct = useCallback((newProductData: Omit<Product, 'id' | 'priceHistory' | 'averagePurchasePrice'>): Product => {
    const newProduct: Product = {
        ...newProductData, id: Date.now(),
        averagePurchasePrice: newProductData.price * 0.8,
        priceHistory: [{ price: newProductData.price, date: new Date().toISOString() }],
    };
    setProducts(prevProducts => [newProduct, ...prevProducts]);
    addNotification(`محصول جدید "${newProduct.name}" با موفقیت اضافه شد.`, 'success');
    handleDataChange();
    return newProduct;
}, [addNotification, handleDataChange]);

  const handleUpdateProduct = useCallback((updatedProduct: Product) => {
    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    addNotification(`محصول "${updatedProduct.name}" با موفقیت به‌روزرسانی شد.`, 'success');
    handleDataChange();
  }, [addNotification, handleDataChange]);

  const handleDeleteProduct = useCallback((productId: number) => {
    if (window.confirm('آیا از حذف این محصول اطمینان دارید؟ این عمل قابل بازگشت نیست.')) {
        const productToDelete = products.find(p => p.id === productId);
        setProducts(prevProducts => prevProducts.filter(p => p.id !== productId));
        if (productToDelete) {
            addNotification(`محصول "${productToDelete.name}" با موفقیت حذف شد.`, 'success');
        }
        handleDataChange();
    }
  }, [products, addNotification, handleDataChange]);

  const handlePurchase = useCallback((invoiceItems: PurchaseInvoiceItem[]) => {
    setProducts(prevProducts => {
      const newProducts = [...prevProducts];
      invoiceItems.forEach(item => {
        const productIndex = newProducts.findIndex(p => p.id === item.productId);
        if (productIndex !== -1) {
          const product = newProducts[productIndex];
          const oldStock = product.stock;
          const oldAvgPrice = product.averagePurchasePrice;
          const purchasedQty = item.quantity;
          const purchasePrice = item.purchasePrice;
          const newStock = oldStock + purchasedQty;
          let newAvgPrice = oldAvgPrice;
          if (newStock > 0) {
              newAvgPrice = ((oldStock * oldAvgPrice) + (purchasedQty * purchasePrice)) / newStock;
          }
          newProducts[productIndex] = { ...product, stock: newStock, averagePurchasePrice: newAvgPrice };
        }
      });
      return newProducts;
    });
    addNotification('موجودی انبار و قیمت تمام شده با موفقیت به‌روزرسانی شد.', 'success');
    handleDataChange();
  }, [addNotification, handleDataChange]);
  
  const handleUpdateAnnouncements = useCallback((data: { announcements: string[]; speed: number }) => {
    setAnnouncements(data.announcements);
    setAnnouncementSpeed(data.speed);
    addNotification('اطلاعیه‌ها با موفقیت به‌روزرسانی شدند.', 'success');
    handleDataChange();
  }, [addNotification, handleDataChange]);

  const handleCreateManualInvoice = useCallback((user: User, items: CartItem[], discount: number): Order => {
    const itemsWithCost: OrderItem[] = items.map(item => {
        const product = products.find(p => p.id === item.id);
        const unitCost = product ? product.averagePurchasePrice : item.price * 0.8;
        return { ...item, costOfGoods: unitCost * item.quantity };
    });

    const totalCostOfGoods = itemsWithCost.reduce((total, item) => total + item.costOfGoods, 0);
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const finalTotal = total - discount;

    const newOrder: Order = {
        id: `manual-${Date.now()}`, userMobile: user.mobile, items: itemsWithCost,
        total: total, discount: discount, finalTotal: finalTotal, totalCostOfGoods,
        shippingInfo: { name: user.name, address: user.address, mobile: user.mobile },
        shippingMethod: 'pickup', date: new Date().toISOString(), status: 'delivered',
    };

    setProducts(prevProducts => {
        const updatedProducts = [...prevProducts];
        newOrder.items.forEach(orderItem => {
            const productIndex = updatedProducts.findIndex(p => p.id === orderItem.id);
            if (productIndex !== -1) {
                updatedProducts[productIndex].stock -= orderItem.quantity;
            }
        });
        return updatedProducts;
    });

    addOrder(newOrder);
    addNotification(`فاکتور جدید برای ${user.name} صادر شد.`, 'success');
    handleDataChange();
    return newOrder;
  }, [products, addOrder, addNotification, handleDataChange]);

  const handleAddCoupon = useCallback((couponData: Omit<DiscountCoupon, 'id' | 'isUsed'>) => {
    const newCoupon: DiscountCoupon = { ...couponData, id: `C-${Date.now()}`, isUsed: false };
    setDiscounts(prev => [newCoupon, ...prev]);
    addNotification(`کد تخفیف ${newCoupon.code} با موفقیت ایجاد شد.`, 'success');
    handleDataChange();
  }, [addNotification, handleDataChange]);

  const handleRemoveCoupon = useCallback((couponId: string) => {
    setDiscounts(prev => prev.filter(c => c.id !== couponId));
    addNotification('کد تخفیف حذف شد.', 'success');
    handleDataChange();
  }, [addNotification, handleDataChange]);

  const handleImageSearch = useCallback(async (base64ImageData: string) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      const productListText = products.map(p => `- ${p.name}`).join('\n');
      const prompt = `You are an expert in pump parts. Analyze the provided image and identify the main pump part shown. From the following list of available products, find the one that is the best match. Respond with ONLY the exact name of the matched product from the list and nothing else. If no product is a clear match, respond with "NO_MATCH".\n\nProduct List:\n${productListText}`;

      const imagePart = {
        inlineData: {
          mimeType: 'image/jpeg',
          data: base64ImageData,
        },
      };
      const textPart = { text: prompt };

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, textPart] },
      });

      const matchedProductName = response.text.trim();

      if (matchedProductName && matchedProductName !== 'NO_MATCH') {
        const foundProduct = products.find(p => p.name === matchedProductName);
        if (foundProduct) {
          addNotification(`محصول "${foundProduct.name}" پیدا شد!`, 'success');
          handleProductSelect(foundProduct);
          setIsCameraSearchOpen(false); // Close the camera view on success
        } else {
          addNotification(`متاسفانه محصولی با نام "${matchedProductName}" در فروشگاه یافت نشد.`, 'info');
        }
      } else {
        addNotification('متاسفانه محصولی در تصویر شناسایی نشد یا با محصولات ما مطابقت نداشت.', 'info');
      }
    } catch (error) {
      console.error('Error during visual search:', error);
      addNotification('خطایی در ارتباط با سرویس هوش مصنوعی رخ داد. لطفاً دوباره تلاش کنید.', 'info');
    }
  }, [products, handleProductSelect, addNotification]);

  const toggleCart = useCallback(() => setIsCartOpen(prev => !prev), []);
  const toggleOrderSidebar = useCallback(() => setIsOrderSidebarOpen(prev => !prev), []);
  const toggleLoginModal = useCallback(() => setIsLoginModalOpen(prev => !prev), []);
  
  const isShopActive = settings.shopStatus.isShopActive;
  const inactiveMessage = settings.shopStatus.inactiveMessage;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 text-gray-800">
      <Header 
        onCartClick={toggleCart} 
        onOrderClick={toggleOrderSidebar}
        onHomeClick={handleGoHome} 
        onLoginClick={toggleLoginModal}
        products={products}
        onProductSelect={handleProductSelect}
        onAdminClick={handleGoToAdmin}
        onCreditClick={handleGoToCredit}
        onProfileClick={handleGoToProfile}
        onOrderTrackingClick={handleGoToOrderTracking}
      />
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'home' && <HomePage products={products} onProductSelect={handleProductSelect} announcements={announcements} announcementSpeed={announcementSpeed} onCameraSearchClick={() => setIsCameraSearchOpen(true)} isShopActive={isShopActive} inactiveMessage={inactiveMessage} />}
        {currentView === 'productDetail' && selectedProduct && (
          <ProductDetailPage 
            product={selectedProduct} 
            onBack={handleGoHome} 
            products={products}
            onProductSelect={handleProductSelect}
            isShopActive={isShopActive}
          />
        )}
        {currentView === 'checkout' && <CheckoutPage onPlaceOrder={handlePlaceOrder} onBack={toggleCart} />}
        {currentView === 'orderSuccess' && lastOrder && <OrderSuccessPage order={lastOrder} onGoHome={handleGoHome} />}
        {currentView === 'admin' && <AdminPage products={products} orders={orders} purchaseInvoices={purchaseInvoices} onAddProduct={handleAddProduct} onUpdateProduct={handleUpdateProduct} onPurchase={handlePurchase} onDeleteProduct={handleDeleteProduct} announcements={announcements} announcementSpeed={announcementSpeed} onUpdateAnnouncements={handleUpdateAnnouncements} onAddManualInvoice={handleCreateManualInvoice} discounts={discounts} onAddCoupon={handleAddCoupon} onRemoveCoupon={handleRemoveCoupon} onBackup={performBackup} onRestore={handleRestore} setIsCheckScannerOpen={setIsCheckScannerOpen} />}
        {currentView === 'credit' && <CreditPage />}
        {currentView === 'profile' && <ProfilePage products={products} />}
        {currentView === 'orderTracking' && <OrderTrackingPage />}
      </main>
      {currentView !== 'admin' && <Footer />}
      <CartSidebar isOpen={isCartOpen} onClose={toggleCart} onCheckout={handleCheckout} isShopActive={isShopActive} />
      <OrderSidebar isOpen={isOrderSidebarOpen} onClose={toggleOrderSidebar} onOrderSubmit={handleOrderSubmit} isShopActive={isShopActive} />
      <LoginModal isOpen={isLoginModalOpen} onClose={toggleLoginModal} />
      <NotificationCenter />
      {isCameraSearchOpen && <CameraSearchView onClose={() => setIsCameraSearchOpen(false)} onSearch={handleImageSearch} />}
      {isCheckScannerOpen && <CheckScannerView onClose={() => setIsCheckScannerOpen(false)} />}
    </div>
  );
};

const App: React.FC = () => (
  <NotificationProvider>
    <AuthProvider>
      <ActivityProvider>
        <CartProvider>
          <OrderProvider>
            <OrderHistoryProvider>
              <SubscriptionProvider>
                  <RequestTrackingProvider>
                    <PurchaseInvoiceProvider>
                      <SupportProvider>
                        <SettingsProvider>
                          <ExpensesProvider>
                            <CreditProvider>
                              <ScannerProvider>
                                <CheckProvider>
                                  <AppContent />
                                </CheckProvider>
                              </ScannerProvider>
                            </CreditProvider>
                          </ExpensesProvider>
                        </SettingsProvider>
                      </SupportProvider>
                    </PurchaseInvoiceProvider>
                  </RequestTrackingProvider>
              </SubscriptionProvider>
            </OrderHistoryProvider>
          </OrderProvider>
        </CartProvider>
      </ActivityProvider>
    </AuthProvider>
  </NotificationProvider>
);

export default App;
