export interface BusinessLocation {
  label: string;
  country: string;
  phone: string;
  whatsapp: string;
  address: string;
  mapsUrl: string;
  googleBusinessProfileUrl?: string;
  hours: string;
  notes?: string;
}

export interface PaymentGatewayConfig {
  defaultFallbackMode: 'paystack_usd' | 'qatar_bank_transfer';
  qarToUsdRate: number;
  bankName: string;
  bankAccountName: string;
  bankIbanOrNumber: string;
  paymentInstructions: string;
}

export interface SiteSettings {
  companyName: string;
  heroHeadline: string;
  heroSubtext: string;
  qatarLocation: BusinessLocation;
  nigeriaLocation: BusinessLocation;
  paymentConfig: PaymentGatewayConfig;
  updatedAt?: unknown;
}

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  body: string;
  highlights?: string[];
  updatedAt?: unknown;
}

export interface SlideshowSlide {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  imageUrl: string;
  ctaLabel?: string;
  ctaPath?: string;
  sortOrder: number;
  active: boolean;
  updatedAt?: unknown;
}

export type ServiceCategory =
  | 'maintenance'
  | 'diagnostics'
  | 'mercedes_keys'
  | 'ecu_programming'
  | 'mechanical'
  | 'electrical';

export interface ServiceItem {
  id: string;
  title: string;
  category: ServiceCategory;
  description: string;
  priceQar: number;
  isProvisionalDemoPrice: boolean;
  billingCadence: 'one_time' | 'monthly_quarterly';
  quarterlyDiscountPct?: number;
  features?: string[];
  imageUrl?: string;
  featured?: boolean;
  active: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface SparePart {
  id: string;
  name: string;
  partNumber: string;
  brandCompatibility: string;
  category: string;
  description: string;
  priceQar: number;
  inStock: boolean;
  imageUrl?: string;
  active: boolean;
  updatedAt?: unknown;
}

export interface TechnicalResource {
  id: string;
  title: string;
  category: string;
  version: string;
  fileType: string;
  fileSizeLabel: string;
  summary: string;
  downloadUrl: string;
  requiresAuth: boolean;
  publishedDate: string;
  active: boolean;
  updatedAt?: unknown;
}

export interface NewsOffer {
  id: string;
  kind: 'news' | 'offer';
  title: string;
  summary: string;
  body: string;
  category: string;
  discountBadge?: string;
  validUntil?: string;
  priceQar?: number;
  imageUrl?: string;
  publishedAt: string;
  active: boolean;
  updatedAt?: unknown;
}

export interface MediaItem {
  id: string;
  title: string;
  mediaType: 'photo' | 'video';
  category: string;
  caption: string;
  imageUrl: string;
  videoUrl?: string;
  publishedAt: string;
  active: boolean;
  updatedAt?: unknown;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  active: boolean;
  updatedAt?: unknown;
}

export interface EnquiryRecord {
  id: string;
  userId?: string | null;
  name: string;
  email: string;
  phone: string;
  country?: string;
  location: 'qatar' | 'nigeria' | 'general';
  subject: string;
  vehicleInfo?: string;
  message: string;
  status: 'new' | 'in_progress' | 'resolved';
  adminNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MaintenanceSubscription {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  country: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: string;
  registrationNumber: string;
  preferredLocation: 'qatar' | 'nigeria';
  planId: string;
  planTitle: string;
  billingCycle: 'monthly' | 'quarterly';
  amountQar: number;
  currency: 'QAR';
  paymentMethod: 'paystack_qar' | 'paystack_usd' | 'qatar_bank_transfer';
  paymentCurrency: string;
  paymentAmount: number;
  status: 'pending_payment' | 'active' | 'past_due' | 'cancelled';
  nextRenewalDate: string;
  lastPaymentRef?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SubscriptionPayment {
  id: string;
  userId: string;
  subscriptionId: string;
  reference: string;
  gateway: 'paystack_qar' | 'paystack_usd' | 'qatar_bank_transfer';
  displayAmountQar: number;
  chargedCurrency: string;
  chargedAmount: number;
  status: 'pending' | 'verified' | 'failed' | 'refunded';
  customerEmail: string;
  planTitle: string;
  billingCycle: 'monthly' | 'quarterly';
  paidAt?: string;
  failureReason?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomerNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'payment_success' | 'payment_failed' | 'renewal_reminder' | 'subscription_cancelled' | 'info';
  read: boolean;
  createdAt?: unknown;
}

export interface PaystackCapabilities {
  configured: boolean;
  supportsQAR: boolean;
  internationalUsdEnabled: boolean;
  supportedCurrencies: string[];
  accountCurrency: string | null;
  publicKeyConfigured: boolean;
  message: string;
}
