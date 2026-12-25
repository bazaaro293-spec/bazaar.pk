import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Database,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  Globe2,
  LayoutDashboard,
  LayoutTemplate,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Share2,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  CATEGORIES,
  formatDate,
  formatPKR,
  getAllAvailableCategories,
  getDeliveryLabel,
  getPaymentLabel,
  MAX_LENGTHS,
  normalizeWhatsAppDigits,
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  type BlogPost,
  type BlogPostInput,
  type Category,
  type Order,
  type OrderStatus,
  type PaymentStatus,
  type Product,
  type ProductInput,
  type SitePageContent,
  type SitePageId,
  type SitePagesMap,
  type StoreSettings,
} from '../types';
import {
  createBlogPost,
  createProduct,
  deleteBlogPost,
  deleteOrder,
  deleteProduct,
  fetchAllOrders,
  fetchSeedMeta,
  saveSitePage,
  saveStoreSettings,
  seedStarterBlog,
  seedStarterCatalog,
  updateBlogPost,
  updateOrderFulfillment,
  updateProduct,
  updateProductStock,
} from '../lib/storeService';
import { ProductVisual } from './ProductVisual';
import { ProductFormModal } from './ProductFormModal';
import { BlogFormModal } from './BlogFormModal';
import { SeoManagerPanel, type SeoSection } from './SeoManagerPanel';
import { ThemeStudioPanel } from './ThemeStudioPanel';
import { CollectionsManagerPanel } from './CollectionsManagerPanel';
import { DomainPanel } from './DomainPanel';
import { AnalyticsPanel } from './AnalyticsPanel';
import { StorefrontEditorPanel } from './StorefrontEditorPanel';

export type AdminTab =
  | 'overview'
  | 'analytics'
  | 'storefront'
  | 'inventory'
  | 'orders'
  | 'collections'
  | 'seo'
  | 'blog'
  | 'pages'
  | 'theme'
  | 'domain'
  | 'settings';

interface AdminDashboardProps {
  products: Product[];
  blogPosts: BlogPost[];
  storeSettings: StoreSettings;
  sitePages: SitePagesMap;
  isPreviewCatalog: boolean;
  isPreviewBlog: boolean;
  initialTab?: AdminTab;
  initialPageId?: SitePageId;
  initialEditProduct?: Product | null;
  onConsumeInitialAction?: () => void;
  onProductsChanged: () => Promise<void>;
  onBlogChanged: () => Promise<void>;
  onSettingsChanged: () => Promise<void>;
  onPagesChanged: () => Promise<void>;
  onBackToStore: () => void;
}

const STATUS_COLOR: Record<OrderStatus, string> = {
  Pending: 'text-amber-700',
  Confirmed: 'text-sky-700',
  Shipped: 'text-indigo-700',
  Delivered: 'text-emerald-brand',
  Cancelled: 'text-red-700',
};

