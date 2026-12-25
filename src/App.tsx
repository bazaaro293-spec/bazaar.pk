/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { Lock, LogOut, MessageCircle, ShieldAlert, X } from 'lucide-react';
import {
  ADMIN_EMAIL,
  buildWhatsAppUrl,
  CATEGORIES,
  DEFAULT_STORE_SETTINGS,
  type AppView,
  type BlogPost,
  type CartItem,
  type Category,
  type Order,
  type Product,
  type SitePageId,
  type SitePagesMap,
  type StoreSettings,
} from './types';
import { auth, getAuthErrorMessage, googleProvider } from './lib/firebase';
import {
  checkIsAdmin,
  fetchAllSiteMedia,
  fetchAllSitePages,
  fetchBlogPosts,
  fetchProducts,
  fetchStoreSettings,
  recordPageView,
} from './lib/storeService';
import { MediaContext } from './lib/MediaContext';
import { resolveMediaUrl, type SiteMediaMap } from './lib/mediaCache';
import { applyPageSeo } from './lib/seo';
import { applyStoreTheme } from './lib/theme';
import { PREVIEW_PRODUCTS } from './lib/starterCatalog';
import { PREVIEW_BLOG_POSTS } from './lib/starterBlog';
import { DEFAULT_SITE_PAGES } from './lib/defaultSitePages';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CatalogSection } from './components/CatalogSection';
import { BrandPromiseSection } from './components/BrandPromiseSection';
import { BlogView } from './components/BlogView';
import { AboutUsView } from './components/AboutUsView';
import { PolicyView } from './components/PolicyView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrdersView } from './components/OrdersView';
import { ReturnsPolicyView } from './components/ReturnsPolicyView';
import { AdminDashboard, type AdminTab } from './components/AdminDashboard';
import { Footer } from './components/Footer';

const CART_STORAGE_KEY = 'bazaar_pk_cart_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed)
      ? parsed.filter((i) => i?.product?.id && i.quantity > 0)
      : [];
  } catch {
    return [];
  }
}

