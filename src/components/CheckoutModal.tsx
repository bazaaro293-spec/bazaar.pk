import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Lock,
  MessageCircle,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  calculateDeliveryFee,
  DELIVERY_OPTIONS,
  formatPKR,
  getDeliveryLabel,
  getPaymentLabel,
  MAX_LENGTHS,
  PAKISTAN_CITIES,
  PATTERNS,
  PAYMENT_OPTIONS,
  type CartItem,
  type DeliveryMethod,
  type Order,
  type PaymentMethod,
  type UserProfile,
} from '../types';
import {
  fetchUserProfile,
  placeOrder,
  saveUserProfile,
} from '../lib/storeService';
import { getAuthErrorMessage } from '../lib/firebase';
import { ProductVisual } from './ProductVisual';

interface CheckoutModalProps {
  open: boolean;
  items: CartItem[];
  user: User | null;
  whatsappNumber?: string;
  onClose: () => void;
  onSignIn: () => Promise<void>;
  onOrderComplete: (order: Order) => void;
  onViewOrders: () => void;
}

export function CheckoutModal({
  open,
  items,
  user,
  whatsappNumber,
  onClose,
  onSignIn,
  onOrderComplete,
  onViewOrders,
}: CheckoutModalProps) {
  const [shippingName, setShippingName] = useState('');
  const [shippingPhone, setShippingPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState<string>('Karachi');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [saveAddress, setSaveAddress] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [whatsAppSent, setWhatsAppSent] = useState(false);

  useEffect(() => {
    if (!open || !user) return;
    let active = true;
    setShippingName((prev) => prev || user.displayName || '');
    fetchUserProfile(user.uid)
      .then((profile: UserProfile | null) => {
        if (!active || !profile) return;
        if (profile.displayName) setShippingName(profile.displayName);
        if (profile.phone) setShippingPhone(profile.phone);
        if (profile.defaultAddress) setShippingAddress(profile.defaultAddress);
        if (profile.defaultCity) setShippingCity(profile.defaultCity);
        if (profile.postalCode) setPostalCode(profile.postalCode);
      })
      .catch(() => {
        // Profile optional on checkout
      });
    return () => {
      active = false;
    };
  }, [open, user]);

  useEffect(() => {
    if (!open) {
      setError(null);
      setConfirmedOrder(null);
      setWhatsAppSent(false);
    }
  }, [open]);

  if (!open) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const deliveryFee = calculateDeliveryFee(deliveryMethod, subtotal);
  const total = subtotal + deliveryFee;

  const handleSignIn = async () => {
    setSigningIn(true);
    setError(null);
    try {
      await onSignIn();
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSigningIn(false);
    }
  };

  const validateShippingFields = (): {
    name: string;
    phone: string;
    address: string;
    city: string;
  } | null => {
    const name = shippingName.trim();
    const phone = shippingPhone.trim();
    const address = shippingAddress.trim();
    const city = shippingCity.trim();

    if (name.length < 2) {
      setError('Please enter recipient full name.');
      return null;
    }
    if (phone.length < 7 || !PATTERNS.phone.test(phone)) {
      setError('Enter a valid Pakistan phone number (e.g. 0300 1234567).');
      return null;
    }
    if (address.length < 6) {
      setError('Please enter a complete street address and area.');
      return null;
    }
    if (city.length < 2) {
      setError('Please select a delivery city.');
      return null;
    }
    return { name, phone, address, city };
  };

  const buildDraftWhatsAppUrl = (): string | null => {
    if (!whatsappNumber) return null;
    const itemLines = items
      .map(
        ({ product, quantity }) =>
          `• ${quantity}x ${product.title} (${formatPKR(product.price * quantity)})`
      )
      .join('\n');
    const noteLine = notes.trim() ? `\nNotes: ${notes.trim()}` : '';
    const postalLine = postalCode.trim()
      ? `\nPostal Code: ${postalCode.trim()}`
      : '';
    const message = `Assalam-o-Alaikum! I want to place an order on bazaar.pk:\nName: ${shippingName.trim()}\nPhone: ${shippingPhone.trim()}\nCity: ${shippingCity.trim()}\nAddress: ${shippingAddress.trim()}${postalLine}\nDelivery: ${getDeliveryLabel(deliveryMethod)} (${deliveryFee === 0 ? 'Free' : formatPKR(deliveryFee)})\nPayment: ${getPaymentLabel(paymentMethod)}${noteLine}\n\nItems:\n${itemLines}\n\nSubtotal: ${formatPKR(subtotal)}\nTotal: ${formatPKR(total)}`;
    return buildWhatsAppUrl(whatsappNumber, message);
  };

  const draftWhatsAppUrl = buildDraftWhatsAppUrl();

  const handleWhatsAppClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!draftWhatsAppUrl) {
      e.preventDefault();
      setError(
        'WhatsApp ordering is not configured yet. Please add a WhatsApp number in Admin → Settings.'
      );
      return;
    }
    const valid = validateShippingFields();
    if (!valid) {
      e.preventDefault();
      return;
    }
    setError(null);
    setWhatsAppSent(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError(
        draftWhatsAppUrl
          ? 'Use "Order on WhatsApp" below to order without signing in, or sign in with Google.'
          : 'Please sign in with Google to place your order.'
      );
      return;
    }

    const valid = validateShippingFields();
    if (!valid) return;
    const { name, phone, address, city } = valid;

    setSubmitting(true);
    setError(null);
    try {
      const order = await placeOrder({
        items,
        shippingName: name,
        shippingPhone: phone,
        shippingAddress: address,
        shippingCity: city,
        postalCode: postalCode.trim(),
        deliveryMethod,
        paymentMethod,
        notes: notes.trim(),
      });

      if (saveAddress && user.email) {
        saveUserProfile(user.uid, user.email, {
          displayName: name,
          phone,
          defaultAddress: address,
          defaultCity: city,
          postalCode: postalCode.trim(),
        }).catch(() => {
          // Non-blocking profile save
        });
      }

      setConfirmedOrder(order);
      onOrderComplete(order);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message.includes('permission')
            ? 'Your account could not verify this order. Please sign out and back in with a verified Google account.'
            : err.message
          : 'Unable to place order right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Secure checkout"
    >
      <div
        className="bg-surface border border-border-hairline rounded-lg w-full max-w-5xl max-h-[92vh] overflow-y-auto animate-rise-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="sticky top-0 z-10 bg-surface px-6 py-4 border-b border-border-hairline flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-emerald-brand" />
            <h2 className="font-display text-lg font-bold text-ink">
              {confirmedOrder ? 'Order confirmed' : 'Secure checkout'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-stone text-ink cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Confirmed Receipt */}
        {confirmedOrder ? (
          <div className="p-6 sm:p-10 max-w-2xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-brand shrink-0" />
              <div>
                <h3 className="font-display text-2xl font-bold text-ink">
                  Order {confirmedOrder.orderNumber} confirmed
                </h3>
                <p className="text-sm text-ink-muted">
                  Preparing your shipment for {confirmedOrder.shippingCity}.
                </p>
              </div>
            </div>

            <div className="mt-6 border border-border-hairline rounded-lg divide-y divide-border-hairline bg-canvas">
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-ink-muted mb-1">Delivering to</p>
                  <p className="font-medium text-ink">
                    {confirmedOrder.shippingName}
                  </p>
                  <p className="text-ink-muted">
                    {confirmedOrder.shippingAddress}, {confirmedOrder.shippingCity}
                  </p>
                  <p className="font-mono-num text-xs text-ink-muted mt-0.5">
                    {confirmedOrder.shippingPhone}
                  </p>
                </div>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-ink-muted">Delivery option</p>
                    <p className="font-medium text-ink">
                      {getDeliveryLabel(confirmedOrder.deliveryMethod)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-muted">Payment</p>
                    <p className="font-medium text-ink">
                      {getPaymentLabel(confirmedOrder.paymentMethod)} ·{' '}
                      {confirmedOrder.paymentStatus}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-2 text-sm">
                {confirmedOrder.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between gap-4"
                  >
                    <span className="text-ink truncate">
                      {item.quantity} × {item.title}
                    </span>
                    <span className="font-mono-num text-ink shrink-0">
                      {formatPKR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-5 space-y-1.5 text-sm">
                <div className="flex justify-between text-ink-muted">
                  <span>Subtotal</span>
                  <span className="font-mono-num">
                    {formatPKR(confirmedOrder.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-ink-muted">
                  <span>Delivery fee</span>
                  <span className="font-mono-num">
                    {confirmedOrder.deliveryFee === 0
                      ? 'Free'
                      : formatPKR(confirmedOrder.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold text-ink pt-2 border-t border-border-hairline">
                  <span>Total</span>
                  <span className="font-mono-num">
                    {formatPKR(confirmedOrder.total)}
                  </span>
                </div>
              </div>
            </div>

            {confirmedOrder.paymentMethod !== 'cod' && (
              <p className="mt-4 text-xs text-ink-muted leading-relaxed">
                Your order is reserved with status <strong>Pending</strong>.
                Online payment verification is handled after dispatch
                confirmation — no live card or wallet charge was made in this
                checkout.
              </p>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              {whatsappNumber &&
                (() => {
                  const lines = confirmedOrder.items
                    .map(
                      (i) =>
                        `• ${i.quantity}x ${i.title} (${formatPKR(i.price * i.quantity)})`
                    )
                    .join('\n');
                  const msg = `Assalam-o-Alaikum! New order on bazaar.pk:\nOrder #: ${confirmedOrder.orderNumber}\nName: ${confirmedOrder.shippingName}\nPhone: ${confirmedOrder.shippingPhone}\nCity: ${confirmedOrder.shippingCity}\nAddress: ${confirmedOrder.shippingAddress}\nDelivery: ${getDeliveryLabel(confirmedOrder.deliveryMethod)}\nPayment: ${getPaymentLabel(confirmedOrder.paymentMethod)}\n\nItems:\n${lines}\n\nTotal: ${formatPKR(confirmedOrder.total)}`;
                  const waUrl = buildWhatsAppUrl(whatsappNumber, msg);
                  if (!waUrl) return null;
                  return (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Send order on WhatsApp
                    </a>
                  );
                })()}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewOrders();
                }}
                className="px-6 py-2.5 text-sm font-medium bg-surface border border-ink text-ink rounded-md hover:bg-stone transition-colors cursor-pointer"
              >
                View my orders
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 text-sm font-medium bg-surface border border-border-hairline text-ink-muted rounded-md hover:text-ink hover:bg-stone transition-colors cursor-pointer"
              >
                Continue shopping
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 lg:grid-cols-12"
          >
            {/* Left: Form */}
            <div className="lg:col-span-7 p-6 sm:p-8 space-y-8 border-b lg:border-b-0 lg:border-r border-border-hairline">
              {!user && (
                <div className="p-5 rounded-lg bg-canvas border border-border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {draftWhatsAppUrl
                        ? 'Order on WhatsApp without signing in'
                        : 'Sign in to place your order'}
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {draftWhatsAppUrl
                        ? 'Fill your delivery details below and tap Order on WhatsApp, or sign in with Google to track orders on bazaar.pk.'
                        : 'Required for secure order tracking and delivery updates.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={handleSignIn}
                    className={`px-5 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${
                      draftWhatsAppUrl
                        ? 'bg-surface border border-ink text-ink hover:bg-stone'
                        : 'bg-emerald-brand text-white hover:bg-emerald-brand-hover'
                    }`}
                  >
                    {signingIn ? 'Signing in...' : 'Sign in with Google'}
                  </button>
                </div>
              )}

              {/* Step 1: Shipping */}
              <div className="space-y-4">
                <h3 className="font-display text-base font-bold text-ink">
                  01. Delivery details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-ink-muted mb-1.5">
                      Full name
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={MAX_LENGTHS.shippingName}
                      value={shippingName}
                      onChange={(e) => setShippingName(e.target.value)}
                      placeholder="Ahmed Khan"
                      className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-muted mb-1.5">
                      Mobile number
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={MAX_LENGTHS.shippingPhone}
                      value={shippingPhone}
                      onChange={(e) => setShippingPhone(e.target.value)}
                      placeholder="0300 1234567"
                      className="w-full h-10 px-3 text-sm font-mono-num bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-muted mb-1.5">
                    Street address &amp; area
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={MAX_LENGTHS.shippingAddress}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="House 14-B, Block 6, Gulshan-e-Iqbal"
                    className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-ink-muted mb-1.5">
                      City
                    </label>
                    <select
                      value={shippingCity}
                      onChange={(e) => setShippingCity(e.target.value)}
                      className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none cursor-pointer"
                    >
                      {PAKISTAN_CITIES.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-muted mb-1.5">
                      Postal code (optional)
                    </label>
                    <input
                      type="text"
                      maxLength={MAX_LENGTHS.postalCode}
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="75300"
                      className="w-full h-10 px-3 text-sm font-mono-num bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-muted mb-1.5">
                    Delivery instructions (optional)
                  </label>
                  <input
                    type="text"
                    maxLength={MAX_LENGTHS.notes}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Call before arrival or leave with guard"
                    className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
                  />
                </div>

                {user && (
                  <label className="inline-flex items-center gap-2 text-xs text-ink-muted cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={saveAddress}
                      onChange={(e) => setSaveAddress(e.target.checked)}
                      className="w-4 h-4 accent-[#0a0a0a]"
                    />
                    Save this address for faster checkout next time
                  </label>
                )}
              </div>

              {/* Step 2: Delivery Speed */}
              <div className="space-y-3 pt-6 border-t border-border-hairline">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-emerald-brand" />
                  <h3 className="font-display text-base font-bold text-ink">
                    02. Fast delivery options
                  </h3>
                </div>
                <div className="space-y-2.5">
                  {DELIVERY_OPTIONS.map((opt) => {
                    const fee = calculateDeliveryFee(opt.id, subtotal);
                    const active = deliveryMethod === opt.id;
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-start justify-between gap-4 p-4 rounded-md border cursor-pointer transition-colors ${
                          active
                            ? 'border-emerald-brand bg-emerald-soft/60'
                            : 'border-border-hairline bg-surface hover:bg-canvas'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="deliveryMethod"
                            checked={active}
                            onChange={() => setDeliveryMethod(opt.id)}
                            className="mt-1 accent-[#0a0a0a]"
                          />
                          <div>
                            <p className="text-sm font-semibold text-ink">
                              {opt.label}{' '}
                              <span className="font-normal text-ink-muted">
                                · {opt.eta}
                              </span>
                            </p>
                            <p className="text-xs text-ink-muted mt-0.5">
                              {opt.detail}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono-num text-sm font-semibold text-ink whitespace-nowrap">
                          {fee === 0 ? 'Free' : formatPKR(fee)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Payment */}
              <div className="space-y-3 pt-6 border-t border-border-hairline">
                <h3 className="font-display text-base font-bold text-ink">
                  03. Payment method
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const active = paymentMethod === opt.id;
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-start gap-3 p-3.5 rounded-md border cursor-pointer transition-colors ${
                          active
                            ? 'border-emerald-brand bg-emerald-soft/60'
                            : 'border-border-hairline bg-surface hover:bg-canvas'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={active}
                          onChange={() => setPaymentMethod(opt.id)}
                          className="mt-1 accent-[#0a0a0a]"
                        />
                        <div>
                          <p className="text-sm font-semibold text-ink">
                            {opt.label}
                          </p>
                          <p className="text-xs text-ink-muted mt-0.5 leading-snug">
                            {opt.subtitle}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
                {paymentMethod !== 'cod' && (
                  <p className="text-xs text-ink-muted">
                    Digital payment selection reserves your order as{' '}
                    <span className="font-medium text-ink">Pending</span> for
                    payment verification; no external card gateway charge occurs
                    here.
                  </p>
                )}
              </div>
            </div>

            {/* Right: Summary */}
            <div className="lg:col-span-5 bg-canvas p-6 pb-20 sm:p-8 flex flex-col">
              <h3 className="font-display text-base font-bold text-ink mb-4">
                Order summary
              </h3>

              <div className="space-y-3 pb-5 border-b border-border-hairline max-h-64 overflow-y-auto pr-1">
                {items.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 text-sm"
                  >
                    <div className="w-12 h-12 rounded-md overflow-hidden bg-stone border border-border-hairline shrink-0">
                      <ProductVisual
                        src={product.imageUrl}
                        alt={product.title}
                        visualKey={product.visualKey}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-ink truncate">
                        {product.title}
                      </p>
                      <p className="text-xs text-ink-muted tabular-nums">
                        Qty {quantity} × {formatPKR(product.price)}
                      </p>
                    </div>
                    <span className="font-mono-num text-sm font-medium text-ink shrink-0">
                      {formatPKR(product.price * quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="py-5 space-y-2 text-sm border-b border-border-hairline">
                <div className="flex justify-between text-ink-muted">
                  <span>Subtotal</span>
                  <span className="font-mono-num text-ink">
                    {formatPKR(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-ink-muted">
                  <span>{getDeliveryLabel(deliveryMethod)}</span>
                  <span className="font-mono-num text-ink">
                    {deliveryFee === 0 ? 'Free' : formatPKR(deliveryFee)}
                  </span>
                </div>
              </div>

              <div className="py-5 flex items-baseline justify-between">
                <span className="text-sm font-semibold text-ink">Total</span>
                <span className="font-mono-num text-2xl font-bold text-ink">
                  {formatPKR(total)}
                </span>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">
                  {error}
                </div>
              )}

              {whatsAppSent && (
                <div className="mb-4 p-3 rounded-md bg-surface border border-ink text-xs text-ink space-y-2">
                  <p className="font-medium">
                    WhatsApp opened with your complete order summary. Press send
                    in WhatsApp to confirm with bazaar.pk.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onOrderComplete({
                        id: `wa-${Date.now()}`,
                        orderNumber: 'WHATSAPP',
                        userId: user?.uid ?? 'whatsapp',
                        customerEmail: user?.email ?? '',
                        shippingName: shippingName.trim(),
                        shippingPhone: shippingPhone.trim(),
                        shippingAddress: shippingAddress.trim(),
                        shippingCity: shippingCity.trim(),
                        postalCode: postalCode.trim(),
                        deliveryMethod,
                        deliveryFee,
                        paymentMethod,
                        paymentStatus:
                          paymentMethod === 'cod' ? 'Awaiting COD' : 'Pending',
                        subtotal,
                        total,
                        status: 'Pending',
                        notes: notes.trim(),
                        items: items.map(({ product, quantity }) => ({
                          productId: product.id,
                          title: product.title,
                          sku: product.sku,
                          price: product.price,
                          quantity,
                          imageUrl: product.imageUrl,
                          visualKey: product.visualKey,
                        })),
                      });
                      onClose();
                    }}
                    className="underline underline-offset-4 font-semibold hover:opacity-75 cursor-pointer"
                  >
                    I sent my order — clear bag &amp; close
                  </button>
                </div>
              )}

              {!user ? (
                <div className="space-y-2.5">
                  {draftWhatsAppUrl ? (
                    <>
                      <a
                        href={draftWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleWhatsAppClick}
                        className="w-full h-12 inline-flex items-center justify-center gap-2 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>Order on WhatsApp · {formatPKR(total)}</span>
                      </a>
                      <button
                        type="button"
                        disabled={signingIn}
                        onClick={handleSignIn}
                        className="w-full h-10 text-xs font-medium bg-surface border border-border-hairline text-ink rounded-md hover:bg-stone transition-colors disabled:opacity-60 cursor-pointer"
                      >
                        {signingIn
                          ? 'Signing in...'
                          : 'Or sign in with Google to track on website'}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={signingIn}
                      onClick={handleSignIn}
                      className="w-full h-12 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {signingIn
                        ? 'Signing in...'
                        : `Sign in with Google to order · ${formatPKR(total)}`}
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <button
                    type="submit"
                    disabled={submitting || items.length === 0}
                    className="w-full h-12 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {submitting
                      ? 'Placing secure order...'
                      : `Place order · ${formatPKR(total)}`}
                  </button>
                  {draftWhatsAppUrl && (
                    <a
                      href={draftWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleWhatsAppClick}
                      className="w-full h-10 inline-flex items-center justify-center gap-2 text-xs font-medium bg-surface border border-ink text-ink rounded-md hover:bg-stone transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Send order on WhatsApp instead</span>
                    </a>
                  )}
                </div>
              )}

              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-ink-muted">
                <ShieldCheck className="w-4 h-4 text-emerald-brand shrink-0" />
                <span>
                  {!user && draftWhatsAppUrl
                    ? 'Direct WhatsApp order — no login required'
                    : 'Encrypted order record & owner-isolated privacy'}
                </span>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
