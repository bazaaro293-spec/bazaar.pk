import { ArrowRight, RotateCcw, ShieldCheck, Truck, Wallet } from 'lucide-react';
import { HERO_IMAGE } from '../lib/starterCatalog';

interface HeroSectionProps {
  onExploreCatalog: () => void;
  onTrackOrders: () => void;
  onOpenReturns: () => void;
  isPreviewCatalog: boolean;
  isAdmin: boolean;
  onOpenAdmin: () => void;
}

export function HeroSection({
  onExploreCatalog,
  onTrackOrders,
  onOpenReturns,
  isPreviewCatalog,
  isAdmin,
  onOpenAdmin,
}: HeroSectionProps) {
  return (
    <section className="border-b border-border-hairline bg-surface">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 lg:pt-12 lg:pb-14">
        {/* 2-Column Split Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wide uppercase text-ink-muted mb-4">
              Pakistan&apos;s Everyday Flagship Store
            </p>
            <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-ink text-balance mb-5">
              Everything you need, delivered fast across Pakistan.
            </h1>
            <p className="text-base text-ink-muted leading-relaxed max-w-[46ch] mb-8">
              Shop curated electronics, watches, fragrance, kitchenware, apparel,
              and home goods with verified inventory, Cash on Delivery, and
              same-day dispatch in major cities.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                Explore catalog
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onTrackOrders}
                className="inline-flex items-center px-2 py-3 text-sm font-medium text-ink underline underline-offset-4 decoration-border-hairline hover:decoration-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                Track my orders
              </button>
            </div>

            {isPreviewCatalog && isAdmin && (
              <p className="mt-6 text-xs text-ink-muted">
                Showing starter catalog preview.{' '}
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="text-emerald-brand font-medium underline underline-offset-2 cursor-pointer"
                >
                  Open Admin to publish products
                </button>
              </p>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="relative w-full h-full min-h-[260px] sm:min-h-[360px] lg:min-h-[420px] rounded-lg overflow-hidden bg-stone border border-border-hairline">
              <img
                src={HERO_IMAGE}
                alt="Curated showcase of electronics, fragrance, watch, gooseneck kettle, and cotton apparel on travertine stone"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center lg:h-full"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-Column Trust & Delivery Promise Strip */}
        <div className="mt-10 pt-8 border-t border-border-hairline grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3">
            <Truck className="w-5 h-5 text-emerald-brand shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <p className="text-sm font-semibold text-ink">Express Same-Day</p>
              <p className="text-xs text-ink-muted mt-0.5">
                Karachi, Lahore &amp; Islamabad
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Wallet className="w-5 h-5 text-emerald-brand shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <p className="text-sm font-semibold text-ink">Cash on Delivery</p>
              <p className="text-xs text-ink-muted mt-0.5">
                Plus EasyPaisa, JazzCash &amp; Card
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-brand shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <p className="text-sm font-semibold text-ink">Secure Checkout</p>
              <p className="text-xs text-ink-muted mt-0.5">
                Verified pricing &amp; live tracking
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenReturns}
            className="flex items-start gap-3 text-left group cursor-pointer"
          >
            <RotateCcw className="w-5 h-5 text-emerald-brand shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <p className="text-sm font-semibold text-ink group-hover:text-emerald-brand transition-colors">
                7-Day Returns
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
