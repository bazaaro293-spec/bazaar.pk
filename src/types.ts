import type { Timestamp } from 'firebase/firestore';

export type Category =
  | 'Kitchen'
  | 'Perfume'
  | 'Jewelry'
  | 'Hangers'
  | 'T-Shirts'
  | 'Beauty'
  | 'Electronics'
  | 'Watches'
  | 'Fragrance'
  | 'Fashion'
  | 'Home';

export const STOREFRONT_COLLECTIONS: Category[] = [
  'Kitchen',
  'Perfume',
  'Jewelry',
  'Hangers',
  'T-Shirts',
  'Beauty',
];

export const CATEGORIES: Category[] = [
  'Kitchen',
  'Perfume',
  'Jewelry',
  'Hangers',
  'T-Shirts',
  'Beauty',
  'Electronics',
  'Watches',
  'Fragrance',
  'Fashion',
  'Home',
];

export const BRAND_LOGO_URL =
  '/src/assets/images/bazaar_logo_mark_1797934323578.jpg';

export interface CollectionMeta {
  category: Category;
  label: string;
  tagline: string;
  bannerUrl: string;
  bannerAlt: string;
  /** Additional legacy categories merged into this collection view on storefront */
  aliases: Category[];
}

export const COLLECTION_META: CollectionMeta[] = [
  {
    category: 'Kitchen',
    label: 'Kitchen',
    tagline: 'Cookware, silicone utensil sets & modern kitchen essentials',
    bannerUrl: '/src/assets/images/banner_kitchen_bw_1797934324720.jpg',
    bannerAlt: 'Black and white studio banner of minimalist kitchen utensils and cookware',
    aliases: [],
  },
  {
    category: 'Perfume',
    label: 'Perfume',
    tagline: 'Long-lasting oud, amber & signature everyday fragrances',
    bannerUrl: '/src/assets/images/product_fragrance_1797848625356.jpg',
    bannerAlt: 'Monochrome studio banner of luxury amber oud perfume bottle',
    aliases: ['Fragrance'],
  },
  {
    category: 'Jewelry',
    label: 'Jewelry',
    tagline: 'Everyday chains, rings, bracelets & timeless watches',
    bannerUrl: '/src/assets/images/banner_jewelry_bw_1797934324809.jpg',
    bannerAlt: 'Black and white studio banner of minimalist rings, necklace, and earrings',
    aliases: ['Watches'],
  },
  {
    category: 'Hangers',
    label: 'Hangers',
    tagline: 'Heavy-duty wardrobe hangers & smart closet organizers',
    bannerUrl: '/src/assets/images/banner_hangers_bw_1797934324449.jpg',
    bannerAlt: 'Monochrome studio banner of minimalist wooden and metal clothes hangers on a rack',
    aliases: [],
  },
  {
    category: 'T-Shirts',
    label: 'T-Shirts',
    tagline: 'Breathable cotton tees, casual essentials & clean fits',
    bannerUrl: '/src/assets/images/banner_tshirts_bw_1797934323987.jpg',
    bannerAlt: 'Black and white studio banner of folded cotton t-shirts in monochrome tones',
    aliases: [],
  },
  {
    category: 'Beauty',
    label: 'Beauty',
    tagline: 'Daily skincare, serums & clean self-care essentials',
    bannerUrl: '/src/assets/images/banner_beauty_bw_1797934324287.jpg',
    bannerAlt: 'Monochrome studio banner of minimalist skincare serum bottles and cream jar',
    aliases: [],
  },
];

export function matchesCollection(
  productCategory: Category,
  selected: Category | 'All'
): boolean {
  if (selected === 'All') return true;
  if (productCategory === selected) return true;
  const meta = COLLECTION_META.find((m) => m.category === selected);
  return meta ? meta.aliases.includes(productCategory) : false;
}

export type DeliveryTag =
  | 'Express Same-Day'
  | 'Priority Next-Day'
  | 'Standard 2-4 Days';

export const DELIVERY_TAGS: DeliveryTag[] = [
  'Express Same-Day',
  'Priority Next-Day',
  'Standard 2-4 Days',
];

export type DeliveryMethod =
  | 'express_same_day'
  | 'priority_next_day'
  | 'standard';

export type PaymentMethod = 'cod' | 'easypaisa' | 'jazzcash' | 'card';

export type PaymentStatus = 'Pending' | 'Awaiting COD' | 'Paid' | 'Refunded';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const PAYMENT_STATUSES: PaymentStatus[] = [
  'Pending',
  'Awaiting COD',
  'Paid',
  'Refunded',
];

export const ADMIN_EMAIL = 'bazaaro293@gmail.com';
export const FREE_STANDARD_THRESHOLD = 5000;

