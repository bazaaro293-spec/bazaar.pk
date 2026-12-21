import { ArrowRight, RotateCcw, ShieldCheck, Truck, Wallet } from 'lucide-react';
import { HERO_IMAGE } from '../lib/starterCatalog';
import type { SitePageContent } from '../types';

interface HeroSectionProps {
  homePage: SitePageContent;
  onExploreCatalog: () => void;
  onTrackOrders: () => void;
  onOpenReturns: () => void;
  isPreviewCatalog: boolean;
  isAdmin: boolean;
  onOpenAdmin: () => void;
  onEditHome: () => void;
}

export function HeroSection({
  homePage,
  onExploreCatalog,
  onTrackOrders,
  onOpenReturns,
  isPreviewCatalog,
  isAdmin,
  onOpenAdmin,
  onEditHome,
}: HeroSectionProps) {
  return (
    <section className="border-b border-border-hairline bg-surface">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wider uppercase text-emerald-brand mb-3">
              Online Shopping · Nationwide Pakistan
            </p>
            <h1 className="font-display text-[clamp(2.3rem,4.3vw,3.65rem)] font-bold leading-[1.07] tracking-tight text-ink text-balance mb-5">
              {homePage.title}
            </h1>
            <p className="text-base text-ink-muted leading-relaxed max-w-[46ch] mb-8">
              {homePage.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold bg-emerald-brand text-white rounded-lg hover:bg-emerald-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[46px]"
              >
                {homePage.ctaLabel || 'Shop collection'}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onTrackOrders}
                className="inline-flex items-center px-5 py-3.5 text-sm font-semibold bg-canvas border border-border-hairline text-ink rounded-lg hover:bg-stone transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[46px]"
              >
                Track order
              </button>
            </div>

            {isAdmin && (
              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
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
                    Publish starter products
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="relative w-full h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[440px] rounded-2xl overflow-hidden bg-stone border border-border-hairline">
              <img
                src={HERO_IMAGE}
                alt="Black and white showcase of wristwatch, oud perfume, gooseneck kettle, coffee press, handwoven cotton kurta, leather tote bag, and ceramic vases"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center lg:h-full"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/35 to-transparent flex items-end justify-between gap-4 p-5 sm:p-6">
                <div className="text-xs sm:text-sm text-white/95">
                  <p className="font-semibold">
                    Free delivery on orders Rs. 5,000+
                  </p>
                  <p className="text-white/80 text-xs mt-0.5">
                    Express Same-Day · Cash on Delivery · 7-Day Returns
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Crisp 4-Column Trust Strip */}
        <div className="mt-10 pt-8 border-t border-border-hairline grid grid-cols-2 lg:grid-cols-4 gap-6">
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
                Plus EasyPaisa, JazzCash &amp; Card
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
