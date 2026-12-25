import { MessageCircle } from 'lucide-react';
import {
  BRAND_LOGO_URL,
  buildWhatsAppUrl,
  DEFAULT_STORE_SETTINGS,
  resolveCollections,
  type AppView,
  type Category,
  type StoreSettings,
} from '../types';
import { useMedia } from '../lib/MediaContext';

interface FooterProps {
  storeSettings: StoreSettings;
  onNavigate: (view: AppView) => void;
  onSelectCategory: (cat: Category | 'All') => void;
}

export function Footer({
  storeSettings,
  onNavigate,
  onSelectCategory,
}: FooterProps) {
  const goCategory = (cat: Category | 'All') => {
    onNavigate('store');
    onSelectCategory(cat);
    window.setTimeout(() => {
      const el = document.getElementById('catalog');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 30);
  };

  const { resolve } = useMedia();
  const displayName = storeSettings.storeName?.trim() || 'bazaar.pk';
  const resolvedLogo = resolve(storeSettings.storeLogoUrl, BRAND_LOGO_URL);
  const waUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    `Assalam-o-Alaikum! I have a question about ${displayName}.`
  );
  const visibleCollections = resolveCollections(
    storeSettings.collectionConfigJson
  ).filter((c) => c.visible);
  const footerDesc =
    storeSettings.footerDescription?.trim() ||
    DEFAULT_STORE_SETTINGS.footerDescription;
  const footerPayments =
    storeSettings.footerPaymentsLine?.trim() ||
    DEFAULT_STORE_SETTINGS.footerPaymentsLine;
  const footerLocation =
    storeSettings.footerLocationLine?.trim() ||
    DEFAULT_STORE_SETTINGS.footerLocationLine;
  const waTitle =
    storeSettings.whatsappCtaTitle?.trim() ||
    DEFAULT_STORE_SETTINGS.whatsappCtaTitle;
  const waSubtitle =
    storeSettings.whatsappCtaSubtitle?.trim() ||
    DEFAULT_STORE_SETTINGS.whatsappCtaSubtitle;

  return (
    <footer className="bg-ink text-white border-t border-neutral-800">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-2">
            <div className="inline-flex items-center gap-2.5 mb-3">
              <img
                src={resolvedLogo}
                alt={`${displayName} logo`}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-md object-cover border border-neutral-700 shrink-0"
              />
              <p className="font-display text-2xl font-bold tracking-tight text-white">
                {displayName}
              </p>
            </div>
            <p className="text-sm text-neutral-300 max-w-[42ch] leading-relaxed mb-5">
              {footerDesc}
            </p>
            <p className="text-xs text-neutral-400 tracking-wide">
              {footerPayments}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
              Collections
            </p>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              {visibleCollections.map((col) => (
                <li key={col.category}>
                  <button
                    type="button"
                    onClick={() => goCategory(col.category)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {col.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
              Pages &amp; Support
            </p>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('policy')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Privacy &amp; Store Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('returns')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Return &amp; Refund Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('blog')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Buying Guides &amp; Blog
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('orders')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Track an order
                </button>
              </li>
              {waUrl && (
                <li>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white font-semibold underline underline-offset-4 hover:text-neutral-200"
                  >
                    WhatsApp ({storeSettings.whatsappNumber})
                  </a>
                </li>
              )}
              {storeSettings.supportPhone && (
                <li className="font-mono-num text-xs text-neutral-200">
                  <a
                    href={`tel:${storeSettings.supportPhone.replace(/\s+/g, '')}`}
                    className="hover:text-white transition-colors"
                  >
                    {storeSettings.supportPhone}
                  </a>
                </li>
              )}
              <li>
                <a
                  href={`mailto:${storeSettings.supportEmail || 'support@bazaar.pk'}`}
                  className="hover:text-white transition-colors"
                >
                  {storeSettings.supportEmail || 'support@bazaar.pk'}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* End-of-Website WhatsApp Business CTA Strip */}
        {waUrl && (
          <div className="mt-12 p-5 sm:p-6 rounded-xl bg-white/5 border border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm sm:text-base font-semibold text-white">
                {waTitle}
              </p>
              <p className="text-xs text-neutral-300 mt-1">
                {waSubtitle} —{' '}
                <span className="font-mono-num text-white">
                  {storeSettings.whatsappNumber}
                </span>
              </p>
            </div>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#25D366] text-[#072613] text-sm font-bold hover:bg-[#1fb858] transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              Chat on WhatsApp ({storeSettings.whatsappNumber})
            </a>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-400">
          <span>© 2026 {displayName}. All rights reserved.</span>
          <span>{footerLocation}</span>
        </div>
      </div>
    </footer>
  );
}