export const MAX_LENGTHS = {
  productTitle: 120,
  productSku: 40,
  productBrand: 60,
  productDescription: 1500,
  imageUrl: 300,
  visualKey: 40,
  shippingName: 100,
  shippingPhone: 24,
  shippingAddress: 300,
  shippingCity: 60,
  postalCode: 16,
  trackingNumber: 64,
  notes: 400,
  maxOrderItems: 20,
  blogTitle: 140,
  blogSlug: 100,
  blogExcerpt: 320,
  blogContent: 12000,
  blogKeywords: 250,
  blogAuthor: 60,
  pageTitle: 160,
  pageSubtitle: 400,
  pageBadge: 120,
  pageCta: 60,
  pageBody: 10000,
  seoTitle: 120,
  seoDescription: 320,
  seoKeywords: 300,
} as const;

export const PATTERNS = {
  sku: /^[A-Z0-9-]+$/,
  phone: /^[0-9+\-\s]+$/,
  id: /^[a-zA-Z0-9_-]+$/,
  slug: /^[a-z0-9-]+$/,
} as const;

export interface DeliveryOptionInfo {
  id: DeliveryMethod;
  label: string;
  eta: string;
  fee: number;
  detail: string;
}

export const DELIVERY_OPTIONS: DeliveryOptionInfo[] = [
  {
    id: 'express_same_day',
    label: 'Express Same-Day',
    eta: 'Today before 9 PM',
    fee: 450,
    detail: 'Available in Karachi, Lahore & Islamabad',
  },
  {
    id: 'priority_next_day',
    label: 'Priority Next-Day',
    eta: 'Next business day',
    fee: 250,
    detail: 'Air courier dispatch across major cities',
  },
  {
    id: 'standard',
    label: 'Standard Delivery',
    eta: '2–4 business days',
    fee: 150,
    detail: 'Free nationwide on orders Rs. 5,000+',
  },
];

export interface PaymentOptionInfo {
  id: PaymentMethod;
  label: string;
  subtitle: string;
}

export const PAYMENT_OPTIONS: PaymentOptionInfo[] = [
  {
    id: 'cod',
    label: 'Cash on Delivery',
    subtitle: 'Pay in cash when your parcel arrives',
  },
  {
    id: 'easypaisa',
    label: 'EasyPaisa',
    subtitle: 'Order reserved; pay via mobile wallet reference',
  },
  {
    id: 'jazzcash',
    label: 'JazzCash',
    subtitle: 'Order reserved; pay via mobile wallet reference',
  },
  {
    id: 'card',
    label: 'Debit / Credit Card',
    subtitle: 'Order reserved for manual card verification',
  },
];

export const PAKISTAN_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
  'Abbottabad',
  'Bahawalpur',
  'Sargodha',
] as const;

export interface Product {
  id: string;
  title: string;
  sku: string;
  brand: string;
  category: Category;
  price: number;
  compareAtPrice?: number;
  stock: number;
  description: string;
  imageUrl: string;
  visualKey?: string;
  deliveryTag: DeliveryTag;
  featured: boolean;
  active: boolean;
  rating: number;
  reviewCount: number;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
  isPreview?: boolean;
}

export interface ProductInput {
  title: string;
  sku: string;
  brand: string;
  category: Category;
  price: number;
  compareAtPrice?: number;
  stock: number;
  description: string;
  imageUrl: string;
  visualKey?: string;
  deliveryTag: DeliveryTag;
  featured: boolean;
  active: boolean;
  rating: number;
  reviewCount: number;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
}

export interface OrderItem {
  productId: string;
  title: string;
  sku: string;
  price: number;
  quantity: number;
  imageUrl: string;
  visualKey?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerEmail: string;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  postalCode?: string;
  deliveryMethod: DeliveryMethod;
  deliveryFee: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  total: number;
  status: OrderStatus;
  trackingNumber?: string;
  notes?: string;
  items: OrderItem[];
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface UserProfile {
  displayName: string;
  email: string;
  phone?: string;
  defaultAddress?: string;
  defaultCity?: string;
  postalCode?: string;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: Category;
  seoKeywords?: string;
  authorName: string;
  readTimeMinutes: number;
  imageUrl: string;
  published: boolean;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
  isPreview?: boolean;
}

export interface BlogPostInput {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: Category;
  seoKeywords?: string;
  authorName: string;
  readTimeMinutes: number;
  imageUrl: string;
  published: boolean;
}

export type ThemePresetId =
  | 'mono'
  | 'emerald'
  | 'ivory'
  | 'slate'
  | 'obsidian'
  | 'custom';

export type ThemeRadius = 'sharp' | 'rounded' | 'soft';

export interface CustomCollectionOverride {
  category: Category;
  label: string;
  tagline: string;
  bannerUrl: string;
  visible: boolean;
  order: number;
}

export function parseCollectionOverrides(
  json?: string
): CustomCollectionOverride[] {
  if (!json || !json.trim()) return [];
  try {
    const parsed = JSON.parse(json) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (x): x is CustomCollectionOverride =>
          Boolean(
            x &&
              typeof x === 'object' &&
              typeof (x as CustomCollectionOverride).category === 'string'
          )
      )
      .map((x, idx) => ({
        category: x.category,
        label: String(x.label || x.category).slice(0, 40),
        tagline: String(x.tagline || '').slice(0, 140),
        bannerUrl: String(x.bannerUrl || '').slice(0, 300),
        visible: x.visible !== false,
        order: Number.isFinite(Number(x.order)) ? Number(x.order) : idx,
      }));
  } catch {
    return [];
  }
}

