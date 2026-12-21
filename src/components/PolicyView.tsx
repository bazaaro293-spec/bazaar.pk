import { ArrowLeft, Mail, MessageCircle, RotateCcw } from 'lucide-react';
import { buildWhatsAppUrl, type SitePageContent, type StoreSettings } from '../types';
import { RichPageBody } from './RichPageBody';

interface PolicyViewProps {
  content: SitePageContent;
  storeSettings: StoreSettings;
  isAdmin: boolean;
  onBackToStore: () => void;
  onOpenReturns: () => void;
  onEditInAdmin: () => void;
}

export function PolicyView({
  content,
  storeSettings,
  isAdmin,
  onBackToStore,
  onOpenReturns,
  onEditInAdmin,
}: PolicyViewProps) {
  const waUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    'Assalam-o-Alaikum! I have a question about bazaar.pk store policies.'
  );

  return (
    <main className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 min-h-[65vh]">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-ink cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to store
        </button>

        {isAdmin && (
          <button
            type="button"
            onClick={onEditInAdmin}
            className="px-3.5 py-1.5 text-xs font-medium bg-emerald-soft text-emerald-brand rounded-md hover:bg-emerald-brand hover:text-white transition-colors cursor-pointer"
          >
            Edit this page
          </button>
        )}
      </div>

      <header className="pb-8 border-b border-border-hairline mb-10">
        {content.badge && (
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-brand mb-2">
            {content.badge}
          </p>
        )}
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink mb-4 text-balance">
          {content.title}
        </h1>
        <p className="text-base text-ink-muted leading-relaxed max-w-[64ch]">
          {content.subtitle}
        </p>
      </header>

      <article className="bg-surface border border-border-hairline rounded-xl p-6 sm:p-10 mb-10">
        <RichPageBody body={content.body} />
      </article>

      <section className="bg-surface border border-border-hairline rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-start gap-3">
          <RotateCcw className="w-5 h-5 text-emerald-brand shrink-0 mt-0.5" strokeWidth={1.75} />
          <div>
            <h2 className="font-display text-base font-bold text-ink">
              Looking for our 7-Day Return &amp; Refund Policy?
            </h2>
            <p className="text-sm text-ink-muted mt-0.5">
              See step-by-step instructions for Cash on Delivery refunds and exchanges.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenReturns}
            className="px-5 py-2.5 text-sm font-semibold bg-emerald-brand text-white rounded-lg hover:bg-emerald-brand-hover transition-colors whitespace-nowrap cursor-pointer"
          >
            Return policy
          </button>
          {waUrl ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-canvas border border-border-hairline text-ink rounded-lg hover:bg-stone transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-emerald-brand" />
              WhatsApp
            </a>
          ) : (
            <a
              href={`mailto:${storeSettings.supportEmail || 'support@bazaar.pk'}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-canvas border border-border-hairline text-ink rounded-lg hover:bg-stone transition-colors whitespace-nowrap"
            >
              <Mail className="w-4 h-4" />
              Email support
            </a>
          )}
        </div>
      </section>
    </main>
  );
}
