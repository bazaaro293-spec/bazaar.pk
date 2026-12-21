import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  FREE_STANDARD_THRESHOLD,
  formatPKR,
  type CartItem,
} from '../types';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  if (!open) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const remainingForFree = Math.max(0, FREE_STANDARD_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_STANDARD_THRESHOLD) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <aside
        className="w-full max-w-md bg-surface h-full border-l border-border-hairline flex flex-col animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-border-hairline flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              Your bag
            </h2>
            <p className="text-xs text-ink-muted tabular-nums">
              {items.reduce((sum, i) => sum + i.quantity, 0)} items
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-stone text-ink cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        {items.length > 0 && (
          <div className="px-6 py-3.5 bg-canvas border-b border-border-hairline">
            <p className="text-xs text-ink-muted mb-2">
              {remainingForFree === 0 ? (
                <span className="text-emerald-brand font-medium">
                  Unlocked free Standard delivery across Pakistan
                </span>
              ) : (
                <>
                  Add{' '}
                  <span className="font-mono-num font-medium text-ink">
                    {formatPKR(remainingForFree)}
                  </span>{' '}
                  more for free Standard delivery
                </>
              )}
            </p>
            <div className="h-1.5 w-full bg-border-hairline rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-brand transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-border-hairline">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-ink-muted/50 mb-4" strokeWidth={1.5} />
              <p className="font-display text-base font-semibold text-ink mb-1">
                Your bag is empty
              </p>
              <p className="text-sm text-ink-muted max-w-[26ch] mb-6">
                Add electronics, watches, fragrance, or essentials to check out.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors cursor-pointer"
              >
                Continue shopping
              </button>
            </div>
          ) : (
            items.map(({ product, quantity }) => (
              <div key={product.id} className="py-4 flex gap-4">
                <div className="w-20 h-20 rounded-md overflow-hidden bg-stone shrink-0 border border-border-hairline">
                  <ProductVisual
                    src={product.imageUrl}
                    alt={product.title}
                    visualKey={product.visualKey}
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-medium text-ink leading-snug line-clamp-2">
                      {product.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      aria-label={`Remove ${product.title}`}
                      className="text-ink-muted hover:text-red-700 p-1 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-ink-muted mt-0.5">
                    {product.deliveryTag}
                  </p>
                  <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center border border-border-hairline rounded-md bg-canvas">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center text-ink hover:bg-stone cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-mono-num font-medium">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        disabled={quantity >= Math.min(20, product.stock || 20)}
                        onClick={() => onUpdateQty(product.id, quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center text-ink hover:bg-stone disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-mono-num text-sm font-semibold text-ink whitespace-nowrap">
                      {formatPKR(product.price * quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-border-hairline bg-canvas space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-ink-muted">
                <span>Subtotal</span>
                <span className="font-mono-num font-medium text-ink">
                  {formatPKR(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>Delivery</span>
                <span>Calculated at checkout</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="w-full h-11 px-5 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              Proceed to checkout
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
