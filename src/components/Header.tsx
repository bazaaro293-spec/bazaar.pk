import type { User } from 'firebase/auth';
import { ShoppingBag } from 'lucide-react';
import type { AppView, Category } from '../types';

interface HeaderProps {
  activeView: AppView;
  isAdmin: boolean;
  user: User | null;
  cartCount: number;
  onNavigate: (view: AppView) => void;
  onSelectCategory: (category: Category | 'All') => void;
  onOpenCart: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Header({
  activeView,
  isAdmin,
  user,
  cartCount,
  onNavigate,
  onSelectCategory,
  onOpenCart,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const handleShopClick = () => {
    onNavigate('store');
    onSelectCategory('All');
    window.setTimeout(() => {
      const el = document.getElementById('catalog');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 30);
  };

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-border-hairline">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6 sm:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => {
            onNavigate('store');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer"
        >
          bazaar.pk
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="Primary"
          className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar text-sm font-medium text-ink-muted"
        >
          <button
            type="button"
            onClick={handleShopClick}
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
              className="hidden md:inline-block whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-ink transition-colors cursor-pointer"
            >
              Sign out
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="hidden md:inline-block whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-ink transition-colors cursor-pointer"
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
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-emerald-brand text-white rounded-lg hover:bg-emerald-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums min-h-[40px]"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Bag ({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
