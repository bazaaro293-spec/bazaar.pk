import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Package, ShoppingBag } from 'lucide-react';
import {
  formatDate,
  formatPKR,
  getDeliveryLabel,
  getPaymentLabel,
  type Order,
} from '../types';
import { getAuthErrorMessage } from '../lib/firebase';
import { cancelMyOrder, fetchMyOrders } from '../lib/storeService';

interface OrdersViewProps {
  user: User | null;
  onSignIn: () => Promise<void>;
  onShopNow: () => void;
}

const STATUS_STYLE: Record<string, string> = {
  Pending: 'text-amber-700',
  Confirmed: 'text-sky-700',
  Shipped: 'text-indigo-700',
  Delivered: 'text-emerald-brand',
  Cancelled: 'text-red-700',
};

export function OrdersView({ user, onSignIn, onShopNow }: OrdersViewProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    fetchMyOrders(user.uid)
      .then((rows) => {
        if (active) setOrders(rows);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? 'Unable to load your orders right now.' : null
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const handleCancel = async (orderId: string) => {
    setCancellingId(orderId);
    setError(null);
    try {
      await cancelMyOrder(orderId);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'Cancelled' } : o))
      );
      setConfirmCancelId(null);
    } catch {
      setError('Could not cancel this order. It may already be confirmed.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <main className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-[65vh]">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            My orders
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Track deliveries, courier numbers, and payment status.
          </p>
        </div>
        <button
          type="button"
          onClick={onShopNow}
          className="text-sm font-medium text-emerald-brand hover:underline underline-offset-4 cursor-pointer self-start sm:self-auto"
        >
          Back to catalog
        </button>
      </div>

      {!user ? (
        <div className="bg-surface border border-border-hairline rounded-lg p-12 text-center">
          <Package className="w-10 h-10 text-ink-muted/60 mx-auto mb-4" strokeWidth={1.5} />
          <h2 className="font-display text-xl font-semibold text-ink mb-2">
            Sign in to view your orders
          </h2>
          <p className="text-sm text-ink-muted max-w-md mx-auto mb-6">
            Your order history and delivery addresses are private and tied to
            your verified Google account.
          </p>
          <button
            type="button"
            disabled={signingIn}
            onClick={async () => {
              setSigningIn(true);
              setError(null);
              try {
                await onSignIn();
              } catch (err) {
                setError(getAuthErrorMessage(err));
              } finally {
                setSigningIn(false);
              }
            }}
            className="px-6 py-2.5 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors cursor-pointer disabled:opacity-60"
          >
            {signingIn ? 'Signing in...' : 'Sign in with Google'}
          </button>
          {error && (
            <p className="mt-4 max-w-md mx-auto p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </p>
          )}
        </div>
      ) : loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-36 bg-surface border border-border-hairline rounded-lg animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="p-4 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-surface border border-border-hairline rounded-lg p-12 text-center">
          <ShoppingBag className="w-10 h-10 text-ink-muted/60 mx-auto mb-4" strokeWidth={1.5} />
          <h2 className="font-display text-xl font-semibold text-ink mb-2">
            No orders yet
          </h2>
          <p className="text-sm text-ink-muted mb-6">
            Once you check out on bazaar.pk, your receipts and live tracking
            updates appear here.
          </p>
          <button
            type="button"
            onClick={onShopNow}
            className="px-6 py-2.5 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors cursor-pointer"
          >
            Explore products
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <article
              key={order.id}
              className="bg-surface border border-border-hairline rounded-lg overflow-hidden"
            >
              <div className="px-6 py-4 bg-canvas border-b border-border-hairline flex flex-wrap items-center justify-between gap-4 text-sm">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="font-mono-num font-semibold text-ink">
                    {order.orderNumber}
                  </span>
                  <span aria-hidden="true" className="text-border-hairline">
                    ·
                  </span>
                  <span className="text-ink-muted">
                    {formatDate(order.createdAt)}
                  </span>
                  <span aria-hidden="true" className="text-border-hairline">
                    ·
                  </span>
                  <span
                    className={`font-semibold ${
                      STATUS_STYLE[order.status] ?? 'text-ink'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <span className="font-mono-num font-semibold text-ink">
                  {formatPKR(order.total)}
                </span>
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-7 space-y-2">
                  {order.items.map((item) => (
                    <div
                      key={`${order.id}-${item.productId}`}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="text-ink truncate">
                        {item.quantity} × {item.title}
                      </span>
                      <span className="font-mono-num text-ink-muted shrink-0">
                        {formatPKR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="md:col-span-5 text-xs text-ink-muted space-y-1.5 md:border-l md:border-border-hairline md:pl-6">
                  <p className="text-ink font-medium">
                    {order.shippingName} · {order.shippingCity}
                  </p>
                  <p>{order.shippingAddress}</p>
                  <p>
                    {getDeliveryLabel(order.deliveryMethod)} ·{' '}
                    {getPaymentLabel(order.paymentMethod)} ({order.paymentStatus})
                  </p>
                  {order.trackingNumber && (
                    <p className="text-ink font-medium pt-1">
                      Tracking:{' '}
                      <span className="font-mono-num">
                        {order.trackingNumber}
                      </span>
                    </p>
                  )}

                  {order.status === 'Pending' && (
                    <div className="pt-3">
                      {confirmCancelId === order.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={cancellingId === order.id}
                            onClick={() => handleCancel(order.id)}
                            className="px-3 py-1.5 text-xs font-medium bg-red-700 text-white rounded hover:bg-red-800 cursor-pointer disabled:opacity-50"
                          >
                            {cancellingId === order.id
                              ? 'Cancelling...'
                              : 'Confirm cancel'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
                          >
                            Keep order
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(order.id)}
                          className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
                        >
                          Cancel pending order
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
