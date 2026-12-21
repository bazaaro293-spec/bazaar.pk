import { useState } from 'react';
import {
  MessageCircle,
  Minus,
  Pencil,
  Plus,
  ShieldCheck,
  Star,
  Truck,
  X,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  DELIVERY_OPTIONS,
  formatPKR,
  type Product,
} from '../types';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product;
  whatsappNumber?: string;
  isAdmin?: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  onEditProduct?: (product: Product) => void;
}

export function ProductDetailModal({
  product,
  whatsappNumber,
  isAdmin,
  onClose,
  onAddToCart,
  onBuyNow,
  onEditProduct,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const isOutOfStock = product.stock <= 0;
  const maxQty = Math.max(1, Math.min(20, product.stock));
  const hasDiscount =
    typeof product.compareAtPrice === 'number' &&
    product.compareAtPrice > product.price;
  const savings = hasDiscount ? product.compareAtPrice! - product.price : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 sm:p-6 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.title}
    >
      <div
        className="bg-surface border border-border-hairline rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-rise-up relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 z-10 w-10 h-10 flex items-center justify-center rounded-md bg-surface/90 border border-border-hairline text-ink hover:bg-stone transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left: Product Image */}
          <div className="md:col-span-6 bg-stone aspect-[4/3] md:aspect-auto md:min-h-[460px]">
            <ProductVisual
              src={product.imageUrl}
              alt={product.title}
              visualKey={product.visualKey}
            />
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col">
            <div className="flex items-center gap-2 text-xs text-ink-muted uppercase tracking-wide mb-2">
              <span>{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{product.sku}</span>
            </div>

            <h2 className="font-display text-2xl sm:text-[26px] font-bold text-ink leading-tight mb-3 text-balance">
              {product.title}
            </h2>

            <div className="flex items-center gap-2 text-xs text-ink-muted mb-5">
              <Star className="w-3.5 h-3.5 fill-ink text-ink" />
              <span className="font-medium text-ink tabular-nums">
                {product.rating.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {product.reviewCount} reviews
              </span>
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
                  : `${product.stock} in stock`}
              </span>
            </div>

            <div className="flex items-baseline gap-3 pb-5 border-b border-border-hairline mb-5">
              <span className="font-mono-num text-2xl font-semibold text-ink">
                {formatPKR(product.price)}
              </span>
              {hasDiscount && (
                <>
                  <span className="font-mono-num text-sm text-ink-muted line-through">
                    {formatPKR(product.compareAtPrice!)}
                  </span>
                  <span className="text-xs font-medium text-emerald-brand">
                    Save {formatPKR(savings)}
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-ink-muted leading-relaxed mb-6">
              {product.description}
            </p>

            {/* Quantity & Actions */}
            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-ink-muted w-16">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-border-hairline rounded-md bg-canvas">
                  <button
                    type="button"
                    disabled={isOutOfStock || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-10 flex items-center justify-center text-ink hover:bg-stone disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-mono-num font-medium">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={isOutOfStock || quantity >= maxQty}
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-10 flex items-center justify-center text-ink hover:bg-stone disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => {
                    onAddToCart(product, quantity);
                    onClose();
                  }}
                  className="h-11 px-4 text-sm font-medium bg-surface border border-ink text-ink rounded-md hover:bg-stone transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                >
                  Add to bag
                </button>
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => {
                    onBuyNow(product, quantity);
                    onClose();
                  }}
                  className="h-11 px-4 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                >
                  Buy now
                </button>
              </div>

              {whatsappNumber &&
                (() => {
                  const waUrl = buildWhatsAppUrl(
                    whatsappNumber,
                    `Assalam-o-Alaikum! I want to order from bazaar.pk:\n• ${product.title} (${product.sku})\n• Qty: ${quantity}\n• Total: ${formatPKR(product.price * quantity)}`
                  );
                  if (!waUrl) return null;
                  return (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-10 w-full inline-flex items-center justify-center gap-2 text-xs font-medium text-emerald-brand bg-emerald-soft rounded-md hover:bg-emerald-brand hover:text-white transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Order via WhatsApp
                    </a>
                  );
                })()}

              {isAdmin && onEditProduct && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEditProduct(product);
                  }}
                  className="h-9 w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-ink-muted hover:text-emerald-brand border border-border-hairline rounded-md hover:border-emerald-brand transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit this product in Admin
                </button>
              )}
            </div>

            {/* Delivery Options Breakdown */}
            <div className="pt-5 border-t border-border-hairline space-y-2.5 text-xs text-ink-muted mt-auto">
              <div className="flex items-center gap-2 text-ink font-medium mb-1">
                <Truck className="w-4 h-4 text-emerald-brand" />
                <span>Fast delivery options across Pakistan</span>
              </div>
              {DELIVERY_OPTIONS.map((opt) => (
                <div
                  key={opt.id}
                  className="flex items-center justify-between gap-2"
                >
                  <span>
                    {opt.label} · {opt.eta}
                  </span>
                  <span className="font-mono-num text-ink whitespace-nowrap">
                    {opt.id === 'standard'
                      ? 'Free / Rs. 150'
                      : formatPKR(opt.fee)}
                  </span>
                </div>
              ))}
              <div className="flex items-center gap-2 pt-2 text-ink-muted">
                <ShieldCheck className="w-4 h-4 text-emerald-brand shrink-0" />
                <span>Cash on Delivery &amp; 7-day easy returns included.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
