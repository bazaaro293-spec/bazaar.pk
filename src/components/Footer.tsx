import { buildWhatsAppUrl, type AppView, type Category, type StoreSettings } from '../types';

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
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const waUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    'Assalam-o-Alaikum! I have a question about bazaar.pk.'
  );

  return (
    <footer className="border-t border-border-hairline bg-surface mt-12">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-2">
            <p className="font-display text-lg font-bold tracking-tight text-ink mb-2">
              bazaar.pk
            </p>
            <p className="text-sm text-ink-muted max-w-[40ch] leading-relaxed">
              Modern online marketplace delivering verified electronics, watches,
              fragrance, kitchenware, apparel, and home goods nationwide across
              Pakistan.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-ink uppercase tracking-wide mb-3">
              Departments
            </p>
            <ul className="space-y-2 text-sm text-ink-muted">
              {(['Electronics', 'Watches', 'Fragrance', 'Kitchen', 'Fashion', 'Home'] as Category[]).map(
                (cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => goCategory(cat)}
                      className="hover:text-ink transition-colors cursor-pointer"
                    >
                      {cat}
                    </button>
                  </li>
                )
              )}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-ink uppercase tracking-wide mb-3">
              Customer Care
            </p>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('blog')}
                  className="hover:text-ink transition-colors cursor-pointer"
                >
                  Buying Guides &amp; Blog
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('orders')}
                  className="hover:text-ink transition-colors cursor-pointer"
                >
                  Track an order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('returns')}
                  className="hover:text-ink transition-colors cursor-pointer"
                >
                  Return &amp; Refund Policy
                </button>
              </li>
              {waUrl && (
                <li>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-brand font-medium hover:underline"
                  >
                    WhatsApp Support
                  </a>
                </li>
              )}
              {storeSettings.supportPhone && (
                <li className="font-mono-num text-xs text-ink">
                  <a
                    href={`tel:${storeSettings.supportPhone.replace(/\s+/g, '')}`}
                    className="hover:underline"
                  >
                    {storeSettings.supportPhone}
                  </a>
                </li>
              )}
              <li>
                <a
                  href={`mailto:${storeSettings.supportEmail || 'support@bazaar.pk'}`}
                  className="hover:text-ink transition-colors"
                >
                  {storeSettings.supportEmail || 'support@bazaar.pk'}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border-hairline flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <span>© 2026 bazaar.pk. All rights reserved.</span>
          <span>Karachi · Lahore · Islamabad · Nationwide</span>
        </div>
      </div>
    </footer>
  );
}
