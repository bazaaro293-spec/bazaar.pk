import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  Truck,
  Wallet,
} from 'lucide-react';
import {
  DEFAULT_HERO_BANNER_URL,
  DEFAULT_STORE_SETTINGS,
  resolveCollections,
  type Category,
  type SitePageContent,
  type StoreSettings,
} from '../types';
import { useMedia } from '../lib/MediaContext';

interface HeroSectionProps {
  homePage: SitePageContent;
  storeSettings: StoreSettings;
  onExploreCatalog: () => void;
  onSelectCollection: (cat: Category) => void;
  onTrackOrders: () => void;
  onOpenReturns: () => void;
  isPreviewCatalog: boolean;
  isAdmin: boolean;
  onOpenAdmin: () => void;
  onEditHome: () => void;
}

interface BannerSlide {
  id: string;
  label: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: string;
  imageUrl: string;
  imageAlt: string;
  category: Category | 'All';
}

export function HeroSection({
  homePage,
  storeSettings,
  onExploreCatalog,
  onSelectCollection,
  onTrackOrders,
  onOpenReturns,
  isPreviewCatalog,
  isAdmin,
  onOpenAdmin,
  onEditHome,
}: HeroSectionProps) {
  const { resolve } = useMedia();
  const displayName = storeSettings.storeName?.trim() || 'bazaar.pk';
  const heroEyebrow =
    storeSettings.heroEyebrow?.trim() || `${displayName} · Nationwide Pakistan`;
  const heroOverlayTitle =
    storeSettings.heroOverlayTitle?.trim() ||
    DEFAULT_STORE_SETTINGS.heroOverlayTitle ||
    '';
  const heroOverlaySubtitle =
    storeSettings.heroOverlaySubtitle?.trim() ||
    DEFAULT_STORE_SETTINGS.heroOverlaySubtitle ||
    '';
  const autoPlayEnabled = storeSettings.heroAutoPlay !== false;

  const slides = useMemo<BannerSlide[]>(() => {
    const visibleCols = resolveCollections(
      storeSettings.collectionConfigJson
    ).filter((c) => c.visible);
    return [
      {
        id: 'featured',
        label: 'Featured',
        eyebrow: heroEyebrow,
        title: homePage.title,
        subtitle: homePage.subtitle,
        cta: homePage.ctaLabel || 'Shop all collections',
        imageUrl: resolve(storeSettings.heroBannerUrl, DEFAULT_HERO_BANNER_URL),
        imageAlt: `${displayName} curated monochrome showcase featuring kitchenware, perfume, watch, jewelry, cotton t-shirts, and skincare`,
        category: 'All',
      },
      ...visibleCols.map((col) => ({
        id: col.category,
        label: col.label,
        eyebrow: `${col.label} Collection`,
        title: col.slideTitle || col.label,
        subtitle: col.tagline,
        cta: `Shop ${col.label}`,
        imageUrl: resolve(col.bannerUrl, DEFAULT_HERO_BANNER_URL),
        imageAlt: col.bannerAlt,
        category: col.category,
      })),
    ];
  }, [
    homePage.title,
    homePage.subtitle,
    homePage.ctaLabel,
    storeSettings.collectionConfigJson,
    storeSettings.heroBannerUrl,
    heroEyebrow,
    displayName,
    resolve,
  ]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (activeIdx >= slides.length) setActiveIdx(0);
  }, [activeIdx, slides.length]);

  useEffect(() => {
    if (paused || !autoPlayEnabled || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused, autoPlayEnabled, slides.length]);

  const current = slides[activeIdx] || slides[0];

  const handlePrimaryCta = () => {
    if (current.category === 'All') {
      onExploreCatalog();
    } else {
      onSelectCollection(current.category);
    }
  };

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % slides.length);
  };

  const t1Title =
    storeSettings.trust1Title?.trim() || DEFAULT_STORE_SETTINGS.trust1Title;
  const t1Sub =
    storeSettings.trust1Subtitle?.trim() || DEFAULT_STORE_SETTINGS.trust1Subtitle;
  const t2Title =
    storeSettings.trust2Title?.trim() || DEFAULT_STORE_SETTINGS.trust2Title;
  const t2Sub =
    storeSettings.trust2Subtitle?.trim() || DEFAULT_STORE_SETTINGS.trust2Subtitle;
  const t3Title =
    storeSettings.trust3Title?.trim() || DEFAULT_STORE_SETTINGS.trust3Title;
  const t3Sub =
    storeSettings.trust3Subtitle?.trim() || DEFAULT_STORE_SETTINGS.trust3Subtitle;
  const t4Title =
    storeSettings.trust4Title?.trim() || DEFAULT_STORE_SETTINGS.trust4Title;
  const t4Sub =
    storeSettings.trust4Subtitle?.trim() || DEFAULT_STORE_SETTINGS.trust4Subtitle;

  return (
    <section
      className="border-b border-border-hairline bg-surface"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 lg:pt-12 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Copy Column */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wider uppercase text-emerald-brand mb-3">
              {current.eyebrow}
            </p>
            <h1 className="font-display text-[clamp(2.15rem,4vw,3.45rem)] font-bold leading-[1.08] tracking-tight text-ink text-balance mb-4">
              {current.title}
            </h1>
            <p className="text-base text-ink-muted leading-relaxed max-w-[44ch] mb-7">
              {current.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handlePrimaryCta}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-emerald-brand text-white rounded-lg hover:bg-emerald-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[46px]"
              >
                {current.cta}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onTrackOrders}
                className="inline-flex items-center px-5 py-3 text-sm font-semibold bg-canvas border border-border-hairline text-ink rounded-lg hover:bg-stone transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[46px]"
              >
                Track order
              </button>
            </div>

            {isAdmin && (
              <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                <button
                  type="button"
                  onClick={onEditHome}
                  className="text-emerald-brand font-medium underline underline-offset-2 cursor-pointer"
                >
                  Edit banner &amp; site text
                </button>
                {isPreviewCatalog && (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="text-ink font-medium underline underline-offset-2 cursor-pointer"
                  >
                    Manage store in cPanel
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Multi-Collection Banner Image Column */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden bg-stone border border-border-hairline">
              <img
                key={`${current.id}-${current.imageUrl.slice(0, 32)}`}
                src={current.imageUrl}
                alt={current.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center transition-opacity duration-300"
              />

              {/* Prev / Next Arrows */}
              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous collection banner"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface/90 border border-border-hairline text-ink flex items-center justify-center hover:bg-surface cursor-pointer shadow-xs"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next collection banner"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface/90 border border-border-hairline text-ink flex items-center justify-center hover:bg-surface cursor-pointer shadow-xs"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}

              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex items-end justify-between gap-4 p-4 sm:p-5">
                <div className="text-xs sm:text-sm text-white/95">
                  {heroOverlayTitle && (
                    <p className="font-semibold">{heroOverlayTitle}</p>
                  )}
                  {heroOverlaySubtitle && (
                    <p className="text-white/80 text-xs mt-0.5">
                      {heroOverlaySubtitle}
                    </p>
                  )}
                </div>
                <span className="font-mono-num text-xs font-medium text-white/90 shrink-0">
                  {String(activeIdx + 1).padStart(2, '0')} /{' '}
                  {String(slides.length).padStart(2, '0')}
                </span>
              </div>
            </div>

            {/* Banner Selector Tabs */}
            <div
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
              role="tablist"
              aria-label="Collection banners"
            >
              {slides.map((slide, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIdx(idx)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-ink text-white border-ink'
                        : 'bg-canvas text-ink-muted border-border-hairline hover:text-ink hover:border-ink/40'
                    }`}
                  >
                    {slide.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Crisp 4-Column Trust Strip */}
        <div className="mt-9 pt-7 border-t border-border-hairline grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3">
            <Truck
              className="w-5 h-5 text-emerald-brand shrink-0 mt-0.5"
              strokeWidth={1.75}
            />
            <div>
              <p className="text-sm font-semibold text-ink">{t1Title}</p>
              <p className="text-xs text-ink-muted mt-0.5">{t1Sub}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Wallet
              className="w-5 h-5 text-emerald-brand shrink-0 mt-0.5"
              strokeWidth={1.75}
            />
            <div>
              <p className="text-sm font-semibold text-ink">{t2Title}</p>
              <p className="text-xs text-ink-muted mt-0.5">{t2Sub}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck
              className="w-5 h-5 text-emerald-brand shrink-0 mt-0.5"
              strokeWidth={1.75}
            />
            <div>
              <p className="text-sm font-semibold text-ink">{t3Title}</p>
              <p className="text-xs text-ink-muted mt-0.5">{t3Sub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenReturns}
            className="flex items-start gap-3 text-left group cursor-pointer"
          >
            <RotateCcw
              className="w-5 h-5 text-emerald-brand shrink-0 mt-0.5"
              strokeWidth={1.75}
            />
            <div>
              <p className="text-sm font-semibold text-ink group-hover:text-emerald-brand transition-colors">
                {t4Title}
              </p>
              <p className="text-xs text-ink-muted mt-0.5">{t4Sub}</p>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
