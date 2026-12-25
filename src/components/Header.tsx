import type { User } from 'firebase/auth';
import { ShoppingBag } from 'lucide-react';
import {
  BRAND_LOGO_URL,
  resolveCollections,
  type AppView,
  type Category,
} from '../types';
import { useMedia } from '../lib/MediaContext';

interface HeaderProps {
  activeView: AppView;
  selectedCategory: Category | 'All';
  isAdmin: boolean;
  user: User | null;
  cartCount: number;
  storeName?: string;
  storeLogoUrl?: string;
  collectionConfigJson?: string;
  onNavigate: (view: AppView) => void;
  onSelectCategory: (category: Category | 'All') => void;
  onOpenCart: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Header({
  activeView,
  selectedCategory,
  isAdmin,
  user,
  cartCount,
  storeName,
  storeLogoUrl,
  collectionConfigJson,
  onNavigate,
  onSelectCategory,
  onOpenCart,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const { resolve } = useMedia();
  const displayName = storeName?.trim() || 'bazaar.pk';
  const resolvedLogo = resolve(storeLogoUrl, BRAND_LOGO_URL);
  const visibleCollections = resolveCollections(collectionConfigJson).filter(
    (c) => c.visible
  );
  const handleSelectCollection = (category: Category | 'All') => {
    onNavigate('store');
    onSelectCategory(category);
    window.setTimeout(() => {
      const targetId =
        category === 'All' ? 'catalog' : `collection-${category.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
      const el =
        document.getElementById(targetId) || document.getElementById('catalog');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 40);
  };

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-border-hairline">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Custom logo mark + wordmark */}
        <button
          type="button"
          onClick={() => {
            onNavigate('store');
            onSelectCategory('All');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer group"
        >
          <img
            src={resolvedLogo}
            alt={`${displayName} logo`}
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-md object-cover border border-border-hairline bg-ink shrink-0"
          />
          <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-ink">
            {displayName}
          </span>
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="Primary"
          className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar text-sm font-medium text-ink-muted"
        >
          <button
            type="button"
            onClick={() => handleSelectCollection('All')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'store'
                ? 'text-emerald-brand border-emerald-brand'
                : 'border-transparent hover:text-ink'
            }`}
          >
            Shop
          </button>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'about'
                ? 'text-emerald-brand border-emerald-brand'
                : 'border-transparent hover:text-ink'
            }`}
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onNavigate('blog')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'blog'
                ? 'text-emerald-brand border-emerald-brand'
                : 'border-transparent hover:text-ink'
            }`}
          >
            Blog
          </button>
          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'orders'
                ? 'text-emerald-brand border-emerald-brand'
                : 'border-transparent hover:text-ink'
            }`}
          >
            Orders
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeView === 'admin'
                  ? 'text-emerald-brand border-emerald-brand'
                  : 'border-transparent hover:text-ink'
              }`}
            >
              cPanel
            </button>
          )}
          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-ink transition-colors cursor-pointer"
            >
              Sign out
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-ink transition-colors cursor-pointer"
            >
              Sign in
            </button>
          )}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-sm font-semibold bg-emerald-brand text-white rounded-lg hover:bg-emerald-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums min-h-[40px]"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Bag ({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Shopify-style Top Collection Selection Strip */}
      {activeView !== 'admin' && (
        <div className="border-t border-border-hairline bg-canvas/90">
          <nav
            aria-label="Store Collections"
            className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar"
          >
            <button
              type="button"
              onClick={() => handleSelectCollection('All')}
              className={`px-3 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'store' && selectedCategory === 'All'
                  ? 'bg-ink text-white'
                  : 'text-ink-muted hover:text-ink hover:bg-stone'
              }`}
            >
              All Collections
            </button>
            {visibleCollections.map((col) => {
              const active =
                activeView === 'store' && selectedCategory === col.category;
              return (
                <button
                  key={col.category}
                  type="button"
                  onClick={() => handleSelectCollection(col.category)}
                  className={`px-3 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-ink text-white'
                      : 'text-ink-muted hover:text-ink hover:bg-stone'
                  }`}
                >
                  {col.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
