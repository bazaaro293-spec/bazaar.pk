import { useMemo, useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';
import {
  CATEGORIES,
  formatPKR,
  type Category,
  type Product,
} from '../types';
import { ProductVisual } from './ProductVisual';

interface CatalogSectionProps {
  products: Product[];
  loading: boolean;
  selectedCategory: Category | 'All';
  onSelectCategory: (cat: Category | 'All') => void;
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

type SortKey = 'featured' | 'price_asc' | 'price_desc' | 'rating';

export function CatalogSection({
  products,
  loading,
  selectedCategory,
  onSelectCategory,
  onViewProduct,
  onAddToCart,
}: CatalogSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [expressOnly, setExpressOnly] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = products.filter((item) => {
      if (!item.active) return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (expressOnly && item.deliveryTag !== 'Express Same-Day') {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.brand} ${item.category} ${item.sku}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'price_asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return sorted;
  }, [products, selectedCategory, searchQuery, sortBy, expressOnly]);

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    if (product.stock <= 0) return;
    onAddToCart(product);
    setAddedId(product.id);
    window.setTimeout(() => {
      setAddedId((curr) => (curr === product.id ? null : curr));
    }, 900);
  };

  return (
    <section
      id="catalog"
      className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            All products
          </h2>
          <p className="text-sm text-ink-muted mt-1">
            <span className="tabular-nums">{visibleProducts.length}</span>{' '}
            {visibleProducts.length === 1 ? 'item' : 'items'} ready for dispatch
          </p>
        </div>

        {/* Live Search + Sort */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, brands..."
              aria-label="Search products"
              className="w-full h-10 pl-9 pr-8 text-sm bg-surface border border-border-hairline rounded-md text-ink placeholder:text-ink-muted/70 focus:border-emerald-brand focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            aria-label="Sort products"
            className="h-10 px-3 text-sm bg-surface border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to high</option>
            <option value="price_desc">Price: High to low</option>
            <option value="rating">Highest rated</option>
          </select>
        </div>
      </div>

      {/* Category Filter Segmented Control + Express Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border-hairline mb-8">
        <div
          className="flex items-center gap-1 p-1 bg-stone rounded-lg overflow-x-auto"
          role="tablist"
          aria-label="Filter by category"
        >
          {(['All', ...CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                  active
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer select-none whitespace-nowrap shrink-0">
          <input
            type="checkbox"
            checked={expressOnly}
            onChange={(e) => setExpressOnly(e.target.checked)}
            className="w-4 h-4 accent-[#0c5b42] rounded cursor-pointer"
          />
          Express Same-Day only
        </label>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="bg-surface border border-border-hairline rounded-lg overflow-hidden animate-pulse">
              <div className="aspect-[4/3] bg-stone" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-24 bg-stone rounded" />
                <div className="h-4 w-3/4 bg-stone rounded" />
                <div className="h-4 w-1/3 bg-stone rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : visibleProducts.length === 0 ? (
        <div className="bg-surface border border-border-hairline rounded-lg p-12 text-center">
          <p className="font-display text-lg font-semibold text-ink mb-2">
            No matching products
          </p>
          <p className="text-sm text-ink-muted mb-5">
            Try clearing your search or choosing another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onSelectCategory('All');
              setExpressOnly(false);
            }}
            className="px-4 py-2 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {visibleProducts.map((product) => {
            const isOutOfStock = product.stock <= 0;
            const hasDiscount =
              typeof product.compareAtPrice === 'number' &&
              product.compareAtPrice > product.price;
            const wasAdded = addedId === product.id;

            return (
              <article
                key={product.id}
                onClick={() => onViewProduct(product)}
                className="group bg-surface border border-border-hairline rounded-lg overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="aspect-[4/3] w-full bg-stone overflow-hidden relative">
                  <ProductVisual
                    src={product.imageUrl}
                    alt={product.title}
                    visualKey={product.visualKey}
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-ink-muted uppercase tracking-wide mb-1.5">
                    <span className="truncate">{product.brand}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{product.category}</span>
                  </div>

                  <h3 className="text-base font-semibold text-ink leading-snug mb-2 line-clamp-2">
                    {product.title}
                  </h3>

                  <div className="flex items-center gap-2 text-xs text-ink-muted mb-5">
                    <span>{product.deliveryTag}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        isOutOfStock
                          ? 'text-red-700 font-medium'
                          : product.stock <= 10
                          ? 'text-amber-700 font-medium'
                          : 'text-emerald-brand font-medium'
                      }
                    >
                      {isOutOfStock
                        ? 'Out of stock'
                        : product.stock <= 10
                        ? `Only ${product.stock} left`
                        : 'In stock'}
                    </span>
                  </div>

                  <div className="mt-auto pt-3 border-t border-border-hairline flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="font-mono-num text-[15px] font-semibold text-ink whitespace-nowrap">
                        {formatPKR(product.price)}
                      </span>
                      {hasDiscount && (
                        <span className="font-mono-num text-xs text-ink-muted line-through whitespace-nowrap">
                          {formatPKR(product.compareAtPrice!)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={(e) => handleQuickAdd(e, product)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[38px] cursor-pointer ${
                        isOutOfStock
                          ? 'bg-stone text-ink-muted cursor-not-allowed'
                          : wasAdded
                          ? 'bg-ink text-white'
                          : 'bg-emerald-soft text-emerald-brand hover:bg-emerald-brand hover:text-white'
                      }`}
                    >
                      {wasAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Added
                        </>
                      ) : isOutOfStock ? (
                        'Sold out'
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          Add
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