export function resolveCollections(
  collectionConfigJson?: string
): (CollectionMeta & { visible: boolean; order: number })[] {
  const overrides = parseCollectionOverrides(collectionConfigJson);
  const byCat = new Map(overrides.map((o) => [o.category, o]));
  return COLLECTION_META.map((base, idx) => {
    const ov = byCat.get(base.category);
    if (!ov) return { ...base, visible: true, order: idx };
    return {
      ...base,
      label: ov.label.trim() || base.label,
      tagline: ov.tagline.trim() || base.tagline,
      bannerUrl: ov.bannerUrl.trim() || base.bannerUrl,
      visible: ov.visible !== false,
      order: ov.order,
    };
  }).sort((a, b) => a.order - b.order);
}

export interface StoreSettings {
  whatsappNumber: string;
  supportPhone: string;
  supportEmail: string;
  defaultSeoTitle?: string;
  defaultSeoDescription?: string;
  defaultSeoKeywords?: string;
  ogImageUrl?: string;
  storeName?: string;
  liveDomain?: string;
  googleSiteVerification?: string;
  robotsTxt?: string;
  seoNoIndex?: boolean;
  localSeoCity?: string;
  themePreset?: ThemePresetId;
  themeAccent?: string;
  themeCanvas?: string;
  themeSurface?: string;
  themeInk?: string;
  themeRadius?: ThemeRadius;
  collectionConfigJson?: string;
  ordersEnabled?: boolean;
  maintenanceMode?: boolean;
}

export type TrafficSource =
  | 'Direct'
  | 'Google'
  | 'WhatsApp'
  | 'Instagram'
  | 'Facebook'
  | 'TikTok'
  | 'Other';

export interface PageViewRecord {
  id: string;
  path: string;
  pageLabel: string;
  device: 'mobile' | 'desktop';
  source: TrafficSource;
  visitorKey: string;
  dayKey: string;
  createdAt?: Timestamp | Date | null;
}

export const LIVE_STORE_URL = 'https://bazaar-pk-7o66.netlify.app';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  whatsappNumber: '03065568912',
  supportPhone: '+92 306 5568912',
  supportEmail: 'support@bazaar.pk',
  defaultSeoTitle: '',
  defaultSeoDescription: '',
  defaultSeoKeywords: '',
  ogImageUrl: '',
  storeName: 'bazaar.pk',
  liveDomain: LIVE_STORE_URL,
  googleSiteVerification: 'mh1sFY9jX4foJXGtZlpkv94Z0ynPh-E_2TwocrZxeVI',
  robotsTxt: '',
  seoNoIndex: false,
  localSeoCity: 'Karachi, Pakistan',
  themePreset: 'mono',
  themeAccent: '#0a0a0a',
  themeCanvas: '#fafafa',
  themeSurface: '#ffffff',
  themeInk: '#0a0a0a',
  themeRadius: 'rounded',
  collectionConfigJson: '',
  ordersEnabled: true,
  maintenanceMode: false,
};

export function normalizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0') && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppUrl(phoneRaw: string, message: string): string | null {
  const digits = normalizeWhatsAppDigits(phoneRaw);
  if (digits.length < 10) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export type SitePageId = 'home' | 'about' | 'policy' | 'returns';

export interface SitePageContent {
  title: string;
  subtitle: string;
  badge: string;
  ctaLabel: string;
  body: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
}

export type SitePagesMap = Record<SitePageId, SitePageContent>;

export type AppView = 'store' | 'blog' | 'about' | 'policy' | 'returns' | 'orders' | 'admin';

export function formatPKR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs. ${safe.toLocaleString('en-PK')}`;
}

export function calculateDeliveryFee(
  method: DeliveryMethod,
  subtotal: number
): number {
  if (method === 'express_same_day') return 450;
  if (method === 'priority_next_day') return 250;
  return subtotal >= FREE_STANDARD_THRESHOLD ? 0 : 150;
}

export function formatDate(value?: Timestamp | Date | null): string {
  if (!value) return 'Just now';
  const date =
    typeof (value as Timestamp).toDate === 'function'
      ? (value as Timestamp).toDate()
      : (value as Date);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getDeliveryLabel(method: DeliveryMethod): string {
  return (
    DELIVERY_OPTIONS.find((opt) => opt.id === method)?.label ?? 'Standard Delivery'
  );
}

export function getPaymentLabel(method: PaymentMethod): string {
  return (
    PAYMENT_OPTIONS.find((opt) => opt.id === method)?.label ?? 'Cash on Delivery'
  );
}
