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
import { HERO_IMAGE } from '../lib/starterCatalog';
import {
  resolveCollections,
  type Category,
  type SitePageContent,
} from '../types';

interface HeroSectionProps {
  homePage: SitePageContent;
  collectionConfigJson?: string;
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
  collectionConfigJson,
  onExploreCatalog,
  onSelectCollection,
  onTrackOrders,
  onOpenReturns,
  isPreviewCatalog,
  isAdmin,
  onOpenAdmin,
  onEditHome,
}: HeroSectionProps) {
  const slides = useMemo<BannerSlide[]>(() => {
    const visibleCols = resolveCollections(collectionConfigJson).filter(
      (c) => c.visible
    );
    return [
      {
        id: 'featured',
        label: 'Featured',
        eyebrow: 'bazaar.pk · Nationwide Pakistan',
        title: homePage.title,
        subtitle: homePage.subtitle,
        cta: homePage.ctaLabel || 'Shop all collections',
        imageUrl: HERO_IMAGE,
        imageAlt:
          'Black and white showcase of wristwatch, oud perfume, gooseneck kettle, coffee press, handwoven cotton kurta, and ceramic vases',
        category: 'All',
      },
      ...visibleCols.map((col) => ({
        id: col.category,
        label: col.label,
        eyebrow: `${col.label} Collection`,
        title:
          col.category === 'Kitchen'
            ? 'Modern Kitchen Essentials'
            : col.category === 'Perfume'
            ? 'Signature Oud & Perfumes'
            : col.category === 'Jewelry'
            ? 'Minimalist Jewelry & Watches'
            : col.category === 'Hangers'
            ? 'Smart Wardrobe Hangers'
            : col.category === 'T-Shirts'
            ? 'Everyday Cotton T-Shirts'
            : 'Daily Beauty & Skincare',
        subtitle: col.tagline,
        cta: `Shop ${col.label}`,
        imageUrl: col.bannerUrl,
        imageAlt: col.bannerAlt,
        category: col.category,
      })),
    ];
  }, [homePage.title, homePage.subtitle, homePage.ctaLabel, collectionConfigJson]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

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
                  Edit homepage text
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
                key={current.id}
                src={current.imageUrl}
                alt={current.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center transition-opacity duration-300"
              />

              {/* Prev / Next Arrows */}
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

              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex items-end justify-between gap-4 p-4 sm:p-5">
                <div className="text-xs sm:text-sm text-white/95">
                  <p className="font-semibold">
                    Free delivery on orders Rs. 5,000+
                  </p>
                  <p className="text-white/80 text-xs mt-0.5">
                    Cash on Delivery · WhatsApp Order Confirmation · 7-Day Returns
                  </p>
                </div>
                <span className="font-mono-num text-xs font-medium text-white/90 shrink-0">
                  0{activeIdx + 1} / 0{slides.length}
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
              <p className="text-sm font-semibold text-ink">Express Same-Day</p>
              <p className="text-xs text-ink-muted mt-0.5">
                Karachi, Lahore &amp; Islamabad
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Wallet
              className="w-5 h-5 text-emerald-brand shrink-0 mt-0.5"
              strokeWidth={1.75}
            />
            <div>
              <p className="text-sm font-semibold text-ink">Cash on Delivery</p>
              <p className="text-xs text-ink-muted mt-0.5">
                WhatsApp orders &amp; COD nationwide
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck
              className="w-5 h-5 text-emerald-brand shrink-0 mt-0.5"
              strokeWidth={1.75}
            />
            <div>
              <p className="text-sm font-semibold text-ink">Verified Quality</p>
              <p className="text-xs text-ink-muted mt-0.5">
                Authentic goods &amp; live tracking
              </p>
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
                7-Day Easy Returns
              </p>
              <p className="text-xs text-ink-muted mt-0.5">
                View return &amp; refund policy
              </p>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
