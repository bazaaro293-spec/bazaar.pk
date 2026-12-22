import {
  BRAND_LOGO_URL,
  buildWhatsAppUrl,
  STOREFRONT_COLLECTIONS,
  type AppView,
  type Category,
  type StoreSettings,
} from '../types';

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

  const waUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    'Assalam-o-Alaikum! I have a question about bazaar.pk.'
  );

  return (
    <footer className="bg-ink text-white border-t border-neutral-800">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-2">
            <div className="inline-flex items-center gap-2.5 mb-3">
              <img
                src={BRAND_LOGO_URL}
                alt="bazaar.pk logo"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-md object-cover border border-neutral-700 shrink-0"
              />
              <p className="font-display text-2xl font-bold tracking-tight text-white">
                bazaar.pk
              </p>
            </div>
            <p className="text-sm text-neutral-300 max-w-[42ch] leading-relaxed mb-5">
              Modern online store delivering verified kitchenware, perfumes,
              jewelry, clothes hangers, t-shirts, and beauty essentials across
              Pakistan.
            </p>
            <p className="text-xs text-neutral-400 tracking-wide">
              Cash on Delivery · EasyPaisa · JazzCash · Debit / Credit Card
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
              Collections
            </p>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              {STOREFRONT_COLLECTIONS.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => goCategory(cat)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {cat}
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

        <div className="mt-12 pt-6 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-400">
          <span>© 2026 bazaar.pk. All rights reserved.</span>
          <span>Karachi · Lahore · Islamabad · Nationwide</span>
        </div>
      </div>
    </footer>
  );
}
