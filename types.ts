export interface PriceHistoryEntry {
  price: number;
  date: string;
}

export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  imageUrl: string;
  description: string;
  productCode: string;
  specs: { key: string; value: string }[];
  stock: number;
  averagePurchasePrice: number;
  originality: 'original' | 'copy';
  priceHistory: PriceHistoryEntry[];
  discountPercent?: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export type ShippingMethod = 'pickup' | 'courier' | 'tipax' | 'freight';

export interface ShippingInfo {
  name: string;
  address: string;
  mobile: string;
}

export interface OrderItem extends CartItem {
  costOfGoods: number;
}

export interface Order {
  id: string;
  userMobile: string; // The account mobile
  items: OrderItem[];
  total: number;
  discount: number; // Assuming discount might be added later
  finalTotal: number;
  totalCostOfGoods: number;
  shippingInfo: ShippingInfo;
  shippingMethod: ShippingMethod;
  date: string;
  status: 'processing' | 'shipped' | 'delivered';
}

// These were previously implicitly defined in users.ts, now explicit
export interface Transaction {
  id: number;
  type: 'deposit' | 'payment';
  amount: number;
  date: string;
  notes?: string;
}

export interface Invoice {
  id: string;
  items: CartItem[];
  total: number;
  date: string;
}

export interface Installment {
    amount: number;
    dueDate: string;
    status: 'paid' | 'unpaid';
    reminderSent?: boolean;
}

export interface Loan {
    id:string;
    totalAmount: number;
    remainingAmount: number;

    issueDate: string;
    installments: Installment[];
}

export interface LoanRequest {
    id: string;
    amount: number;
    date: string;
}

export interface CreditAccount {
    availableCredit: number;
    activeLoan: Loan | null;
    loanRequest: LoanRequest | null;
}

export interface User {
  id: number;
  name: string;
  mobile: string;
  address: string;
  email?: string;
  invoices: Invoice[];
  transactions: Transaction[];
  creditAccount: CreditAccount;
}

export type RequestedOrderStatus = 'submitted' | 'reviewing' | 'priced' | 'completed' | 'rejected';

export interface RequestedOrder {
  id: string;
  userMobile: string;
  items: CartItem[];
  status: RequestedOrderStatus;
  date: string;
  adminNotes?: string;
  quotedPrice?: number;
}

export interface PurchaseInvoiceItem {
  productId: number;
  name: string;
  quantity: number;
  unit: string;
  purchasePrice: number;
  discount: number;
}

export interface PurchaseInvoice {
  id: string;
  date: string;
  items: PurchaseInvoiceItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  notes?: string;
}

// Support Ticket System
export type TicketStatus = 'open' | 'pending_user' | 'pending_admin' | 'closed';

export interface TicketMessage {
  sender: 'user' | 'admin';
  text: string;
  timestamp: string;
}

export interface SupportTicket {
  id: string;
  userMobile: string;
  subject: string;
  status: TicketStatus;
  createdAt: string;
  messages: TicketMessage[];
}

// User Activity Center
export type UserActivityType = 'login' | 'logout' | 'order_placed' | 'ticket_reply' | 'loan_reminder';

export interface UserActivity {
  id: string;
  type: UserActivityType;
  message: string;
  timestamp: string;
  read: boolean;
  orderId?: string; // To link to a specific order
}

export interface DiscountCoupon {
  id: string;
  code: string;
  percentage: number;
  expiryDate: string;
  assignedUserMobile?: string;
  isUsed: boolean;
}

// --- App Settings ---

export interface InvoiceSettings {
  shopName: string;
  shopAddress: string;
  shopPhone: string;
  logoUrl: string;
  footerText: string;
  vatPercent: number;
  sendInvoiceNotification: boolean;
  invoiceNotificationPlatform: 'rubika' | 'telegram' | 'bale';
  invoiceNotificationChannelId: string;
}

export interface PrinterSettings {
  defaultPrinter: 'thermal' | 'a4' | 'dot-matrix';
  autoPrint: boolean;
  printCopies: number;
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
}

export interface PaymentGatewaySettings {
  activeGateway: 'zarinpal' | 'mellat' | 'saman' | 'payir' | 'idpay' | 'bitpay';
  zarinpalApiKey: string;
  mellatTerminalId: string;
  samanTerminalId: string;
  payirApiKey: string;
  idpayApiKey: string;
  bitpayApiKey: string;
  sendReceiptNotification: boolean;
  receiptNotificationPlatform: 'rubika' | 'telegram' | 'bale';
  receiptNotificationChannelId: string;
}

export interface SmsSettings {
  provider: 'kavenegar' | 'melipayamak';
  apiKey: string;
  orderConfirmationTemplate: string;
  orderShippedTemplate: string;
  loanReminderTemplate: string;
}

export interface NotificationSettings {
  admin: {
    newOrder: boolean;
    outOfStock: boolean;
    newTicket: boolean;
    expenseRegistration: boolean;
  };
  user: {
    orderStatusChange: boolean;
    ticketReply: boolean;
  };
}

export interface BackupSettings {
    autoBackupEnabled: boolean;
    autoBackupInterval: boolean; // true for 1 minute
    autoBackupOnOperation: boolean;
    lastAutoBackup: string | null;
    lastManualBackup: string | null;
}

export interface SeoSettings {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
}

export interface ReminderSettings {
    loanReminderEnabled: boolean;
    loanReminderDaysBefore: number;
}

export interface ShopStatusSettings {
    isShopActive: boolean;
    inactiveMessage: string;
}

export type IconName = 'SupportIcon' | 'GuaranteeIcon' | 'ShippingIcon' | 'ShieldCheckIcon' | 'QualityIcon' | 'WrenchIcon' | 'SealIcon' | 'ElectricIcon' | 'AccessoryIcon';

export interface HomepageContentSettings {
  hero: {
    imageUrl: string;
    title: string;
    subtitle: string;
  };
  features: {
    icon: IconName;
    title: string;
    description: string;
  }[];
  whyUs: {
    icon: IconName;
    title: string;
    description: string;
  }[];
  footer: {
    description: string;
    contactInfo: {
      address: string;
      phone: string;
      email: string;
    };
    quickLinks: { title: string; url: string }[];
    categoryLinks: { title: string; url: string }[];
  };
}

export interface AppSettings {
  invoice: InvoiceSettings;
  printer: PrinterSettings;
  paymentGateway: PaymentGatewaySettings;
  sms: SmsSettings;
  notifications: NotificationSettings;
  backup: BackupSettings;
  seo: SeoSettings;
  reminders: ReminderSettings;
  shopStatus: ShopStatusSettings;
  homepageContent: HomepageContentSettings;
}

// --- Expenses ---
export type ExpenseCategory = 'salary' | 'shipping' | 'utilities' | 'other';

export interface Expense {
  id: string;
  date: string;
  category: ExpenseCategory;
  amount: number;
  description: string;
}

// --- Check Management ---
export type CheckStatus = 'pending' | 'cleared' | 'bounced' | 'endorsed';

export interface Check {
  id: string;
  userId: number;
  userName: string;
  amount: number;
  bankName: string;
  checkNumber: string;
  dueDate: string;
  status: CheckStatus;
  notes?: string;
  registrationDate: string;
}

export interface CheckUsage {
    id: string;
    checkId: string;
    checkInfo: Omit<Check, 'id' | 'status'>;
    recipient: string;
    date: string;
    notes?: string;
}

export interface ScannedCheckData {
    amount: number | null;
    bankName: string | null;
    checkNumber: string | null;
    dueDate: string | null; // YYYY-MM-DD
}