function BazaarApp() {
  const [activeView, setActiveView] = useState<AppView>('store');
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);
  const [adminSigningIn, setAdminSigningIn] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [isPreviewCatalog, setIsPreviewCatalog] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>(
    'All'
  );

  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [isPreviewBlog, setIsPreviewBlog] = useState(false);
  const [blogLoading, setBlogLoading] = useState(true);
  const [activeBlogPost, setActiveBlogPost] = useState<BlogPost | null>(null);

  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [promoVisible, setPromoVisible] = useState(true);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(
    DEFAULT_STORE_SETTINGS
  );
  const [sitePages, setSitePages] = useState<SitePagesMap>(DEFAULT_SITE_PAGES);
  const [mediaMap, setMediaMap] = useState<SiteMediaMap>({});
  const [adminInitialTab, setAdminInitialTab] = useState<AdminTab | undefined>(
    undefined
  );
  const [adminInitialPageId, setAdminInitialPageId] = useState<
    SitePageId | undefined
  >(undefined);
  const [adminInitialProduct, setAdminInitialProduct] =
    useState<Product | null>(null);

  const loadCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const live = await fetchProducts();
      if (live.length > 0) {
        setProducts(live);
        setIsPreviewCatalog(false);
      } else {
        setProducts(PREVIEW_PRODUCTS);
        setIsPreviewCatalog(true);
      }
    } catch {
      setProducts(PREVIEW_PRODUCTS);
      setIsPreviewCatalog(true);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const loadBlog = useCallback(async (includeDrafts = false) => {
    setBlogLoading(true);
    try {
      const live = await fetchBlogPosts(includeDrafts);
      if (live.length > 0) {
        setBlogPosts(live);
        setIsPreviewBlog(false);
      } else {
        setBlogPosts(PREVIEW_BLOG_POSTS);
        setIsPreviewBlog(true);
      }
    } catch {
      setBlogPosts(PREVIEW_BLOG_POSTS);
      setIsPreviewBlog(true);
    } finally {
      setBlogLoading(false);
    }
  }, []);

  const loadSettings = useCallback(async () => {
    const next = await fetchStoreSettings();
    setStoreSettings(next);
  }, []);

  const loadPages = useCallback(async () => {
    const next = await fetchAllSitePages();
    setSitePages(next);
  }, []);

  const loadMedia = useCallback(async () => {
    const next = await fetchAllSiteMedia();
    setMediaMap(next);
  }, []);

  const registerMedia = useCallback((id: string, dataUrl: string) => {
    setMediaMap((prev) => ({ ...prev, [id]: dataUrl }));
  }, []);

  const resolveMedia = useCallback(
    (url: string | undefined, fallback = '') =>
      resolveMediaUrl(url, mediaMap, fallback),
    [mediaMap]
  );

  useEffect(() => {
    void loadCatalog();
    void loadSettings();
    void loadPages();
    void loadMedia();
  }, [loadCatalog, loadSettings, loadPages, loadMedia]);

  useEffect(() => {
    void loadBlog(isAdmin);
  }, [loadBlog, isAdmin]);

  useEffect(() => {
    applyStoreTheme(storeSettings);
  }, [storeSettings]);

  const trackedViewsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (activeView === 'admin') return;
    if (catalogLoading) return;
    const qs = new URLSearchParams(window.location.search).toString();
    const currentPath = qs ? `/?${qs}` : '/';
    if (trackedViewsRef.current.has(currentPath)) return;
    trackedViewsRef.current.add(currentPath);

    const pageLabel = detailProduct
      ? `Product: ${detailProduct.category}`
      : activeView === 'about'
      ? 'About Us'
      : activeView === 'policy'
      ? 'Store Policy'
      : activeView === 'returns'
      ? 'Return Policy'
      : activeView === 'blog'
      ? activeBlogPost
        ? 'Blog Article'
        : 'Blog'
      : activeView === 'orders'
      ? 'Order Tracking'
      : selectedCategory !== 'All'
      ? `Collection: ${selectedCategory}`
      : 'Home';

    void recordPageView(currentPath, pageLabel);
  }, [
    activeView,
    selectedCategory,
    detailProduct,
    activeBlogPost,
    catalogLoading,
  ]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setAdminAuthError(null);
        void checkIsAdmin(
          currentUser.uid,
          currentUser.email,
          currentUser.emailVerified
        ).then(setIsAdmin);
      } else {
        setIsAdmin(false);
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  const [initialProductId, setInitialProductId] = useState<string | null>(() => {
    try {
      return new URLSearchParams(window.location.search).get('product');
    } catch {
      return null;
    }
  });

  const [initialBlogSlug, setInitialBlogSlug] = useState<string | null>(() => {
    try {
      return new URLSearchParams(window.location.search).get('blog');
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category');
    if (cat && (CATEGORIES.includes(cat as Category) || /^[a-zA-Z0-9 &-]{2,40}$/.test(cat))) {
      setSelectedCategory(cat as Category);
    }
    const view = params.get('view');
    if (view === 'orders') {
      setActiveView('orders');
    } else if (view === 'about') {
      setActiveView('about');
    } else if (view === 'policy') {
      setActiveView('policy');
    } else if (view === 'returns') {
      setActiveView('returns');
    } else if (view === 'admin') {
      setActiveView('admin');
    } else if (view === 'blog' || params.get('blog')) {
      setActiveView('blog');
    }
  }, []);

  useEffect(() => {
    if (!initialProductId || catalogLoading || products.length === 0) return;
    const match = products.find((p) => p.id === initialProductId);
    if (match) setDetailProduct(match);
    setInitialProductId(null);
  }, [initialProductId, catalogLoading, products]);

  useEffect(() => {
    if (!initialBlogSlug || blogLoading || blogPosts.length === 0) return;
    const match = blogPosts.find((p) => p.slug === initialBlogSlug);
    if (match) {
      setActiveView('blog');
      setActiveBlogPost(match);
    }
    setInitialBlogSlug(null);
  }, [initialBlogSlug, blogLoading, blogPosts]);

  useEffect(() => {
    applyPageSeo({
      activeView,
      selectedCategory,
      product: detailProduct,
      blogPost: activeBlogPost,
      sitePages,
      storeSettings,
    });

    if (catalogLoading || initialProductId || blogLoading || initialBlogSlug) {
      return;
    }

    const params = new URLSearchParams();
    if (activeView === 'orders') {
      params.set('view', 'orders');
    } else if (activeView === 'about') {
      params.set('view', 'about');
    } else if (activeView === 'policy') {
      params.set('view', 'policy');
    } else if (activeView === 'returns') {
      params.set('view', 'returns');
    } else if (activeView === 'admin') {
      params.set('view', 'admin');
    } else if (activeView === 'blog') {
      if (activeBlogPost) params.set('blog', activeBlogPost.slug);
      else params.set('view', 'blog');
    } else if (detailProduct) {
      params.set('product', detailProduct.id);
    } else if (selectedCategory !== 'All') {
      params.set('category', selectedCategory);
    }
    const qs = params.toString();
    const nextUrl = qs
      ? `${window.location.pathname}?${qs}`
      : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  }, [
    activeView,
    selectedCategory,
    detailProduct,
    activeBlogPost,
    sitePages,
    storeSettings,
    catalogLoading,
    initialProductId,
    blogLoading,
    initialBlogSlug,
  ]);

  const handleSignIn = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id);
      const maxAllowed = Math.max(1, Math.min(20, product.stock || 20));
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          product,
          quantity: Math.min(maxAllowed, next[idx].quantity + quantity),
        };
        return next;
      }
      return [...prev, { product, quantity: Math.min(maxAllowed, quantity) }];
    });
  };

  const handleBuyNow = (product: Product, quantity = 1) => {
    handleAddToCart(product, quantity);
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const handleUpdateQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.product.id !== productId) return item;
        const maxAllowed = Math.max(1, Math.min(20, item.product.stock || 20));
        return {
          ...item,
          quantity: Math.min(maxAllowed, quantity),
        };
      })
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const handleOrderComplete = (_order: Order) => {
    setCart([]);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const floatingWaUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    'Assalam-o-Alaikum! I have a question about an order on bazaar.pk.'
  );

  const handleExploreCatalog = () => {
    setActiveView('store');
    window.setTimeout(() => {
      const el = document.getElementById('catalog');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 30);
  };

  const handleJumpEditPage = (pageId: SitePageId) => {
    setAdminInitialTab('pages');
    setAdminInitialPageId(pageId);
    setAdminInitialProduct(null);
    setActiveView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpEditProduct = (product: Product) => {
    setAdminInitialTab('inventory');
    setAdminInitialPageId(undefined);
    setAdminInitialProduct(product);
    setActiveView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <MediaContext.Provider
      value={{ mediaMap, registerMedia, resolve: resolveMedia }}
    >
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      {activeView !== 'admin' &&
        promoVisible &&
        storeSettings.announcementEnabled !== false &&
        sitePages.home.badge && (
          <div className="bg-emerald-brand text-white text-[11px] sm:text-xs font-medium relative">
            <div className="max-w-[1240px] mx-auto px-9 py-1.5 text-center truncate">
              {sitePages.home.badge}
            </div>
            <button
              type="button"
              onClick={() => setPromoVisible(false)}
              aria-label="Dismiss announcement"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

      <Header
        activeView={activeView}
        selectedCategory={selectedCategory}
        isAdmin={isAdmin}
        user={user}
        cartCount={cartCount}
        storeName={storeSettings.storeName}
        storeLogoUrl={storeSettings.storeLogoUrl}
        collectionConfigJson={storeSettings.collectionConfigJson}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectCategory={setSelectedCategory}
        onOpenCart={() => setCartOpen(true)}
        onSignIn={() => {
          void handleSignIn().catch(() => {});
        }}
        onSignOut={() => {
          void handleSignOut();
        }}
      />

      {activeView !== 'admin' && storeSettings.maintenanceMode && !isAdmin ? (
        <main className="flex-1 flex items-center justify-center px-4 py-20 bg-canvas">
          <div className="max-w-md w-full bg-surface border border-border-hairline rounded-2xl p-8 text-center space-y-4">
            <h1 className="font-display text-2xl font-bold text-ink">
              {storeSettings.storeName || 'bazaar.pk'} is updating
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              We are adding new products and updates right now. Please check back shortly or contact us on WhatsApp.
            </p>
            {floatingWaUrl && (
              <a
                href={floatingWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#25D366] text-[#072613] text-sm font-bold hover:bg-[#1fb858] transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                Chat on WhatsApp ({storeSettings.whatsappNumber})
              </a>
            )}
          </div>
        </main>
      ) : null}

      {activeView === 'store' && (!storeSettings.maintenanceMode || isAdmin) && (
        <main className="flex-1">
          <HeroSection
            homePage={sitePages.home}
            storeSettings={storeSettings}
            onExploreCatalog={handleExploreCatalog}
            onSelectCollection={(cat) => {
              setSelectedCategory(cat);
              window.setTimeout(() => {
                const el = document.getElementById('catalog');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }, 30);
            }}
            onTrackOrders={() => {
              setActiveView('orders');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenReturns={() => {
              setActiveView('returns');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            isPreviewCatalog={isPreviewCatalog}
            isAdmin={isAdmin}
            onOpenAdmin={() => setActiveView('admin')}
            onEditHome={() => {
              setAdminInitialTab('storefront');
              setAdminInitialPageId(undefined);
              setAdminInitialProduct(null);
              setActiveView('admin');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
          <CatalogSection
            products={products}
            loading={catalogLoading}
            selectedCategory={selectedCategory}
            isAdmin={isAdmin}
            collectionConfigJson={storeSettings.collectionConfigJson}
            onSelectCategory={setSelectedCategory}
            onViewProduct={setDetailProduct}
            onAddToCart={(p) => handleAddToCart(p, 1)}
            onBuyNow={(p) => handleBuyNow(p, 1)}
            onEditProduct={handleJumpEditProduct}
            onOpenAddProduct={() => {
              setAdminInitialTab('inventory');
              setAdminInitialPageId(undefined);
              setAdminInitialProduct(null);
              setActiveView('admin');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
          <BrandPromiseSection
            homePage={sitePages.home}
            storeSettings={storeSettings}
            onNavigate={(view) => {
              setActiveView(view);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectCategory={setSelectedCategory}
          />
        </main>
      )}

      {activeView === 'about' && (
        <AboutUsView
          content={sitePages.about}
          storeSettings={storeSettings}
          isAdmin={isAdmin}
          onBackToStore={() => {
            setActiveView('store');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onEditInAdmin={() => handleJumpEditPage('about')}
        />
      )}

      {activeView === 'policy' && (
        <PolicyView
          content={sitePages.policy}
          storeSettings={storeSettings}
          isAdmin={isAdmin}
          onBackToStore={() => {
            setActiveView('store');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenReturns={() => {
            setActiveView('returns');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onEditInAdmin={() => handleJumpEditPage('policy')}
        />
      )}

      {activeView === 'blog' && (
        <BlogView
          posts={blogPosts.filter((p) => p.published || isAdmin)}
          loading={blogLoading}
          activePost={activeBlogPost}
          products={products}
          isPreviewBlog={isPreviewBlog}
          isAdmin={isAdmin}
          onSelectPost={(post) => {
            setActiveBlogPost(post);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onShopCategory={(cat) => {
            setActiveBlogPost(null);
            setSelectedCategory(cat);
            setActiveView('store');
            window.setTimeout(() => {
              const el = document.getElementById('catalog');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }, 30);
          }}
          onViewProduct={(prod) => setDetailProduct(prod)}
          onOpenAdmin={() => setActiveView('admin')}
        />
      )}

      {activeView === 'returns' && (
        <ReturnsPolicyView
          content={sitePages.returns}
          storeSettings={storeSettings}
          isAdmin={isAdmin}
          onBackToStore={() => {
            setActiveView('store');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onViewOrders={() => {
            setActiveView('orders');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onEditInAdmin={() => handleJumpEditPage('returns')}
        />
      )}

      {activeView === 'orders' && (
        <OrdersView
          user={user}
          onSignIn={handleSignIn}
          onShopNow={() => {
            setActiveView('store');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {activeView === 'admin' && !isAdmin && (
        <main className="flex-1 flex items-center justify-center px-4 py-16 bg-canvas">
          <div className="w-full max-w-md bg-surface border border-border-hairline rounded-2xl p-8 text-center shadow-xs space-y-5">
            <div className="w-12 h-12 rounded-xl bg-emerald-soft text-emerald-brand flex items-center justify-center mx-auto">
              {user ? (
                <ShieldAlert className="w-6 h-6 text-red-700" />
              ) : (
                <Lock className="w-6 h-6" />
              )}
            </div>

            {!user ? (
              <>
                <div className="space-y-2">
                  <h1 className="font-display text-2xl font-bold text-ink">
                    {storeSettings.storeName || 'bazaar.pk'} Private Admin
                  </h1>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    Sign in with the owner Google account (
                    <span className="font-semibold text-ink">{ADMIN_EMAIL}</span>
                    ) to manage products, orders, SEO, themes, collections, and
                    your domain &amp; hosting.
                  </p>
                </div>

                {adminAuthError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 text-left">
                    {adminAuthError}
                  </div>
                )}

                <button
                  type="button"
                  disabled={adminSigningIn}
                  onClick={async () => {
                    setAdminAuthError(null);
                    setAdminSigningIn(true);
                    try {
                      await handleSignIn();
                    } catch (err) {
                      setAdminAuthError(getAuthErrorMessage(err));
                    } finally {
                      setAdminSigningIn(false);
                    }
                  }}
                  className="w-full py-3 px-5 rounded-lg bg-emerald-brand text-white text-sm font-semibold hover:bg-emerald-brand-hover transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {adminSigningIn ? 'Signing in...' : 'Sign in with Google'}
                </button>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <h1 className="font-display text-2xl font-bold text-ink">
                    Access Restricted
                  </h1>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    You are signed in as{' '}
                    <span className="font-semibold text-ink">{user.email}</span>.
                    Only{' '}
                    <span className="font-semibold text-ink">{ADMIN_EMAIL}</span>{' '}
                    can open this private admin panel.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-ink text-white text-sm font-semibold hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out &amp; switch account
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                setActiveView('store');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-xs font-medium text-ink-muted hover:text-ink underline underline-offset-4 cursor-pointer"
            >
              Back to storefront
            </button>
          </div>
        </main>
      )}

      {activeView === 'admin' && isAdmin && (
        <AdminDashboard
          products={products}
          blogPosts={blogPosts}
          storeSettings={storeSettings}
          sitePages={sitePages}
          isPreviewCatalog={isPreviewCatalog}
          isPreviewBlog={isPreviewBlog}
          initialTab={adminInitialTab}
          initialPageId={adminInitialPageId}
          initialEditProduct={adminInitialProduct}
          onConsumeInitialAction={() => {
            setAdminInitialTab(undefined);
            setAdminInitialPageId(undefined);
            setAdminInitialProduct(null);
          }}
          onProductsChanged={loadCatalog}
          onBlogChanged={() => loadBlog(true)}
          onSettingsChanged={loadSettings}
          onPagesChanged={loadPages}
          onBackToStore={() => {
            setActiveView('store');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {activeView !== 'admin' && (
        <Footer
          storeSettings={storeSettings}
          onNavigate={(view) => {
            setActiveView(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSelectCategory={setSelectedCategory}
        />
      )}

      {activeView !== 'admin' && floatingWaUrl && (
        <a
          href={floatingWaUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with bazaar.pk on WhatsApp"
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 px-4 h-11 rounded-full bg-emerald-brand text-white text-sm font-semibold hover:bg-emerald-brand-hover transition-colors shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus-visible:ring-offset-2"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      )}

      {detailProduct && (
        <ProductDetailModal
          product={detailProduct}
          whatsappNumber={storeSettings.whatsappNumber}
          isAdmin={isAdmin}
          onClose={() => setDetailProduct(null)}
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
          onEditProduct={handleJumpEditProduct}
        />
      )}

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveFromCart}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        items={cart}
        user={user}
        whatsappNumber={storeSettings.whatsappNumber}
        ordersEnabled={storeSettings.ordersEnabled !== false}
        onClose={() => setCheckoutOpen(false)}
        onSignIn={handleSignIn}
        onOrderComplete={handleOrderComplete}
        onViewOrders={() => {
          setActiveView('orders');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
    </MediaContext.Provider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BazaarApp />
    </ErrorBoundary>
  );
}
