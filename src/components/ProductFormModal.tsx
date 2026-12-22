import { useState } from 'react';
import { X } from 'lucide-react';
import {
  CATEGORIES,
  DELIVERY_TAGS,
  MAX_LENGTHS,
  type Category,
  type DeliveryTag,
  type Product,
  type ProductInput,
} from '../types';

interface ProductFormModalProps {
  product: Product | null;
  defaultCategory?: Category;
  onClose: () => void;
  onSave: (input: ProductInput, existingId?: string) => Promise<void>;
}

const STUDIO_VISUAL_OPTIONS = [
  { value: '', label: 'Auto / Photo URL' },
  { value: 'lamp', label: 'Studio Desk Lamp Vector' },
  { value: 'earbuds', label: 'Studio Earbuds Vector' },
  { value: 'press', label: 'Studio Coffee Press Vector' },
  { value: 'vase', label: 'Studio Stoneware Vase Vector' },
  { value: 'tote', label: 'Studio Leather Tote Vector' },
];

export function ProductFormModal({
  product,
  defaultCategory,
  onClose,
  onSave,
}: ProductFormModalProps) {
  const [title, setTitle] = useState(product?.title ?? '');
  const [sku, setSku] = useState(product?.sku ?? '');
  const [brand, setBrand] = useState(product?.brand ?? '');
  const [category, setCategory] = useState<Category>(
    product?.category ?? defaultCategory ?? 'Kitchen'
  );
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [compareAtPrice, setCompareAtPrice] = useState(
    product?.compareAtPrice ? String(product.compareAtPrice) : ''
  );
  const [stock, setStock] = useState(product ? String(product.stock) : '20');
  const [deliveryTag, setDeliveryTag] = useState<DeliveryTag>(
    product?.deliveryTag ?? 'Express Same-Day'
  );
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? '');
  const [visualKey, setVisualKey] = useState(product?.visualKey ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [seoTitle, setSeoTitle] = useState(product?.seoTitle ?? '');
  const [seoDescription, setSeoDescription] = useState(
    product?.seoDescription ?? ''
  );
  const [seoKeywords, setSeoKeywords] = useState(product?.seoKeywords ?? '');
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [active, setActive] = useState(product?.active ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    const numericStock = Number(stock);
    const numericCompare = compareAtPrice.trim()
      ? Number(compareAtPrice)
      : undefined;

    if (title.trim().length < 2) {
      setError('Title must be at least 2 characters.');
      return;
    }
    if (brand.trim().length < 2) {
      setError('Brand must be at least 2 characters.');
      return;
    }
    if (sku.trim().length < 2) {
      setError('SKU must be at least 2 characters.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 1) {
      setError('Enter a valid price in PKR.');
      return;
    }
    if (!Number.isFinite(numericStock) || numericStock < 0) {
      setError('Stock cannot be negative.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Description must be at least 10 characters.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave(
        {
          title: title.trim(),
          sku: sku.trim().toUpperCase(),
          brand: brand.trim(),
          category,
          price: Math.round(numericPrice),
          compareAtPrice:
            numericCompare && numericCompare > 0
              ? Math.round(numericCompare)
              : undefined,
          stock: Math.round(numericStock),
          deliveryTag,
          imageUrl: imageUrl.trim(),
          visualKey: visualKey || undefined,
          description: description.trim(),
          featured,
          active,
          rating: product?.rating ?? 4.8,
          reviewCount: product?.reviewCount ?? 1,
          seoTitle: seoTitle.trim(),
          seoDescription: seoDescription.trim(),
          seoKeywords: seoKeywords.trim(),
        },
        product?.isPreview ? undefined : product?.id
      );
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save product.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product ? 'Edit product' : 'Add product'}
    >
      <div
        className="bg-surface border border-border-hairline rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-rise-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-surface px-6 py-4 border-b border-border-hairline flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink">
            {product ? 'Edit product' : 'Add new product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product form"
            className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-stone text-ink cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-ink-muted mb-1.5">
                Product title
              </label>
              <input
                type="text"
                required
                maxLength={MAX_LENGTHS.productTitle}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Kors Studio ANC Headphones"
                className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">
                Brand
              </label>
              <input
                type="text"
                required
                maxLength={MAX_LENGTHS.productBrand}
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Kors Audio"
                className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">
                SKU (uppercase letters, numbers, hyphens)
              </label>
              <input
                type="text"
                required
                maxLength={MAX_LENGTHS.productSku}
                value={sku}
                onChange={(e) => setSku(e.target.value.toUpperCase())}
                placeholder="BPK-EL-101"
                className="w-full h-10 px-3 text-sm font-mono-num bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none cursor-pointer"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">
                Fastest delivery tier
              </label>
              <select
                value={deliveryTag}
                onChange={(e) => setDeliveryTag(e.target.value as DeliveryTag)}
                className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none cursor-pointer"
              >
                {DELIVERY_TAGS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">
                Price (PKR)
              </label>
              <input
                type="number"
                required
                min={1}
                step={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="18500"
                className="w-full h-10 px-3 text-sm font-mono-num bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">
                Compare-at price (PKR, optional)
              </label>
              <input
                type="number"
                min={0}
                step={1}
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="22000"
                className="w-full h-10 px-3 text-sm font-mono-num bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">
                Inventory stock
              </label>
              <input
                type="number"
                required
                min={0}
                step={1}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full h-10 px-3 text-sm font-mono-num bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">
                Fallback studio visual
              </label>
              <select
                value={visualKey}
                onChange={(e) => setVisualKey(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none cursor-pointer"
              >
                {STUDIO_VISUAL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-ink-muted mb-1.5">
                Image URL (optional — leave blank to use studio visual)
              </label>
              <input
                type="text"
                maxLength={MAX_LENGTHS.imageUrl}
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/src/assets/images/product_headphones_..."
                className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-ink-muted mb-1.5">
                Description
              </label>
              <textarea
                rows={4}
                required
                maxLength={MAX_LENGTHS.productDescription}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write product specifications, materials, and warranty details..."
                className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none resize-y"
              />
            </div>

            {/* Product SEO Section */}
            <div className="sm:col-span-2 pt-4 border-t border-border-hairline space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink">
                  Search Engine Optimization (SEO)
                </p>
                <p className="text-xs text-ink-muted mt-0.5">
                  Optional. Customize how this product appears on Google. Leave
                  blank for automatic SEO.
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1.5">
                  SEO Meta Title ({seoTitle.length}/60 recommended)
                </label>
                <input
                  type="text"
                  maxLength={MAX_LENGTHS.seoTitle}
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="e.g. Buy Wireless ANC Headphones in Pakistan | bazaar.pk"
                  className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1.5">
                  SEO Meta Description ({seoDescription.length}/160 recommended)
                </label>
                <textarea
                  rows={2}
                  maxLength={MAX_LENGTHS.seoDescription}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder="Concise summary with price, delivery speed, and Cash on Delivery..."
                  className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none resize-y"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1.5">
                  SEO Keywords (comma-separated)
                </label>
                <input
                  type="text"
                  maxLength={MAX_LENGTHS.seoKeywords}
                  value={seoKeywords}
                  onChange={(e) => setSeoKeywords(e.target.value)}
                  placeholder="headphones Pakistan, wireless ANC, bazaar.pk"
                  className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                />
              </div>
            </div>

            <div className="sm:col-span-2 flex flex-wrap gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="w-4 h-4 accent-[#0a0a0a]"
                />
                Visible on storefront
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#0a0a0a]"
                />
                Featured item
              </label>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="pt-4 border-t border-border-hairline flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-ink-muted hover:text-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors disabled:opacity-50 cursor-pointer"
            >
              {saving
                ? 'Saving...'
                : product
                ? 'Save changes'
                : 'Create product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
