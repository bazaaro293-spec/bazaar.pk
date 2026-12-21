import { ArrowLeft, Mail, MessageCircle, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { buildWhatsAppUrl, type SitePageContent, type StoreSettings } from '../types';
import { RichPageBody } from './RichPageBody';

interface ReturnsPolicyViewProps {
  content: SitePageContent;
  storeSettings: StoreSettings;
  isAdmin: boolean;
  onBackToStore: () => void;
  onViewOrders: () => void;
  onEditInAdmin: () => void;
}

const STEPS = [
  {
    num: '01',
    title: 'Request within 7 days',
    body: 'Reach out within 7 calendar days of delivery with your order number (BPK-...) and reason for return or exchange.',
  },
  {
    num: '02',
    title: 'Share item photos',
    body: 'Share clear photos showing the item, tags, and original packaging so our team can approve quickly.',
  },
  {
    num: '03',
    title: 'Pickup or drop-off',
    body: 'Our courier collects approved parcels from Karachi, Lahore, Islamabad, and major cities, or provides a nearby drop-off slip.',
  },
  {
    num: '04',
    title: 'Refund or exchange',
    body: 'Once inspected, refunds are sent within 3–5 business days via EasyPaisa, JazzCash, bank transfer, or replacement dispatch.',
  },
];

const FAQS = [
  {
    q: 'How long do I have to request a return?',
    a: 'You can request a return or size/color exchange within 7 calendar days from the date your parcel was delivered.',
  },
  {
    q: 'How are Cash on Delivery (COD) orders refunded?',
    a: 'After your returned item passes inspection, COD refunds are transferred directly to your EasyPaisa, JazzCash, or Pakistani bank account within 3–5 business days.',
  },
  {
    q: 'What if my item arrives damaged or incorrect?',
    a: 'Contact us within 48 hours of delivery with photos. We arrange free courier pickup and send a replacement or full refund including delivery fees.',
  },
  {
    q: 'Are delivery charges refundable?',
    a: 'Original delivery fees are refunded in full if the item arrived damaged, defective, or wrong. For change-of-mind returns, standard shipping fees are non-refundable.',
  },
];

export function ReturnsPolicyView({
  content,
  storeSettings,
  isAdmin,
  onBackToStore,
  onViewOrders,
  onEditInAdmin,
}: ReturnsPolicyViewProps) {
  const email = storeSettings.supportEmail || 'support@bazaar.pk';
  const waUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    'Assalam-o-Alaikum! I want to request a return/exchange on bazaar.pk.'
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
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink mb-3 text-balance">
          {content.title}
        </h1>
        <p className="text-base text-ink-muted leading-relaxed max-w-[62ch]">
          {content.subtitle}
        </p>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-10 border-b border-border-hairline mb-10">
        <div className="flex items-start gap-3">
          <RotateCcw className="w-5 h-5 text-emerald-brand shrink-0 mt-0.5" strokeWidth={1.75} />
          <div>
            <p className="text-sm font-semibold text-ink">7-Day Window</p>
            <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
              Easy returns or exchanges within 7 days of parcel delivery.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Truck className="w-5 h-5 text-emerald-brand shrink-0 mt-0.5" strokeWidth={1.75} />
          <div>
            <p className="text-sm font-semibold text-ink">Free Wrong-Item Pickup</p>
            <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
              No pickup fee when items arrive damaged, defective, or incorrect.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-brand shrink-0 mt-0.5" strokeWidth={1.75} />
          <div>
            <p className="text-sm font-semibold text-ink">Fast PKR Refunds</p>
            <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
              3–5 business days via EasyPaisa, JazzCash, or bank transfer.
            </p>
          </div>
        </div>
      </section>

      {content.body && (
        <article className="bg-surface border border-border-hairline rounded-xl p-6 sm:p-8 mb-10">
          <RichPageBody body={content.body} />
        </article>
      )}

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <div className="bg-surface border border-border-hairline rounded-xl p-6">
          <h2 className="font-display text-lg font-bold text-ink mb-4">
            Eligible for return
          </h2>
          <ul className="space-y-2.5 text-sm text-ink-muted leading-relaxed">
            <li>Unused items in original condition with tags and manuals attached</li>
            <li>Electronics and watches with intact seals, boxes, and accessories</li>
            <li>Damaged, defective, or wrong products reported within 48 hours</li>
            <li>Size or color exchanges on unworn apparel and kurtas</li>
          </ul>
        </div>

        <div className="bg-surface border border-border-hairline rounded-xl p-6">
          <h2 className="font-display text-lg font-bold text-ink mb-4">
            Not eligible for return
          </h2>
          <ul className="space-y-2.5 text-sm text-ink-muted leading-relaxed">
            <li>Opened or used perfumes and fragrances (unless defective on arrival)</li>
            <li>Items missing original brand packaging, serial labels, or parts</li>
            <li>Products showing physical wear, wash damage, or misuse</li>
            <li>Return requests submitted after 7 calendar days of delivery</li>
          </ul>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="font-display text-2xl font-bold text-ink mb-6">
          How returns work
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="bg-surface border border-border-hairline rounded-xl p-6"
            >
              <p className="font-mono-num text-xs font-semibold text-emerald-brand mb-2">
                {step.num}
              </p>
              <h3 className="text-base font-semibold text-ink mb-1.5">
                {step.title}
              </h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-12 pt-10 border-t border-border-hairline">
        <h2 className="font-display text-2xl font-bold text-ink mb-6">
          Frequently asked questions
        </h2>
        <div className="divide-y divide-border-hairline border border-border-hairline rounded-xl bg-surface">
          {FAQS.map((item) => (
            <div key={item.q} className="p-5 sm:p-6">
              <h3 className="text-sm font-semibold text-ink mb-1.5">
                {item.q}
              </h3>
              <p className="text-sm text-ink-muted leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-surface border border-border-hairline rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-display text-lg font-bold text-ink mb-1">
            Need to start a return?
          </h2>
          <p className="text-sm text-ink-muted">
            Check your order number or email{' '}
            <a
              href={`mailto:${email}`}
              className="font-medium text-emerald-brand hover:underline"
            >
              {email}
            </a>{' '}
            for assistance.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onViewOrders}
            className="px-5 py-2.5 text-sm font-semibold bg-emerald-brand text-white rounded-lg hover:bg-emerald-brand-hover transition-colors whitespace-nowrap cursor-pointer"
          >
            {content.ctaLabel || 'View my orders'}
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
              href={`mailto:${email}`}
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
