import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Pencil,
  Plus,
  Search,
  Star,
  X,
} from 'lucide-react';
import {
  DEFAULT_HERO_BANNER_URL,
  formatPKR,
  matchesCollection,
  resolveCollections,
  type Category,
  type Product,
} from '../types';
import { ProductVisual } from './ProductVisual';
import { useMedia } from '../lib/MediaContext';

interface CatalogSectionProps {
  products: Product[];
  loading: boolean;
  selectedCategory: Category | 'All';
  isAdmin: boolean;
  collectionConfigJson?: string;
  onSelectCategory: (cat: Category | 'All') => void;
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onEditProduct: (product: Product) => void;
  onOpenAddProduct?: (category?: Category) => void;
}

type SortKey = 'featured' | 'price_asc' | 'price_desc' | 'rating';

function sortProducts(list: Product[], sortBy: SortKey): Product[] {
  const sorted = [...list];
  if (sortBy === 'price_asc') sorted.sort((a, b) => a.price - b.price);
  else if (sortBy === 'price_desc') sorted.sort((a, b) => b.price - a.price);
  else if (sortBy === 'rating') sorted.sort((a, b) => b.rating - a.rating);
  else sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
  return sorted;
}

export function CatalogSection({
  products,
  loading,
  selectedCategory,
  isAdmin,
  collectionConfigJson,
  onSelectCategory,
  onViewProduct,
  onAddToCart,
  onBuyNow,
  onEditProduct,
  onOpenAddProduct,
}: CatalogSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [expressOnly, setExpressOnly] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);
  const { resolve } = useMedia();

  const resolvedCollections = useMemo(
    () => resolveCollections(collectionConfigJson),
    [collectionConfigJson]
  );

  const visibleCollections = useMemo(
    () => resolvedCollections.filter((c) => c.visible),
    [resolvedCollections]
  );

  const activeProducts = useMemo(
    () => products.filter((item) => item.active),
    [products]
  );

  // Any live products whose category is NOT covered by the 6 primary collections or their aliases
  const extraCategories = useMemo(() => {
    const covered = new Set<Category>();
    for (const meta of resolvedCollections) {
      covered.add(meta.category);
      meta.aliases.forEach((a) => covered.add(a));
    }
    const found: Category[] = [];
    for (const item of activeProducts) {
      if (!covered.has(item.category) && !found.includes(item.category)) {
        found.push(item.category);
      }
    }
    return found;
  }, [activeProducts, resolvedCollections]);

  const filterBarCategories = useMemo<readonly (Category | 'All')[]>(
    () => ['All', ...visibleCollections.map((c) => c.category), ...extraCategories],
    [visibleCollections, extraCategories]
  );

  const isSectionedOverview =
    selectedCategory === 'All' &&
    searchQuery.trim() === '' &&
    !expressOnly;

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = activeProducts.filter((item) => {
      if (!matchesCollection(item.category, selectedCategory)) {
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

    return sortProducts(filtered, sortBy);
  }, [activeProducts, selectedCategory, searchQuery, sortBy, expressOnly]);

  const selectedCollectionMeta = useMemo(
    () =>
      selectedCategory === 'All'
        ? null
        : resolvedCollections.find((m) => m.category === selectedCategory) ?? null,
    [selectedCategory, resolvedCollections]
  );

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    if (product.stock <= 0) return;
    onAddToCart(product);
    setAddedId(product.id);
    window.setTimeout(() => {
      setAddedId((curr) => (curr === product.id ? null : curr));
    }, 900);
  };

  const renderProductCard = (product: Product) => {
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

        <div className="p-4 sm:p-5 flex-1 flex flex-col">
          <div className="flex items-center justify-between gap-2 text-xs text-ink-muted mb-1.5">
            <span className="uppercase tracking-wide truncate">
              {product.brand} · {product.category}
            </span>
            <span className="inline-flex items-center gap-1 shrink-0 font-mono-num text-ink">
              <Star className="w-3 h-3 fill-ink text-ink" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <h3 className="text-[15px] sm:text-[16px] font-semibold text-ink leading-snug mb-2 line-clamp-2 group-hover:text-emerald-brand transition-colors">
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

            {/* Dual CTA Row */}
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
  };

  return (
    <section
      id="catalog"
      className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14"
    >
      {/* Shop by Collection Visual Strip (Shopify-style) */}
      {isSectionedOverview && !loading && (
        <div className="mb-12">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase text-emerald-brand mb-1">
                Browse Departments
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                Shop by collection
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {visibleCollections.map((col) => {
              const count = activeProducts.filter((p) =>
                matchesCollection(p.category, col.category)
              ).length;
              return (
                <button
                  key={col.category}
                  type="button"
                  onClick={() => {
                    onSelectCategory(col.category);
                    const el = document.getElementById('catalog');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="group text-left bg-surface border border-border-hairline rounded-xl overflow-hidden hover:border-ink transition-colors cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full bg-stone overflow-hidden">
                    <img
                      src={resolve(col.bannerUrl, DEFAULT_HERO_BANNER_URL)}
                      alt={col.bannerAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-semibold text-ink group-hover:text-emerald-brand transition-colors truncate">
                      {col.label}
                    </p>
                    <p className="text-xs text-ink-muted tabular-nums mt-0.5">
                      {count} {count === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Search / Sort / Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          {selectedCategory !== 'All' && (
            <button
              type="button"
              onClick={() => onSelectCategory('All')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All collections
            </button>
          )}
          <p className="text-xs font-semibold tracking-wider uppercase text-emerald-brand mb-1">
            {selectedCategory === 'All' ? 'Store Catalog' : 'Collection'}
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

      {/* Collection Tabs + Express Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border-hairline mb-8">
        <div
          className="flex items-center gap-1 p-1 bg-stone rounded-lg overflow-x-auto no-scrollbar"
          role="tablist"
          aria-label="Filter by collection"
        >
          {filterBarCategories.map((cat) => {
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

      {/* Dedicated Collection Banner Header when viewing a single collection */}
      {selectedCollectionMeta && (
        <div className="relative w-full aspect-[16/7] sm:aspect-[21/6] rounded-2xl overflow-hidden bg-ink border border-border-hairline mb-8">
          <img
            src={resolve(selectedCollectionMeta.bannerUrl, DEFAULT_HERO_BANNER_URL)}
            alt={selectedCollectionMeta.bannerAlt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent flex flex-col justify-center p-6 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/80 mb-1">
              {selectedCollectionMeta.label} Collection
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white max-w-[24ch]">
              {selectedCollectionMeta.label}
            </h3>
            <p className="text-xs sm:text-sm text-white/85 max-w-[44ch] mt-1.5">
              {selectedCollectionMeta.tagline}
            </p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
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
      ) : isSectionedOverview ? (
        /* Separate Dedicated Section for Every Collection */
        <div className="space-y-14">
          {visibleCollections.map((col) => {
            const sectionId = `collection-${col.category
              .toLowerCase()
              .replace(/[^a-z0-9]/g, '-')}`;
            const sectionItems = sortProducts(
              activeProducts.filter((p) =>
                matchesCollection(p.category, col.category)
              ),
              sortBy
            );

            return (
              <div key={col.category} id={sectionId} className="scroll-mt-32">
                {/* Collection Banner Strip */}
                <div className="relative w-full h-36 sm:h-44 rounded-xl overflow-hidden bg-ink border border-border-hairline mb-5">
                  <img
                    src={resolve(col.bannerUrl, DEFAULT_HERO_BANNER_URL)}
                    alt={col.bannerAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center opacity-75"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-transparent flex items-center justify-between gap-4 px-5 sm:px-8">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-white/80 mb-1">
                        {sectionItems.length}{' '}
                        {sectionItems.length === 1 ? 'Product' : 'Products'}
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-white truncate">
                        {col.label}
                      </h3>
                      <p className="text-xs sm:text-sm text-white/80 mt-0.5 line-clamp-1 max-w-[46ch]">
                        {col.tagline}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCategory(col.category);
                        const el = document.getElementById('catalog');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-white text-ink rounded-lg hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      View all
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Collection Product Grid or Compact Empty State */}
                {sectionItems.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
                    {sectionItems.map(renderProductCard)}
                  </div>
                ) : (
                  <div className="bg-surface border border-border-hairline rounded-xl px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-sm text-ink-muted">
                      New <span className="font-semibold text-ink">{col.label}</span> items are coming soon.
                    </p>
                    {isAdmin && onOpenAddProduct && (
                      <button
                        type="button"
                        onClick={() => onOpenAddProduct(col.category)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-ink text-white rounded-lg hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add {col.label} product
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Preserve any live products in extra categories (Electronics, Fashion, Home) */}
          {extraCategories.map((extraCat) => {
            const extraItems = sortProducts(
              activeProducts.filter((p) => p.category === extraCat),
              sortBy
            );
            if (extraItems.length === 0) return null;
            return (
              <div key={extraCat} className="scroll-mt-32">
                <div className="flex items-end justify-between gap-4 pb-3 border-b border-border-hairline mb-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-brand">
                      More Items
                    </p>
                    <h3 className="font-display text-2xl font-bold text-ink">
                      {extraCat}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(extraCat)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:text-emerald-brand cursor-pointer"
                  >
                    View all
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
                  {extraItems.map(renderProductCard)}
                </div>
              </div>
            );
          })}
        </div>
      ) : visibleProducts.length === 0 ? (
        <div className="bg-surface border border-border-hairline rounded-xl p-12 text-center">
          <p className="font-display text-xl font-bold text-ink mb-2">
            No matching products
          </p>
          <p className="text-sm text-ink-muted mb-6">
            {isAdmin
              ? 'Add products to this collection from cPanel anytime.'
              : 'Try clearing your search or choosing another collection.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onSelectCategory('All');
                setExpressOnly(false);
              }}
              className="px-5 py-2.5 text-sm font-semibold bg-emerald-brand text-white rounded-lg hover:bg-emerald-brand-hover transition-colors cursor-pointer"
            >
              Show all collections
            </button>
            {isAdmin && onOpenAddProduct && selectedCategory !== 'All' && (
              <button
                type="button"
                onClick={() => onOpenAddProduct(selectedCategory)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold bg-surface border border-border-hairline text-ink rounded-lg hover:border-ink transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add {selectedCategory} product
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {visibleProducts.map(renderProductCard)}
        </div>
      )}
    </section>
  );
}
