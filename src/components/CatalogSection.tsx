import { useMemo, useState } from 'react';
import { Check, Pencil, Plus, Search, Star, X } from 'lucide-react';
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
  isAdmin: boolean;
  onSelectCategory: (cat: Category | 'All') => void;
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onEditProduct: (product: Product) => void;
}

type SortKey = 'featured' | 'price_asc' | 'price_desc' | 'rating';

export function CatalogSection({
  products,
  loading,
  selectedCategory,
  isAdmin,
  onSelectCategory,
  onViewProduct,
  onAddToCart,
  onBuyNow,
  onEditProduct,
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
          <p className="text-xs font-semibold tracking-wider uppercase text-emerald-brand mb-1.5">
            Shop Catalog
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            {selectedCategory === 'All' ? 'All products' : selectedCategory}
          </h2>
          <p className="text-sm text-ink-muted mt-1">
            <span className="tabular-nums font-medium text-ink">
              {visibleProducts.length}
            </span>{' '}
            {visibleProducts.length === 1 ? 'item' : 'items'} available now
          </p>
        </div>

        {/* Live Search + Sort */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, brands..."
              aria-label="Search products"
              className="w-full h-11 pl-10 pr-8 text-sm bg-surface border border-border-hairline rounded-lg text-ink placeholder:text-ink-muted/70 focus:border-emerald-brand focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            aria-label="Sort products"
            className="h-11 px-3.5 text-sm bg-surface border border-border-hairline rounded-lg text-ink focus:border-emerald-brand focus:outline-none cursor-pointer"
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
          className="flex items-center gap-1 p-1 bg-stone rounded-lg overflow-x-auto no-scrollbar"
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
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                  active
                    ? 'bg-emerald-brand text-white shadow-xs'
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
            className="w-4 h-4 accent-[#0a0a0a] rounded cursor-pointer"
          />
          Express Same-Day only
        </label>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="bg-surface border border-border-hairline rounded-xl overflow-hidden animate-pulse"
            >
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
        <div className="bg-surface border border-border-hairline rounded-xl p-12 text-center">
          <p className="font-display text-xl font-bold text-ink mb-2">
            No matching products
          </p>
          <p className="text-sm text-ink-muted mb-6">
            Try clearing your search or choosing another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onSelectCategory('All');
              setExpressOnly(false);
            }}
            className="px-5 py-2.5 text-sm font-semibold bg-emerald-brand text-white rounded-lg hover:bg-emerald-brand-hover transition-colors cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {visibleProducts.map((product) => {
            const isOutOfStock = product.stock <= 0;
            const hasDiscount =
              typeof product.compareAtPrice === 'number' &&
              product.compareAtPrice > product.price;
            const discountPct = hasDiscount
              ? Math.round(
                  ((product.compareAtPrice! - product.price) /
                    product.compareAtPrice!) *
                    100
                )
              : 0;
            const wasAdded = addedId === product.id;

            return (
              <article
                key={product.id}
                onClick={() => onViewProduct(product)}
                className="group bg-surface border border-border-hairline rounded-xl overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="aspect-[4/3] w-full bg-stone overflow-hidden relative">
                  <ProductVisual
                    src={product.imageUrl}
                    alt={product.title}
                    visualKey={product.visualKey}
                  />
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditProduct(product);
                      }}
                      aria-label={`Edit ${product.title}`}
                      className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-surface/95 text-ink border border-border-hairline rounded-md hover:border-emerald-brand hover:text-emerald-brand cursor-pointer shadow-xs"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-muted mb-1.5">
                    <span className="uppercase tracking-wide truncate">
                      {product.brand} · {product.category}
                    </span>
                    <span className="inline-flex items-center gap-1 shrink-0 font-mono-num text-ink">
                      <Star className="w-3 h-3 fill-ink text-ink" />
                      {product.rating.toFixed(1)}
                    </span>
                  </div>

                  <h3 className="text-[16px] font-semibold text-ink leading-snug mb-2 line-clamp-2 group-hover:text-emerald-brand transition-colors">
                    {product.title}
                  </h3>

                  <div className="flex items-center gap-2 text-xs text-ink-muted mb-4">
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

                  {/* Price Row */}
                  <div className="mt-auto pt-3 border-t border-border-hairline">
                    <div className="flex items-baseline justify-between gap-2 mb-3.5">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="font-mono-num text-[17px] font-bold text-ink whitespace-nowrap">
                          {formatPKR(product.price)}
                        </span>
                        {hasDiscount && (
                          <span className="font-mono-num text-xs text-ink-muted line-through whitespace-nowrap">
                            {formatPKR(product.compareAtPrice!)}
                          </span>
                        )}
                      </div>
                      {discountPct >= 5 && (
                        <span className="text-xs font-semibold text-ink tabular-nums shrink-0">
                          -{discountPct}%
                        </span>
                      )}
                    </div>

                    {/* Dual CTA Row: Add + Buy Now on every product */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={isOutOfStock}
                        onClick={(e) => handleQuickAdd(e, product)}
                        className={`h-10 inline-flex items-center justify-center gap-1.5 px-3 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                          isOutOfStock
                            ? 'bg-stone text-ink-muted border-border-hairline cursor-not-allowed'
                            : wasAdded
                            ? 'bg-ink text-white border-ink'
                            : 'bg-surface text-ink border-border-hairline hover:border-ink hover:bg-stone'
                        }`}
                      >
                        {wasAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Added
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            Add
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isOutOfStock}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isOutOfStock) return;
                          onBuyNow(product);
                        }}
                        className="h-10 inline-flex items-center justify-center px-3 text-xs font-semibold rounded-lg bg-emerald-brand text-white hover:bg-emerald-brand-hover transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        {isOutOfStock ? 'Sold out' : 'Buy now'}
                      </button>
                    </div>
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
