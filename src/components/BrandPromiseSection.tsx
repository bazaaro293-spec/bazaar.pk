import { ArrowRight, BookOpen, MessageCircle, ShieldCheck } from 'lucide-react';
import {
  buildWhatsAppUrl,
  DEFAULT_STORE_SETTINGS,
  resolveCollections,
  type AppView,
  type Category,
  type SitePageContent,
  type StoreSettings,
} from '../types';

interface BrandPromiseSectionProps {
  homePage: SitePageContent;
  storeSettings: StoreSettings;
  onNavigate: (view: AppView) => void;
  onSelectCategory: (cat: Category | 'All') => void;
}

export function BrandPromiseSection({
  homePage,
  storeSettings,
  onNavigate,
  onSelectCategory,
}: BrandPromiseSectionProps) {
  const displayName = storeSettings.storeName?.trim() || 'bazaar.pk';
  const waUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    `Assalam-o-Alaikum! I need help choosing a product on ${displayName}.`
  );
  const departments = resolveCollections(storeSettings.collectionConfigJson)
    .filter((c) => c.visible)
    .map((m) => ({
      category: m.category,
      label: m.label,
      note: m.tagline,
    }));

  const kicker =
    storeSettings.brandPromiseKicker?.trim() ||
    DEFAULT_STORE_SETTINGS.brandPromiseKicker ||
    `Why shop ${displayName}`;
  const heading =
    storeSettings.brandPromiseHeading?.trim() ||
    DEFAULT_STORE_SETTINGS.brandPromiseHeading;

  const handleJumpCategory = (category: Category) => {
    onSelectCategory(category);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="border-t border-border-hairline bg-stone">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Brand Story Column */}
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold tracking-wider uppercase text-emerald-brand">
              {kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink leading-[1.12] text-balance">
              {heading}
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-[44ch]">
              {homePage.body}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-surface border border-border-hairline text-ink rounded-lg hover:border-emerald-brand hover:text-emerald-brand transition-colors cursor-pointer min-h-[42px]"
              >
                About us
              </button>
              <button
                type="button"
                onClick={() => onNavigate('blog')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer min-h-[42px]"
              >
                <BookOpen className="w-4 h-4 text-emerald-brand" />
                Buying guides
              </button>

              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-brand hover:underline"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </a>
              )}
            </div>

            <div className="pt-4 border-t border-border-hairline flex items-start gap-3">
              <ShieldCheck
                className="w-5 h-5 text-emerald-brand shrink-0 mt-0.5"
                strokeWidth={1.75}
              />
              <p className="text-xs text-ink-muted leading-relaxed">
                Protected by our{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('returns')}
                  className="text-ink font-medium underline underline-offset-2 hover:text-emerald-brand cursor-pointer"
                >
                  7-Day Return Policy
                </button>{' '}
                and transparent{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('policy')}
                  className="text-ink font-medium underline underline-offset-2 hover:text-emerald-brand cursor-pointer"
                >
                  Store &amp; Privacy Policy
                </button>
                .
              </p>
            </div>
          </div>

          {/* Curated Department Directory */}
          <div className="lg:col-span-7">
            <div className="bg-surface border border-border-hairline rounded-xl divide-y divide-border-hairline overflow-hidden">
              {departments.map(({ category, label, note }, idx) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleJumpCategory(category)}
                  className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-canvas transition-colors group cursor-pointer"
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span className="font-mono-num text-xs font-semibold text-emerald-brand shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-lg font-semibold text-ink group-hover:text-emerald-brand transition-colors">
                        {label}
                      </p>
                      <p className="text-xs text-ink-muted truncate">{note}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-ink-muted group-hover:text-emerald-brand group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
