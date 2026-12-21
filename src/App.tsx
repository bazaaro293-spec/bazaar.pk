/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  type AppView,
  type CartItem,
  type Category,
  type Order,
  type Product,
} from './types';
import { auth, googleProvider } from './lib/firebase';
import { checkIsAdmin, fetchProducts } from './lib/storeService';
import { PREVIEW_PRODUCTS } from './lib/starterCatalog';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CatalogSection } from './components/CatalogSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrdersView } from './components/OrdersView';
import { AdminDashboard } from './components/AdminDashboard';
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

  const [products, setProducts] = useState<Product[]>([]);
  const [isPreviewCatalog, setIsPreviewCatalog] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>(
    'All'
  );

  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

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

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        void checkIsAdmin(
          currentUser.uid,
          currentUser.email,
          currentUser.emailVerified
        ).then(setIsAdmin);
      } else {
        setIsAdmin(false);
        setActiveView((prev) => (prev === 'admin' ? 'store' : prev));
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

  useEffect(() => {
    const viewTitles: Record<AppView, string> = {
      store: 'bazaar.pk – Online Shopping & Fast Delivery in Pakistan',
      orders: 'My Orders – bazaar.pk',
      admin: 'Admin Dashboard – bazaar.pk',
    };
    document.title = viewTitles[activeView];

    const canonicalUrl = window.location.origin + window.location.pathname;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.setAttribute('content', canonicalUrl);
  }, [activeView]);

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

  const handleExploreCatalog = () => {
    setActiveView('store');
    window.setTimeout(() => {
      const el = document.getElementById('catalog');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 30);
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Header
        activeView={activeView}
        isAdmin={isAdmin}
        user={user}
        cartCount={cartCount}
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

      {activeView === 'store' && (
        <main className="flex-1">
          <HeroSection
            onExploreCatalog={handleExploreCatalog}
            onTrackOrders={() => {
              setActiveView('orders');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            isPreviewCatalog={isPreviewCatalog}
            isAdmin={isAdmin}
            onOpenAdmin={() => setActiveView('admin')}
          />
          <CatalogSection
            products={products}
            loading={catalogLoading}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onViewProduct={setDetailProduct}
            onAddToCart={(p) => handleAddToCart(p, 1)}
          />
        </main>
      )}

      {activeView === 'orders' && (
        <OrdersView
          user={user}
          onSignIn={() => {
            void handleSignIn().catch(() => {});
          }}
          onShopNow={() => {
            setActiveView('store');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {activeView === 'admin' && isAdmin && (
        <AdminDashboard
          products={products}
          isPreviewCatalog={isPreviewCatalog}
          onProductsChanged={loadCatalog}
          onBackToStore={() => {
            setActiveView('store');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {activeView !== 'admin' && (
        <Footer
          onNavigate={(view) => {
            setActiveView(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSelectCategory={setSelectedCategory}
        />
      )}

      {detailProduct && (
        <ProductDetailModal
          product={detailProduct}
          onClose={() => setDetailProduct(null)}
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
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
        onClose={() => setCheckoutOpen(false)}
        onSignIn={handleSignIn}
        onOrderComplete={handleOrderComplete}
        onViewOrders={() => {
          setActiveView('orders');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BazaarApp />
    </ErrorBoundary>
  );
}