export function AdminDashboard({
  products,
  blogPosts,
  storeSettings,
  sitePages,
  isPreviewCatalog,
  isPreviewBlog,
  initialTab,
  initialPageId,
  initialEditProduct,
  onConsumeInitialAction,
  onProductsChanged,
  onBlogChanged,
  onSettingsChanged,
  onPagesChanged,
  onBackToStore,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>(initialTab || 'overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const [seoInitialSection, setSeoInitialSection] =
    useState<SeoSection>('google');
  const [addProductCategory, setAddProductCategory] = useState<
    Category | undefined
  >(undefined);
  const [selectedPageId, setSelectedPageId] = useState<SitePageId>(
    initialPageId || 'home'
  );
  const [draftPage, setDraftPage] = useState<SitePageContent>(
    sitePages[initialPageId || 'home']
  );
  const [savingPage, setSavingPage] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [hasSeededMeta, setHasSeededMeta] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedingBlog, setSeedingBlog] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Inventory filters & modals
  const [invSearch, setInvSearch] = useState('');
  const [invCategory, setInvCategory] = useState<string>('All');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null | undefined>(
    undefined
  );
  const [confirmDeleteProdId, setConfirmDeleteProdId] = useState<string | null>(
    null
  );

  // Blog modals
  const [editingPost, setEditingPost] = useState<BlogPost | null | undefined>(
    undefined
  );
  const [confirmDeletePostId, setConfirmDeletePostId] = useState<string | null>(
    null
  );

  // Order filters & fulfillment drawer
  const [ordSearch, setOrdSearch] = useState('');
  const [ordStatusFilter, setOrdStatusFilter] = useState<OrderStatus | 'All'>(
    'All'
  );
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [draftStatus, setDraftStatus] = useState<OrderStatus>('Pending');
  const [draftPaymentStatus, setDraftPaymentStatus] =
    useState<PaymentStatus>('Pending');
  const [draftTracking, setDraftTracking] = useState('');
  const [draftNotes, setDraftNotes] = useState('');
  const [deductStock, setDeductStock] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<
    string | null
  >(null);

  // Store contact & WhatsApp settings
  const [draftWhatsapp, setDraftWhatsapp] = useState(
    storeSettings.whatsappNumber
  );
  const [draftSupportPhone, setDraftSupportPhone] = useState(
    storeSettings.supportPhone
  );
  const [draftSupportEmail, setDraftSupportEmail] = useState(
    storeSettings.supportEmail
  );
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setDraftWhatsapp(storeSettings.whatsappNumber);
    setDraftSupportPhone(storeSettings.supportPhone);
    setDraftSupportEmail(storeSettings.supportEmail);
  }, [storeSettings]);

  const loadOrders = async () => {
    setOrdersLoading(true);
    try {
      const [rows, seeded] = await Promise.all([
        fetchAllOrders(),
        fetchSeedMeta(),
      ]);
      setOrders(rows);
      setHasSeededMeta(seeded);
    } catch {
      setError('Unable to load orders from database.');
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setError(null);
    window.setTimeout(() => {
      setNotice((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  // KPI calculations
  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const revenue = validOrders.reduce((s, o) => s + o.total, 0);
    const activeOrders = orders.filter(
      (o) => o.status === 'Pending' || o.status === 'Confirmed' || o.status === 'Shipped'
    ).length;
    const lowStock = products.filter((p) => p.stock <= 10).length;
    const liveProducts = products.filter((p) => !p.isPreview && p.active).length;
    return { revenue, activeOrders, lowStock, liveProducts };
  }, [orders, products]);

  const statusCounts = useMemo(() => {
    return ORDER_STATUSES.map((st) => ({
      status: st,
      count: orders.filter((o) => o.status === st).length,
    }));
  }, [orders]);

  const availableCategories = useMemo(
    () => getAllAvailableCategories(storeSettings.collectionConfigJson),
    [storeSettings.collectionConfigJson]
  );

  const categoryInventory = useMemo(() => {
    const keys = availableCategories.length > 0 ? availableCategories : CATEGORIES;
    return keys.map((cat) => {
      const items = products.filter((p) => p.category === cat);
      const units = items.reduce((s, p) => s + p.stock, 0);
      return { category: cat, skuCount: items.length, units };
    });
  }, [products, availableCategories]);

  const filteredProducts = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (invCategory !== 'All' && p.category !== invCategory) return false;
      if (lowStockOnly && p.stock > 10) return false;
      if (q) {
        const hay = `${p.title} ${p.sku} ${p.brand} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, invSearch, invCategory, lowStockOnly]);

  const filteredOrders = useMemo(() => {
    const q = ordSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (ordStatusFilter !== 'All' && o.status !== ordStatusFilter) {
        return false;
      }
      if (q) {
        const hay = `${o.orderNumber} ${o.shippingName} ${o.shippingCity} ${o.shippingPhone} ${o.customerEmail}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, ordSearch, ordStatusFilter]);

  const handleSeedCatalog = async () => {
    setSeeding(true);
    setError(null);
    try {
      const count = await seedStarterCatalog();
      await onProductsChanged();
      setHasSeededMeta(true);
      showNotice(`Published ${count} starter products to live inventory.`);
    } catch {
      setError('Failed to publish starter catalog.');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveProduct = async (
    input: ProductInput,
    existingId?: string
  ) => {
    if (existingId) {
      await updateProduct(existingId, input);
      showNotice(`Updated "${input.title}".`);
    } else {
      await createProduct(input);
      showNotice(`Created "${input.title}".`);
    }
    await onProductsChanged();
  };

  const handleAdjustStock = async (product: Product, delta: number) => {
    if (product.isPreview) {
      setError('Publish the starter catalog first to edit live inventory.');
      return;
    }
    const next = Math.max(0, product.stock + delta);
    try {
      await updateProductStock(product.id, next);
      await onProductsChanged();
    } catch {
      setError('Unable to update stock right now.');
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteProduct(productId);
      setConfirmDeleteProdId(null);
      await onProductsChanged();
      showNotice('Product removed from catalog.');
    } catch {
      setError('Unable to delete product.');
    }
  };

  const openOrderDrawer = (order: Order) => {
    setSelectedOrder(order);
    setDraftStatus(order.status);
    setDraftPaymentStatus(order.paymentStatus);
    setDraftTracking(order.trackingNumber ?? '');
    setDraftNotes(order.notes ?? '');
    setDeductStock(order.status === 'Pending');
    setConfirmDeleteOrderId(null);
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSavingOrder(true);
    setError(null);
    try {
      const shouldDeduct =
        deductStock &&
        selectedOrder.status === 'Pending' &&
        (draftStatus === 'Confirmed' ||
          draftStatus === 'Shipped' ||
          draftStatus === 'Delivered');

      await updateOrderFulfillment(
        selectedOrder,
        {
          status: draftStatus,
          paymentStatus: draftPaymentStatus,
          trackingNumber: draftTracking,
          notes: draftNotes,
          deductInventory: shouldDeduct,
        },
        products
      );
      await Promise.all([loadOrders(), shouldDeduct ? onProductsChanged() : Promise.resolve()]);
      setSelectedOrder(null);
      showNotice(
        shouldDeduct
          ? `Order ${selectedOrder.orderNumber} updated and stock adjusted.`
          : `Order ${selectedOrder.orderNumber} updated.`
      );
    } catch {
      setError('Could not update order fulfillment.');
    } finally {
      setSavingOrder(false);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      await deleteOrder(orderId);
      setSelectedOrder(null);
      setConfirmDeleteOrderId(null);
      await loadOrders();
      showNotice('Order deleted.');
    } catch {
      setError('Could not delete order.');
    }
  };

  const handleSeedBlog = async () => {
    setSeedingBlog(true);
    setError(null);
    try {
      const count = await seedStarterBlog();
      await onBlogChanged();
      showNotice(`Published ${count} SEO blog articles to bazaar.pk Blog.`);
    } catch {
      setError('Failed to publish starter blog articles.');
    } finally {
      setSeedingBlog(false);
    }
  };

  const handleSaveBlogPost = async (
    input: BlogPostInput,
    existingId?: string
  ) => {
    if (existingId) {
      await updateBlogPost(existingId, input);
      showNotice(`Updated article "${input.title}".`);
    } else {
      await createBlogPost(input);
      showNotice(`Published article "${input.title}".`);
    }
    await onBlogChanged();
  };

  const handleDeleteBlogPost = async (postId: string) => {
    try {
      await deleteBlogPost(postId);
      setConfirmDeletePostId(null);
      await onBlogChanged();
      showNotice('Blog article deleted.');
    } catch {
      setError('Unable to delete blog article.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setError(null);
    try {
      const cleanedWa = draftWhatsapp
        .trim()
        .replace(/[^0-9+\-\s]/g, '')
        .slice(0, 20);
      const cleanedPhone = draftSupportPhone
        .trim()
        .replace(/[^0-9+\-\s]/g, '')
        .slice(0, 24);
      const cleanedEmail =
        draftSupportEmail.trim().slice(0, 120) || 'support@bazaar.pk';
      await saveStoreSettings({
        ...storeSettings,
        whatsappNumber: cleanedWa,
        supportPhone: cleanedPhone,
        supportEmail: cleanedEmail,
      });
      await onSettingsChanged();
      showNotice('Store contact & WhatsApp settings saved.');
    } catch {
      setError('Unable to save store settings. Check your number format.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleQuickConfirmOrder = async (order: Order) => {
    try {
      await updateOrderFulfillment(
        order,
        {
          status: 'Confirmed',
          paymentStatus: order.paymentStatus,
          trackingNumber: order.trackingNumber || '',
          notes: order.notes || '',
          deductInventory: true,
        },
        products
      );
      await Promise.all([loadOrders(), onProductsChanged()]);
      showNotice(`Order ${order.orderNumber} confirmed.`);
    } catch {
      setError(`Could not confirm order ${order.orderNumber}.`);
    }
  };

  useEffect(() => {
    setDraftPage({ ...sitePages[selectedPageId] });
  }, [selectedPageId, sitePages]);

  useEffect(() => {
    if (!initialTab && !initialPageId && !initialEditProduct) return;
    if (initialTab) setTab(initialTab);
    if (initialPageId) setSelectedPageId(initialPageId);
    if (initialEditProduct) {
      setTab('inventory');
      setEditingProduct(initialEditProduct);
    }
    if (onConsumeInitialAction) onConsumeInitialAction();
  }, [initialTab, initialPageId, initialEditProduct, onConsumeInitialAction]);

  const handleSavePage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPage(true);
    setError(null);
    try {
      await saveSitePage(selectedPageId, draftPage);
      await onPagesChanged();
      const label =
        selectedPageId === 'home'
          ? 'Home'
          : selectedPageId === 'about'
          ? 'About Us'
          : selectedPageId === 'policy'
          ? 'Store Policy'
          : 'Return Policy';
      showNotice(`${label} page saved and updated live.`);
    } catch {
      setError('Unable to save page changes. Check your text length.');
    } finally {
      setSavingPage(false);
    }
  };

  const previewWaDigits = normalizeWhatsAppDigits(draftWhatsapp);
  const previewWaUrl = buildWhatsAppUrl(
    draftWhatsapp,
    'Assalam-o-Alaikum! Testing my bazaar.pk WhatsApp order link.'
  );

  const maxStatusCount = Math.max(1, ...statusCounts.map((s) => s.count));
  const maxUnits = Math.max(1, ...categoryInventory.map((c) => c.units));

  const tabTitle =
    tab === 'overview'
      ? 'Overview'
      : tab === 'analytics'
      ? 'Traffic & Analytics'
      : tab === 'storefront'
      ? 'A-to-Z Site Editor'
      : tab === 'inventory'
      ? 'Products'
      : tab === 'collections'
      ? 'Collections'
      : tab === 'seo'
      ? seoInitialSection === 'google'
        ? 'Google SEO'
        : seoInitialSection === 'technical'
        ? 'Technical SEO'
        : seoInitialSection === 'social'
        ? 'Social / OG SEO'
        : 'Local / PK SEO'
      : tab === 'blog'
      ? 'Blog'
      : tab === 'pages'
      ? 'Pages'
      : tab === 'theme'
      ? 'Theme Studio'
      : tab === 'domain'
      ? 'Domain & Hosting'
      : tab === 'settings'
      ? 'Settings'
      : 'Orders';

  const openSection = (nextTab: AdminTab, seoSection?: SeoSection) => {
    setTab(nextTab);
    if (seoSection) {
      setSeoInitialSection(seoSection);
    }
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navGroups: {
    heading: string;
    items: {
      key: string;
      label: string;
      tab: AdminTab;
      seoSection?: SeoSection;
      icon: typeof LayoutDashboard;
      badge?: number;
    }[];
  }[] = [
    {
      heading: 'Store',
      items: [
        { key: 'overview', label: 'Overview', tab: 'overview', icon: LayoutDashboard },
        { key: 'storefront', label: 'A-to-Z Site Editor', tab: 'storefront', icon: LayoutTemplate },
        { key: 'analytics', label: 'Traffic & Analytics', tab: 'analytics', icon: Activity },
        { key: 'orders', label: 'Orders', tab: 'orders', icon: ClipboardList, badge: orders.length },
        { key: 'inventory', label: 'Products', tab: 'inventory', icon: Boxes, badge: products.length },
        { key: 'collections', label: 'Collections', tab: 'collections', icon: FolderKanban },
        { key: 'pages', label: 'Pages', tab: 'pages', icon: FileText },
        { key: 'blog', label: 'Blog', tab: 'blog', icon: BookOpen, badge: blogPosts.length },
      ],
    },
    {
      heading: 'SEO Suite',
      items: [
        { key: 'seo-google', label: 'Google SEO', tab: 'seo', seoSection: 'google', icon: Globe },
        { key: 'seo-tech', label: 'Technical SEO', tab: 'seo', seoSection: 'technical', icon: Wrench },
        { key: 'seo-social', label: 'Social / OG SEO', tab: 'seo', seoSection: 'social', icon: Share2 },
        { key: 'seo-local', label: 'Local / PK SEO', tab: 'seo', seoSection: 'local', icon: MapPin },
      ],
    },
    {
      heading: 'Design & Domain',
      items: [
        { key: 'theme', label: 'Theme Studio', tab: 'theme', icon: Palette },
        { key: 'domain', label: 'Domain & Hosting', tab: 'domain', icon: Globe2 },
        { key: 'settings', label: 'Settings', tab: 'settings', icon: Settings },
      ],
    },
  ];

  const isNavActive = (itemTab: AdminTab, itemSeo?: SeoSection) => {
    if (itemTab === 'seo') {
      return tab === 'seo' && seoInitialSection === itemSeo;
    }
    return tab === itemTab;
  };

  const showAddProduct =
    tab === 'overview' ||
    tab === 'inventory' ||
    tab === 'orders' ||
    tab === 'collections';

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-canvas flex flex-col lg:flex-row relative">
      {/* Desktop Grouped Sidebar */}
      <aside className="hidden lg:flex lg:w-[256px] shrink-0 bg-surface border-r border-border-hairline p-5 flex-col gap-5">
        <div className="px-2">
          <p className="font-display text-base font-bold text-ink">
            bazaar.pk cPanel
          </p>
          <p className="text-xs text-ink-muted mt-0.5">
            Private store console
          </p>
        </div>

        <div className="space-y-5 flex-1">
          {navGroups.map((group) => (
            <div key={group.heading} className="space-y-1">
              <p className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider px-2.5 mb-1.5">
                {group.heading}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item.tab, item.seoSection);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => openSection(item.tab, item.seoSection)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-emerald-soft text-emerald-brand font-semibold'
                        : 'text-ink-muted hover:text-ink hover:bg-canvas'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="ml-auto font-mono-num text-xs">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-border-hairline">
          <button
            type="button"
            onClick={onBackToStore}
            className="w-full text-left px-2.5 py-2 text-xs font-semibold text-ink-muted hover:text-ink cursor-pointer"
          >
            ← View live storefront
          </button>
        </div>
      </aside>

      {/* 3-Line Hamburger Slide-Out Drawer (All Screen Sizes) */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMenuOpen(false)}
          />
          <nav className="relative z-10 w-[290px] max-w-[85vw] bg-surface h-full border-r border-border-hairline flex flex-col shadow-xl">
            <div className="px-5 py-4 border-b border-border-hairline flex items-center justify-between">
              <div>
                <p className="font-display text-base font-bold text-ink">
                  bazaar.pk Menu
                </p>
                <p className="text-[11px] text-ink-muted">
                  All store, SEO &amp; theme tools
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 rounded-md border border-border-hairline flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-5 overflow-y-auto flex-1">
              {navGroups.map((group) => (
                <div key={group.heading} className="space-y-1">
                  <p className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider px-3 mb-1.5">
                    {group.heading}
                  </p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = isNavActive(item.tab, item.seoSection);
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => openSection(item.tab, item.seoSection)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-emerald-brand text-white font-semibold'
                            : 'text-ink hover:bg-canvas'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                        {typeof item.badge === 'number' && item.badge > 0 && (
                          <span
                            className={`ml-auto font-mono-num text-xs ${
                              active ? 'text-white/90' : 'text-ink-muted'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-border-hairline">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onBackToStore();
                }}
                className="w-full py-2.5 px-4 rounded-lg border border-border-hairline bg-canvas text-xs font-semibold text-ink hover:border-ink cursor-pointer"
              >
                View live storefront
              </button>
            </div>
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {/* Contextual Top Bar with 3-Line Hamburger Button */}
        <div className="sticky top-16 z-30 bg-surface border-b border-border-hairline px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open admin menu"
              className="w-10 h-10 rounded-lg border border-border-hairline bg-canvas flex items-center justify-center text-ink hover:border-ink hover:bg-stone transition-colors cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm truncate">
              <span className="text-ink-muted">Admin</span>
              <span className="mx-2 text-border-hairline">/</span>
              <span className="font-semibold text-ink">{tabTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {showAddProduct && isPreviewCatalog && !hasSeededMeta && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedCatalog}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-surface border border-emerald-brand text-emerald-brand rounded-md hover:bg-emerald-soft transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Database className="w-3.5 h-3.5" />
                {seeding ? 'Publishing...' : 'Publish starter catalog'}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                void loadOrders();
                void onProductsChanged();
                void onBlogChanged();
                void onSettingsChanged();
                void onPagesChanged();
              }}
              aria-label="Refresh data"
              className="w-9 h-9 flex items-center justify-center rounded-md border border-border-hairline bg-surface text-ink-muted hover:text-ink hover:bg-canvas cursor-pointer shrink-0"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {tab === 'blog' ? (
              <button
                type="button"
                onClick={() => setEditingPost(null)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
              >
                <Plus className="w-3.5 h-3.5" />
                New article
              </button>
            ) : showAddProduct ? (
              <button
                type="button"
                onClick={() => {
                  setAddProductCategory(undefined);
                  setEditingProduct(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
              >
                <Plus className="w-3.5 h-3.5" />
                Add product
              </button>
            ) : null}
          </div>
        </div>

        <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1200px]">
          {notice && (
            <div className="px-4 py-3 rounded-md bg-emerald-soft border border-emerald-brand/25 text-xs font-medium text-emerald-brand">
              {notice}
            </div>
          )}
          {error && (
            <div className="px-4 py-3 rounded-md bg-red-50 border border-red-200 text-xs font-medium text-red-800">
              {error}
            </div>
          )}

          {/* PREVIEW BANNER */}
          {isPreviewCatalog && (
            <div className="p-4 rounded-lg bg-surface border border-border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-ink">
                  Starter catalog is currently in preview mode
                </p>
                <p className="text-xs text-ink-muted mt-0.5">
                  Click &ldquo;Publish starter catalog&rdquo; to save all 10
                  items to Firestore so you can edit prices and stock live.
                </p>
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedCatalog}
                className="px-4 py-2 text-xs font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                {seeding ? 'Publishing...' : 'Publish 10 items'}
              </button>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {tab === 'overview' && (
            <>
              {/* Flat KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 bg-surface border border-border-hairline rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-border-hairline">
                <div className="p-5">
                  <p className="text-xs text-ink-muted mb-1">Gross revenue</p>
                  <p className="font-mono-num text-xl sm:text-2xl font-bold text-ink">
                    {formatPKR(metrics.revenue)}
                  </p>
                  <p className="text-xs text-ink-muted mt-1">
                    Excluding cancelled orders
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-ink-muted mb-1">Active orders</p>
                  <p className="font-mono-num text-xl sm:text-2xl font-bold text-ink">
                    {metrics.activeOrders}
                  </p>
                  <p className="text-xs text-ink-muted mt-1">
                    Pending, confirmed &amp; shipped
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-ink-muted mb-1">Low stock alerts</p>
                  <p
                    className={`font-mono-num text-xl sm:text-2xl font-bold ${
                      metrics.lowStock > 0 ? 'text-amber-700' : 'text-ink'
                    }`}
                  >
                    {metrics.lowStock}
                  </p>
                  <p className="text-xs text-ink-muted mt-1">
                    Items with 10 or fewer units
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-ink-muted mb-1">Live products</p>
                  <p className="font-mono-num text-xl sm:text-2xl font-bold text-ink">
                    {isPreviewCatalog ? 0 : metrics.liveProducts}
                  </p>
                  <p className="text-xs text-ink-muted mt-1">
                    Published in Firestore
                  </p>
                </div>
              </div>

              {/* Breakdown Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="bg-surface border border-border-hairline rounded-lg p-6">
                  <h2 className="font-display text-base font-bold text-ink mb-4">
                    Orders by status
                  </h2>
                  <div className="space-y-3">
                    {statusCounts.map(({ status, count }) => (
                      <div key={status} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className={`font-medium ${STATUS_COLOR[status]}`}>
                            {status}
                          </span>
                          <span className="font-mono-num text-ink">{count}</span>
                        </div>
                        <div className="h-2 bg-stone rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-brand transition-all duration-300"
                            style={{ width: `${(count / maxStatusCount) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="bg-surface border border-border-hairline rounded-lg p-6">
                  <h2 className="font-display text-base font-bold text-ink mb-4">
                    Units in stock by category
                  </h2>
                  <div className="space-y-3">
                    {categoryInventory.map(({ category, skuCount, units }) => (
                      <div key={category} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-ink font-medium">
                            {category}{' '}
                            <span className="text-ink-muted font-normal">
                              ({skuCount} SKUs)
                            </span>
                          </span>
                          <span className="font-mono-num text-ink">{units}</span>
                        </div>
                        <div className="h-2 bg-stone rounded-full overflow-hidden">
                          <div
                            className="h-full bg-ink/80 transition-all duration-300"
                            style={{ width: `${(units / maxUnits) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Recent Orders */}
              <section className="bg-surface border border-border-hairline rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-border-hairline flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-ink">
                    Recent orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('orders')}
                    className="text-xs font-medium text-emerald-brand hover:underline cursor-pointer"
                  >
                    Manage all
                  </button>
                </div>
                {ordersLoading ? (
                  <div className="p-6 text-sm text-ink-muted">Loading orders...</div>
                ) : orders.length === 0 ? (
                  <div className="p-8 text-center text-sm text-ink-muted">
                    No customer orders placed yet. Orders will appear here as
                    soon as shoppers check out.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-canvas text-xs text-ink-muted border-b border-border-hairline">
                        <tr>
                          <th className="text-left font-medium px-6 py-3">Order</th>
                          <th className="text-left font-medium px-4 py-3">Customer</th>
                          <th className="text-left font-medium px-4 py-3">City</th>
                          <th className="text-left font-medium px-4 py-3">Status</th>
                          <th className="text-right font-medium px-6 py-3">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-hairline">
                        {orders.slice(0, 6).map((order) => (
                          <tr
                            key={order.id}
                            onClick={() => openOrderDrawer(order)}
                            className="hover:bg-canvas cursor-pointer transition-colors"
                          >
                            <td className="px-6 py-3 font-mono-num font-medium text-ink whitespace-nowrap">
                              {order.orderNumber}
                            </td>
                            <td className="px-4 py-3 text-ink whitespace-nowrap">
                              {order.shippingName}
                            </td>
                            <td className="px-4 py-3 text-ink-muted whitespace-nowrap">
                              {order.shippingCity}
                            </td>
                            <td
                              className={`px-4 py-3 font-medium whitespace-nowrap ${
                                STATUS_COLOR[order.status]
                              }`}
                            >
                              {order.status}
                            </td>
                            <td className="px-6 py-3 text-right font-mono-num font-medium text-ink whitespace-nowrap">
                              {formatPKR(order.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {/* INVENTORY TAB */}
          {tab === 'inventory' && (
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-col sm:flex-row gap-3 flex-1">
                  <div className="relative sm:w-72">
                    <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={invSearch}
                      onChange={(e) => setInvSearch(e.target.value)}
                      placeholder="Search title, SKU, brand..."
                      className="w-full h-10 pl-9 pr-3 text-sm bg-surface border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                    />
                  </div>
                  <select
                    value={invCategory}
                    onChange={(e) => setInvCategory(e.target.value)}
                    className="h-10 px-3 text-sm bg-surface border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none cursor-pointer"
                  >
                    <option value="All">All categories</option>
                    {availableCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted cursor-pointer whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={lowStockOnly}
                    onChange={(e) => setLowStockOnly(e.target.checked)}
                    className="w-4 h-4 accent-[#0a0a0a]"
                  />
                  Low stock only (&le; 10)
                </label>
              </div>

              <div className="bg-surface border border-border-hairline rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-canvas text-xs text-ink-muted border-b border-border-hairline">
                      <tr>
                        <th className="text-left font-medium px-5 py-3">Product</th>
                        <th className="text-left font-medium px-4 py-3">SKU</th>
                        <th className="text-left font-medium px-4 py-3">Category</th>
                        <th className="text-right font-medium px-4 py-3">Price</th>
                        <th className="text-center font-medium px-4 py-3">Stock</th>
                        <th className="text-left font-medium px-4 py-3">State</th>
                        <th className="text-right font-medium px-5 py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-hairline">
                      {filteredProducts.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="px-6 py-10 text-center text-ink-muted"
                          >
                            No inventory items match your filter.
                          </td>
                        </tr>
                      ) : (
                        filteredProducts.map((product) => (
                          <tr
                            key={product.id}
                            className="hover:bg-canvas/70 transition-colors"
                          >
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-3 min-w-[200px]">
                                <div className="w-10 h-10 rounded overflow-hidden bg-stone border border-border-hairline shrink-0">
                                  <ProductVisual
                                    src={product.imageUrl}
                                    alt={product.title}
                                    visualKey={product.visualKey}
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-medium text-ink truncate max-w-[240px]">
                                    {product.title}
                                  </p>
                                  <p className="text-xs text-ink-muted">
                                    {product.brand}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 font-mono-num text-xs text-ink-muted whitespace-nowrap">
                              {product.sku}
                            </td>
                            <td className="px-4 py-3 text-xs text-ink-muted whitespace-nowrap">
                              {product.category}
                            </td>
                            <td className="px-4 py-3 text-right font-mono-num font-medium text-ink whitespace-nowrap">
                              {formatPKR(product.price)}
                            </td>
                            <td className="px-4 py-3">
                              <div className="inline-flex items-center justify-center border border-border-hairline rounded bg-canvas">
                                <button
                                  type="button"
                                  disabled={product.stock <= 0 || product.isPreview}
                                  onClick={() => handleAdjustStock(product, -1)}
                                  aria-label={`Decrease stock for ${product.title}`}
                                  className="w-7 h-7 flex items-center justify-center text-ink hover:bg-stone disabled:opacity-40 cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span
                                  className={`w-9 text-center font-mono-num text-xs font-semibold ${
                                    product.stock === 0
                                      ? 'text-red-700'
                                      : product.stock <= 10
                                      ? 'text-amber-700'
                                      : 'text-ink'
                                  }`}
                                >
                                  {product.stock}
                                </span>
                                <button
                                  type="button"
                                  disabled={product.isPreview}
                                  onClick={() => handleAdjustStock(product, 1)}
                                  aria-label={`Increase stock for ${product.title}`}
                                  className="w-7 h-7 flex items-center justify-center text-ink hover:bg-stone disabled:opacity-40 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-xs whitespace-nowrap">
                              {product.isPreview ? (
                                <span className="text-ink-muted">Preview</span>
                              ) : product.active ? (
                                <span className="text-emerald-brand font-medium">
                                  Active
                                </span>
                              ) : (
                                <span className="text-ink-muted">Hidden</span>
                              )}
                            </td>
                            <td className="px-5 py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setEditingProduct(product)}
                                  aria-label={`Edit ${product.title}`}
                                  className="w-8 h-8 flex items-center justify-center rounded text-ink-muted hover:text-ink hover:bg-stone cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                {!product.isPreview &&
                                  (confirmDeleteProdId === product.id ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleDeleteProduct(product.id)
                                      }
                                      className="px-2 py-1 text-xs font-medium bg-red-700 text-white rounded hover:bg-red-800 cursor-pointer"
                                    >
                                      Confirm
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmDeleteProdId(product.id)
                                      }
                                      aria-label={`Delete ${product.title}`}
                                      className="w-8 h-8 flex items-center justify-center rounded text-ink-muted hover:text-red-700 hover:bg-red-50 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  ))}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* ORDERS TAB */}
          {tab === 'orders' && (
            <section className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative md:w-72">
                  <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={ordSearch}
                    onChange={(e) => setOrdSearch(e.target.value)}
                    placeholder="Order #, name, city, phone..."
                    className="w-full h-10 pl-9 pr-3 text-sm bg-surface border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 bg-stone rounded-lg overflow-x-auto">
                  {(['All', ...ORDER_STATUSES] as const).map((st) => {
                    const active = ordStatusFilter === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setOrdStatusFilter(st)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-surface text-ink shadow-xs'
                            : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-surface border border-border-hairline rounded-lg overflow-hidden">
                {ordersLoading ? (
                  <div className="p-8 text-center text-sm text-ink-muted">
                    Loading orders...
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div className="p-10 text-center text-sm text-ink-muted">
                    No orders match your filter.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-canvas text-xs text-ink-muted border-b border-border-hairline">
                        <tr>
                          <th className="text-left font-medium px-5 py-3">Order #</th>
                          <th className="text-left font-medium px-4 py-3">Date</th>
                          <th className="text-left font-medium px-4 py-3">Customer</th>
                          <th className="text-left font-medium px-4 py-3">Delivery</th>
                          <th className="text-left font-medium px-4 py-3">Payment</th>
                          <th className="text-left font-medium px-4 py-3">Status</th>
                          <th className="text-right font-medium px-4 py-3">Total</th>
                          <th className="text-right font-medium px-5 py-3">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-hairline">
                        {filteredOrders.map((order) => (
                          <tr
                            key={order.id}
                            onClick={() => openOrderDrawer(order)}
                            className="hover:bg-canvas cursor-pointer transition-colors"
                          >
                            <td className="px-5 py-3 font-mono-num font-semibold text-ink whitespace-nowrap">
                              {order.orderNumber}
                              {order.userId === 'guest' && (
                                <span className="ml-2 text-[10px] font-sans font-medium text-ink-muted">
                                  Guest
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-xs text-ink-muted whitespace-nowrap">
                              {formatDate(order.createdAt)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <p className="font-medium text-ink">
                                {order.shippingName}
                              </p>
                              <p className="text-xs text-ink-muted">
                                {order.shippingCity} · {order.shippingPhone}
                              </p>
                            </td>
                            <td className="px-4 py-3 text-xs text-ink-muted whitespace-nowrap">
                              {getDeliveryLabel(order.deliveryMethod)}
                            </td>
                            <td className="px-4 py-3 text-xs whitespace-nowrap">
                              <span className="text-ink">
                                {getPaymentLabel(order.paymentMethod)}
                              </span>
                              <span className="text-ink-muted">
                                {' '}
                                · {order.paymentStatus}
                              </span>
                            </td>
                            <td
                              className={`px-4 py-3 text-xs font-semibold whitespace-nowrap ${
                                STATUS_COLOR[order.status]
                              }`}
                            >
                              {order.status}
                            </td>
                            <td className="px-4 py-3 text-right font-mono-num font-semibold text-ink whitespace-nowrap">
                              {formatPKR(order.total)}
                            </td>
                            <td
                              className="px-5 py-3 text-right whitespace-nowrap"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {order.status === 'Pending' ? (
                                <button
                                  type="button"
                                  onClick={() => void handleQuickConfirmOrder(order)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md bg-emerald-brand text-white hover:bg-emerald-brand-hover transition-colors cursor-pointer"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => openOrderDrawer(order)}
                                  className="text-xs font-medium text-ink-muted hover:text-ink underline underline-offset-2 cursor-pointer"
                                >
                                  Manage
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}
          {/* BLOG TAB */}
          {tab === 'blog' && (
            <section className="space-y-4">
              {isPreviewBlog && (
                <div className="p-4 rounded-lg bg-surface border border-border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      Starter SEO blog articles are in preview mode
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Publish these 3 buying guides to Firestore so you can edit
                      them and add new Google-searchable posts anytime.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={seedingBlog}
                    onClick={handleSeedBlog}
                    className="px-4 py-2 text-xs font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    {seedingBlog ? 'Publishing...' : 'Publish 3 articles'}
                  </button>
                </div>
              )}

              <div className="bg-surface border border-border-hairline rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-canvas text-xs text-ink-muted border-b border-border-hairline">
                      <tr>
                        <th className="text-left font-medium px-5 py-3">Article</th>
                        <th className="text-left font-medium px-4 py-3">Category</th>
                        <th className="text-left font-medium px-4 py-3">Slug</th>
                        <th className="text-left font-medium px-4 py-3">Status</th>
                        <th className="text-right font-medium px-5 py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-hairline">
                      {blogPosts.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-6 py-10 text-center text-ink-muted"
                          >
                            No blog articles yet. Click &ldquo;New article&rdquo;
                            to write your first SEO guide.
                          </td>
                        </tr>
                      ) : (
                        blogPosts.map((post) => (
                          <tr key={post.id} className="hover:bg-canvas/70">
                            <td className="px-5 py-3">
                              <p className="font-medium text-ink max-w-[300px] truncate">
                                {post.title}
                              </p>
                              <p className="text-xs text-ink-muted">
                                {post.readTimeMinutes} min read · {post.authorName}
                              </p>
                            </td>
                            <td className="px-4 py-3 text-xs text-ink-muted whitespace-nowrap">
                              {post.category}
                            </td>
                            <td className="px-4 py-3 font-mono-num text-xs text-ink-muted whitespace-nowrap max-w-[200px] truncate">
                              {post.slug}
                            </td>
                            <td className="px-4 py-3 text-xs whitespace-nowrap">
                              {post.isPreview ? (
                                <span className="text-ink-muted">Preview</span>
                              ) : post.published ? (
                                <span className="text-emerald-brand font-medium">
                                  Published
                                </span>
                              ) : (
                                <span className="text-amber-700 font-medium">
                                  Draft
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setEditingPost(post)}
                                  aria-label={`Edit ${post.title}`}
                                  className="w-8 h-8 flex items-center justify-center rounded text-ink-muted hover:text-ink hover:bg-stone cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                {!post.isPreview &&
                                  (confirmDeletePostId === post.id ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleDeleteBlogPost(post.id)
                                      }
                                      className="px-2 py-1 text-xs font-medium bg-red-700 text-white rounded hover:bg-red-800 cursor-pointer"
                                    >
                                      Confirm
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmDeletePostId(post.id)
                                      }
                                      aria-label={`Delete ${post.title}`}
                                      className="w-8 h-8 flex items-center justify-center rounded text-ink-muted hover:text-red-700 hover:bg-red-50 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  ))}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* PAGES EDITOR TAB */}
          {tab === 'pages' && (
            <section className="max-w-3xl space-y-5">
              <div className="flex items-center gap-1.5 p-1 bg-stone rounded-lg overflow-x-auto no-scrollbar">
                {(
                  [
                    { id: 'home', label: 'Home Page' },
                    { id: 'about', label: 'About Us' },
                    { id: 'policy', label: 'Store Policy' },
                    { id: 'returns', label: 'Return Policy' },
                  ] as const
                ).map(({ id, label }) => {
                  const active = selectedPageId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedPageId(id)}
                      className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-emerald-brand text-white shadow-xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <form
                onSubmit={handleSavePage}
                className="bg-surface border border-border-hairline rounded-xl p-6 sm:p-8 space-y-5"
              >
                <div>
                  <h2 className="font-display text-lg font-bold text-ink">
                    Edit{' '}
                    {selectedPageId === 'home'
                      ? 'Home Page'
                      : selectedPageId === 'about'
                      ? 'About Us Page'
                      : selectedPageId === 'policy'
                      ? 'Privacy & Store Policy'
                      : 'Return & Refund Policy'}
                  </h2>
                  <p className="text-xs text-ink-muted mt-1">
                    Changes are saved to Firestore and appear immediately for
                    all visitors. Start a line with <span className="font-mono-num">## </span> for section headings.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="page-badge"
                    className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
                  >
                    {selectedPageId === 'home'
                      ? 'Top announcement bar text'
                      : 'Page kicker label'}
                  </label>
                  <input
                    id="page-badge"
                    type="text"
                    maxLength={MAX_LENGTHS.pageBadge}
                    value={draftPage.badge}
                    onChange={(e) =>
                      setDraftPage((p) => ({ ...p, badge: e.target.value }))
                    }
                    className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="page-title"
                    className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
                  >
                    Main headline
                  </label>
                  <input
                    id="page-title"
                    type="text"
                    required
                    maxLength={MAX_LENGTHS.pageTitle}
                    value={draftPage.title}
                    onChange={(e) =>
                      setDraftPage((p) => ({ ...p, title: e.target.value }))
                    }
                    className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="page-subtitle"
                    className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
                  >
                    Subtitle / Intro paragraph
                  </label>
                  <textarea
                    id="page-subtitle"
                    rows={2}
                    maxLength={MAX_LENGTHS.pageSubtitle}
                    value={draftPage.subtitle}
                    onChange={(e) =>
                      setDraftPage((p) => ({ ...p, subtitle: e.target.value }))
                    }
                    className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="page-cta"
                    className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
                  >
                    Main button label
                  </label>
                  <input
                    id="page-cta"
                    type="text"
                    maxLength={MAX_LENGTHS.pageCta}
                    value={draftPage.ctaLabel}
                    onChange={(e) =>
                      setDraftPage((p) => ({ ...p, ctaLabel: e.target.value }))
                    }
                    className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="page-body"
                    className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
                  >
                    {selectedPageId === 'home'
                      ? 'Brand story paragraph'
                      : 'Full page content'}
                  </label>
                  <textarea
                    id="page-body"
                    rows={selectedPageId === 'home' ? 4 : 11}
                    maxLength={MAX_LENGTHS.pageBody}
                    value={draftPage.body}
                    onChange={(e) =>
                      setDraftPage((p) => ({ ...p, body: e.target.value }))
                    }
                    className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none leading-relaxed"
                  />
                </div>

                {/* Inline Page SEO Block */}
                <div className="pt-5 border-t border-border-hairline space-y-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink">
                      Page SEO Settings
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Optional custom meta title, description, and keywords for
                      Google search.
                    </p>
                  </div>
                  <div>
                    <label
                      htmlFor="page-seo-title"
                      className="block text-xs font-medium text-ink-muted mb-1.5"
                    >
                      SEO Meta Title ({(draftPage.seoTitle ?? '').length}/60 recommended)
                    </label>
                    <input
                      id="page-seo-title"
                      type="text"
                      maxLength={MAX_LENGTHS.seoTitle}
                      value={draftPage.seoTitle ?? ''}
                      onChange={(e) =>
                        setDraftPage((p) => ({ ...p, seoTitle: e.target.value }))
                      }
                      className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="page-seo-desc"
                      className="block text-xs font-medium text-ink-muted mb-1.5"
                    >
                      SEO Meta Description ({(draftPage.seoDescription ?? '').length}/160 recommended)
                    </label>
                    <textarea
                      id="page-seo-desc"
                      rows={2}
                      maxLength={MAX_LENGTHS.seoDescription}
                      value={draftPage.seoDescription ?? ''}
                      onChange={(e) =>
                        setDraftPage((p) => ({
                          ...p,
                          seoDescription: e.target.value,
                        }))
                      }
                      className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="page-seo-keywords"
                      className="block text-xs font-medium text-ink-muted mb-1.5"
                    >
                      SEO Keywords (comma-separated)
                    </label>
                    <input
                      id="page-seo-keywords"
                      type="text"
                      maxLength={MAX_LENGTHS.seoKeywords}
                      value={draftPage.seoKeywords ?? ''}
                      onChange={(e) =>
                        setDraftPage((p) => ({
                          ...p,
                          seoKeywords: e.target.value,
                        }))
                      }
                      className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-ink-muted">
                    Saved directly to Firestore ({draftPage.body.length}/
                    {MAX_LENGTHS.pageBody} chars).
                  </p>
                  <button
                    type="submit"
                    disabled={savingPage}
                    className="px-5 py-2.5 text-sm font-semibold bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    {savingPage ? 'Saving...' : 'Save page changes'}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* A-TO-Z SITE EDITOR TAB */}
          {tab === 'storefront' && (
            <StorefrontEditorPanel
              storeSettings={storeSettings}
              homePage={sitePages.home}
              onSettingsChanged={onSettingsChanged}
              onPagesChanged={onPagesChanged}
              onNotice={showNotice}
              onError={setError}
            />
          )}

          {/* COLLECTIONS TAB */}
          {tab === 'collections' && (
            <CollectionsManagerPanel
              products={products}
              storeSettings={storeSettings}
              onSettingsChanged={onSettingsChanged}
              onAddProduct={(category) => {
                setAddProductCategory(category);
                setEditingProduct(null);
              }}
              onNotice={showNotice}
              onError={setError}
            />
          )}

          {/* SEO SUITE TAB */}
          {tab === 'seo' && (
            <SeoManagerPanel
              key={seoInitialSection}
              products={products}
              blogPosts={blogPosts}
              sitePages={sitePages}
              storeSettings={storeSettings}
              isPreviewCatalog={isPreviewCatalog}
              initialSection={seoInitialSection}
              onProductsChanged={onProductsChanged}
              onPagesChanged={onPagesChanged}
              onSettingsChanged={onSettingsChanged}
              onOpenBlogTab={() => openSection('blog')}
              onNotice={showNotice}
              onError={setError}
            />
          )}

          {/* THEME STUDIO TAB */}
          {tab === 'theme' && (
            <ThemeStudioPanel
              storeSettings={storeSettings}
              onSettingsChanged={onSettingsChanged}
              onNotice={showNotice}
              onError={setError}
            />
          )}

          {/* DOMAIN & NETLIFY TAB */}
          {tab === 'domain' && (
            <DomainPanel
              storeSettings={storeSettings}
              onSettingsChanged={onSettingsChanged}
              onNotice={showNotice}
              onError={setError}
            />
          )}

          {/* TRAFFIC & ANALYTICS TAB */}
          {tab === 'analytics' && (
            <AnalyticsPanel
              orders={orders}
              storeSettings={storeSettings}
              onSettingsChanged={onSettingsChanged}
              onOpenOrders={() => openSection('orders')}
              onNotice={showNotice}
              onError={setError}
            />
          )}

          {/* SETTINGS TAB */}
          {tab === 'settings' && (
            <section className="max-w-2xl">
              <form
                onSubmit={handleSaveSettings}
                className="bg-surface border border-border-hairline rounded-lg p-6 sm:p-8 space-y-6"
              >
                <div>
                  <h2 className="font-display text-lg font-bold text-ink">
                    WhatsApp &amp; Contact Settings
                  </h2>
                  <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                    Add your business WhatsApp number so shoppers can send
                    pre-filled orders directly from product pages and checkout
                    receipts, and reach you from the footer or floating support
                    button.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="store-whatsapp"
                      className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
                    >
                      WhatsApp order number
                    </label>
                    <input
                      id="store-whatsapp"
                      type="text"
                      maxLength={20}
                      value={draftWhatsapp}
                      onChange={(e) => setDraftWhatsapp(e.target.value)}
                      placeholder="e.g. 0300 1234567 or 923001234567"
                      className="w-full h-11 px-3.5 text-sm font-mono-num bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                    />
                    <p className="text-xs text-ink-muted mt-1.5">
                      Pakistani numbers starting with <span className="font-mono-num">03</span> are
                      converted automatically to <span className="font-mono-num">92...</span> format.
                      Leave blank to hide WhatsApp buttons on the storefront.
                    </p>
                  </div>

                  {previewWaUrl && (
                    <div className="p-3.5 rounded-md bg-canvas border border-border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-ink-muted">
                        <span className="font-medium text-ink">Link preview:</span>{' '}
                        <span className="font-mono-num">wa.me/{previewWaDigits}</span>
                      </div>
                      <a
                        href={previewWaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-brand hover:underline whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Test WhatsApp link
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="store-support-phone"
                      className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
                    >
                      Public support phone (optional)
                    </label>
                    <input
                      id="store-support-phone"
                      type="text"
                      maxLength={24}
                      value={draftSupportPhone}
                      onChange={(e) => setDraftSupportPhone(e.target.value)}
                      placeholder="e.g. +92 300 1234567"
                      className="w-full h-11 px-3.5 text-sm font-mono-num bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="store-support-email"
                      className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
                    >
                      Support email
                    </label>
                    <input
                      id="store-support-email"
                      type="email"
                      maxLength={120}
                      value={draftSupportEmail}
                      onChange={(e) => setDraftSupportEmail(e.target.value)}
                      placeholder="support@bazaar.pk"
                      className="w-full h-11 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-ink-muted">
                    Saved securely to Firestore and applied live across the store.
                  </p>
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="px-5 py-2.5 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    {savingSettings ? 'Saving...' : 'Save settings'}
                  </button>
                </div>
              </form>
            </section>
          )}
        </div>
      </main>

      {/* Product Add/Edit Modal */}
      {editingProduct !== undefined && (
        <ProductFormModal
          product={editingProduct}
          defaultCategory={addProductCategory}
          availableCategories={availableCategories}
          onClose={() => {
            setEditingProduct(undefined);
            setAddProductCategory(undefined);
          }}
          onSave={handleSaveProduct}
        />
      )}

      {/* Blog Add/Edit Modal */}
      {editingPost !== undefined && (
        <BlogFormModal
          post={editingPost}
          availableCategories={availableCategories}
          onClose={() => setEditingPost(undefined)}
          onSave={handleSaveBlogPost}
        />
      )}

      {/* Order Fulfillment Slide-Over */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 animate-fade-in"
          onClick={() => setSelectedOrder(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Manage order ${selectedOrder.orderNumber}`}
        >
          <aside
            className="w-full max-w-lg bg-surface h-full border-l border-border-hairline flex flex-col animate-slide-in-right"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-border-hairline flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  {selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-ink-muted">
                  Placed {formatDate(selectedOrder.createdAt)} ·{' '}
                  {selectedOrder.customerEmail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order drawer"
                className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-stone text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveOrder}
              className="flex-1 overflow-y-auto p-6 space-y-6"
            >
              {/* Shipping Info */}
              <div className="text-sm space-y-1 pb-5 border-b border-border-hairline">
                <p className="text-xs font-semibold text-ink-muted uppercase tracking-wide mb-2">
                  Shipping address
                </p>
                <p className="font-semibold text-ink">
                  {selectedOrder.shippingName}
                </p>
                <p className="text-ink-muted">
                  {selectedOrder.shippingAddress}, {selectedOrder.shippingCity}
                  {selectedOrder.postalCode
                    ? ` (${selectedOrder.postalCode})`
                    : ''}
                </p>
                <p className="font-mono-num text-xs text-ink">
                  {selectedOrder.shippingPhone}
                </p>
                <p className="text-xs text-ink-muted pt-1">
                  {getDeliveryLabel(selectedOrder.deliveryMethod)} ·{' '}
                  {getPaymentLabel(selectedOrder.paymentMethod)}
                </p>
              </div>

              {/* Line Items */}
              <div className="pb-5 border-b border-border-hairline">
                <p className="text-xs font-semibold text-ink-muted uppercase tracking-wide mb-3">
                  Items ({selectedOrder.items.length})
                </p>
                <div className="space-y-2 text-sm">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={`${selectedOrder.id}-${item.productId}`}
                      className="flex justify-between gap-4"
                    >
                      <span className="text-ink">
                        {item.quantity} × {item.title}
                      </span>
                      <span className="font-mono-num text-ink shrink-0">
                        {formatPKR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-border-hairline flex justify-between font-semibold text-ink">
                    <span>Total (incl. delivery)</span>
                    <span className="font-mono-num">
                      {formatPKR(selectedOrder.total)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Fulfillment Controls */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-ink-muted mb-1.5">
                      Order status
                    </label>
                    <select
                      value={draftStatus}
                      onChange={(e) =>
                        setDraftStatus(e.target.value as OrderStatus)
                      }
                      className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none cursor-pointer"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-muted mb-1.5">
                      Payment status
                    </label>
                    <select
                      value={draftPaymentStatus}
                      onChange={(e) =>
                        setDraftPaymentStatus(e.target.value as PaymentStatus)
                      }
                      className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none cursor-pointer"
                    >
                      {PAYMENT_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-muted mb-1.5">
                    Courier tracking number
                  </label>
                  <input
                    type="text"
                    maxLength={MAX_LENGTHS.trackingNumber}
                    value={draftTracking}
                    onChange={(e) => setDraftTracking(e.target.value)}
                    placeholder="e.g. TCS-774829104"
                    className="w-full h-10 px-3 text-sm font-mono-num bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-muted mb-1.5">
                    Fulfillment note
                  </label>
                  <textarea
                    rows={3}
                    maxLength={MAX_LENGTHS.notes}
                    value={draftNotes}
                    onChange={(e) => setDraftNotes(e.target.value)}
                    placeholder="Internal note or delivery instruction..."
                    className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                  />
                </div>

                {selectedOrder.status === 'Pending' &&
                  draftStatus !== 'Pending' &&
                  draftStatus !== 'Cancelled' && (
                    <label className="flex items-start gap-2.5 text-xs text-ink p-3 rounded-md bg-canvas border border-border-hairline cursor-pointer">
                      <input
                        type="checkbox"
                        checked={deductStock}
                        onChange={(e) => setDeductStock(e.target.checked)}
                        className="mt-0.5 accent-[#0a0a0a]"
                      />
                      <span>
                        Automatically deduct ordered quantities from live
                        product inventory when saving.
                      </span>
                    </label>
                  )}
              </div>

              <div className="pt-4 border-t border-border-hairline flex items-center justify-between gap-3">
                {confirmDeleteOrderId === selectedOrder.id ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDeleteOrder(selectedOrder.id)}
                      className="px-3 py-2 text-xs font-medium bg-red-700 text-white rounded hover:bg-red-800 cursor-pointer"
                    >
                      Confirm delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteOrderId(null)}
                      className="text-xs text-ink-muted hover:text-ink cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteOrderId(selectedOrder.id)}
                    className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
                  >
                    Delete order
                  </button>
                )}

                <button
                  type="submit"
                  disabled={savingOrder}
                  className="px-5 py-2.5 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {savingOrder ? 'Saving...' : 'Save update'}
                </button>
              </div>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}
