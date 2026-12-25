import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  LayoutTemplate,
  Megaphone,
  Save,
  ShieldCheck,
  Sparkles,
  Store,
} from 'lucide-react';
import {
  BRAND_LOGO_URL,
  DEFAULT_HERO_BANNER_URL,
  DEFAULT_STORE_SETTINGS,
  MAX_LENGTHS,
  type SitePageContent,
  type StoreSettings,
} from '../types';
import { saveSitePage, saveStoreSettings } from '../lib/storeService';
import { ImagePickerField } from './ImagePickerField';

interface StorefrontEditorPanelProps {
  storeSettings: StoreSettings;
  homePage: SitePageContent;
  onSettingsChanged: () => Promise<void>;
  onPagesChanged: () => Promise<void>;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export function StorefrontEditorPanel({
  storeSettings,
  homePage,
  onSettingsChanged,
  onPagesChanged,
  onNotice,
  onError,
}: StorefrontEditorPanelProps) {
  const [draft, setDraft] = useState<StoreSettings>(storeSettings);
  const [draftHome, setDraftHome] = useState<SitePageContent>(homePage);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(storeSettings);
  }, [storeSettings]);

  useEffect(() => {
    setDraftHome(homePage);
  }, [homePage]);

  const update = <K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all([
        saveStoreSettings(draft),
        saveSitePage('home', draftHome),
      ]);
      await Promise.all([onSettingsChanged(), onPagesChanged()]);
      onNotice('All storefront branding, banner, trust strip & footer changes saved live!');
    } catch {
      onError('Unable to save storefront changes. Check field lengths and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      {/* Header Bar */}
      <div className="bg-surface border border-border-hairline rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <LayoutTemplate className="w-5 h-5 text-ink shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              A-to-Z Site Editor
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Customize your logo, top announcement bar, hero banner photo &amp; text,
              trust badges, brand story, footer text, and store switches directly.
            </p>
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-xs font-semibold bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover disabled:opacity-50 cursor-pointer whitespace-nowrap"
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? 'Saving...' : 'Save all changes'}
        </button>
      </div>

      {/* 1. Branding & Top Announcement */}
      <section className="bg-surface border border-border-hairline rounded-lg p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-border-hairline pb-3">
          <Store className="w-4 h-4 text-ink" />
          <h3 className="font-display text-base font-bold text-ink">
            Brand Identity &amp; Top Bar
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              Store Name
            </label>
            <input
              type="text"
              maxLength={80}
              value={draft.storeName ?? ''}
              onChange={(e) => update('storeName', e.target.value)}
              placeholder="bazaar.pk"
              className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div className="flex items-end">
            <label className="w-full flex items-center justify-between gap-3 h-10 px-3.5 bg-canvas border border-border-hairline rounded-md cursor-pointer">
              <span className="text-xs font-semibold text-ink">
                Show top announcement bar
              </span>
              <input
                type="checkbox"
                checked={draft.announcementEnabled !== false}
                onChange={(e) => update('announcementEnabled', e.target.checked)}
                className="w-4 h-4 accent-[#0a0a0a]"
              />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
            Top Announcement Bar Message
          </label>
          <input
            type="text"
            maxLength={MAX_LENGTHS.pageBadge}
            value={draftHome.badge}
            onChange={(e) =>
              setDraftHome((p) => ({ ...p, badge: e.target.value }))
            }
            placeholder="Free nationwide delivery on orders Rs. 5,000+ · Cash on Delivery available"
            className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
          />
        </div>

        <ImagePickerField
          label="Store Logo"
          value={draft.storeLogoUrl || ''}
          defaultPreviewUrl={BRAND_LOGO_URL}
          prefix="logo"
          aspectClass="aspect-square"
          helperText="Appears in the top navbar and footer. Square images look best."
          onChange={(url) => update('storeLogoUrl', url)}
          onError={onError}
          onNotice={onNotice}
        />
      </section>

      {/* 2. Top Hero Banner */}
      <section className="bg-surface border border-border-hairline rounded-lg p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-border-hairline pb-3">
          <Sparkles className="w-4 h-4 text-ink" />
          <h3 className="font-display text-base font-bold text-ink">
            Top Hero Banner (Home Page)
          </h3>
        </div>

        <ImagePickerField
          label="Main Hero Banner Photo"
          value={draft.heroBannerUrl || ''}
          defaultPreviewUrl={DEFAULT_HERO_BANNER_URL}
          prefix="hero"
          helperText="Leave blank to use our new editorial monochrome hero banner, or upload your own photo / choose a preset."
          onChange={(url) => update('heroBannerUrl', url)}
          onError={onError}
          onNotice={onNotice}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              Small Eyebrow Text
            </label>
            <input
              type="text"
              maxLength={80}
              value={draft.heroEyebrow ?? ''}
              onChange={(e) => update('heroEyebrow', e.target.value)}
              placeholder={DEFAULT_STORE_SETTINGS.heroEyebrow}
              className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              Primary Button Text
            </label>
            <input
              type="text"
              maxLength={MAX_LENGTHS.pageCta}
              value={draftHome.ctaLabel}
              onChange={(e) =>
                setDraftHome((p) => ({ ...p, ctaLabel: e.target.value }))
              }
              placeholder="Shop all collections"
              className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              Main Hero Headline
            </label>
            <input
              type="text"
              maxLength={MAX_LENGTHS.pageTitle}
              value={draftHome.title}
              onChange={(e) =>
                setDraftHome((p) => ({ ...p, title: e.target.value }))
              }
              className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              Hero Subtitle
            </label>
            <textarea
              rows={2}
              maxLength={MAX_LENGTHS.pageSubtitle}
              value={draftHome.subtitle}
              onChange={(e) =>
                setDraftHome((p) => ({ ...p, subtitle: e.target.value }))
              }
              className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              Banner Overlay Promo Title
            </label>
            <input
              type="text"
              maxLength={120}
              value={draft.heroOverlayTitle ?? ''}
              onChange={(e) => update('heroOverlayTitle', e.target.value)}
              placeholder={DEFAULT_STORE_SETTINGS.heroOverlayTitle}
              className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              Banner Overlay Promo Subtitle
            </label>
            <input
              type="text"
              maxLength={200}
              value={draft.heroOverlaySubtitle ?? ''}
              onChange={(e) => update('heroOverlaySubtitle', e.target.value)}
              placeholder={DEFAULT_STORE_SETTINGS.heroOverlaySubtitle}
              className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2.5 text-xs font-medium text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={draft.heroAutoPlay !== false}
            onChange={(e) => update('heroAutoPlay', e.target.checked)}
            className="w-4 h-4 accent-[#0a0a0a]"
          />
          Auto-slide through collection banners every 6 seconds
        </label>
      </section>

      {/* 3. 4-Column Trust Strip */}
      <section className="bg-surface border border-border-hairline rounded-lg p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-border-hairline pb-3">
          <ShieldCheck className="w-4 h-4 text-ink" />
          <h3 className="font-display text-base font-bold text-ink">
            Trust Badges (Below Banner)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(
            [
              { num: 1, titleKey: 'trust1Title', subKey: 'trust1Subtitle', label: 'Badge 1' },
              { num: 2, titleKey: 'trust2Title', subKey: 'trust2Subtitle', label: 'Badge 2' },
              { num: 3, titleKey: 'trust3Title', subKey: 'trust3Subtitle', label: 'Badge 3' },
              { num: 4, titleKey: 'trust4Title', subKey: 'trust4Subtitle', label: 'Badge 4 (Links to Returns)' },
            ] as const
          ).map((b) => (
            <div
              key={b.num}
              className="p-4 rounded-lg bg-canvas border border-border-hairline space-y-2.5"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                {b.label}
              </p>
              <input
                type="text"
                maxLength={60}
                value={draft[b.titleKey] ?? ''}
                onChange={(e) => update(b.titleKey, e.target.value)}
                placeholder={DEFAULT_STORE_SETTINGS[b.titleKey]}
                className="w-full h-9 px-3 text-sm bg-surface border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
              />
              <input
                type="text"
                maxLength={100}
                value={draft[b.subKey] ?? ''}
                onChange={(e) => update(b.subKey, e.target.value)}
                placeholder={DEFAULT_STORE_SETTINGS[b.subKey]}
                className="w-full h-9 px-3 text-xs bg-surface border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 4. Brand Story & Footer */}
      <section className="bg-surface border border-border-hairline rounded-lg p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-border-hairline pb-3">
          <Megaphone className="w-4 h-4 text-ink" />
          <h3 className="font-display text-base font-bold text-ink">
            Brand Promise &amp; Footer Text
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              Story Section Kicker
            </label>
            <input
              type="text"
              maxLength={80}
              value={draft.brandPromiseKicker ?? ''}
              onChange={(e) => update('brandPromiseKicker', e.target.value)}
              placeholder={DEFAULT_STORE_SETTINGS.brandPromiseKicker}
              className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              Story Section Heading
            </label>
            <input
              type="text"
              maxLength={160}
              value={draft.brandPromiseHeading ?? ''}
              onChange={(e) => update('brandPromiseHeading', e.target.value)}
              placeholder={DEFAULT_STORE_SETTINGS.brandPromiseHeading}
              className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              Brand Story Paragraph
            </label>
            <textarea
              rows={3}
              maxLength={MAX_LENGTHS.pageBody}
              value={draftHome.body}
              onChange={(e) =>
                setDraftHome((p) => ({ ...p, body: e.target.value }))
              }
              className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              Footer Description
            </label>
            <textarea
              rows={2}
              maxLength={320}
              value={draft.footerDescription ?? ''}
              onChange={(e) => update('footerDescription', e.target.value)}
              placeholder={DEFAULT_STORE_SETTINGS.footerDescription}
              className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              Footer Payment Line
            </label>
            <input
              type="text"
              maxLength={160}
              value={draft.footerPaymentsLine ?? ''}
              onChange={(e) => update('footerPaymentsLine', e.target.value)}
              placeholder={DEFAULT_STORE_SETTINGS.footerPaymentsLine}
              className="w-full h-10 px-3 text-xs bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              Footer Cities / Bottom Line
            </label>
            <input
              type="text"
              maxLength={120}
              value={draft.footerLocationLine ?? ''}
              onChange={(e) => update('footerLocationLine', e.target.value)}
              placeholder={DEFAULT_STORE_SETTINGS.footerLocationLine}
              className="w-full h-10 px-3 text-xs bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              WhatsApp Banner Heading
            </label>
            <input
              type="text"
              maxLength={120}
              value={draft.whatsappCtaTitle ?? ''}
              onChange={(e) => update('whatsappCtaTitle', e.target.value)}
              placeholder={DEFAULT_STORE_SETTINGS.whatsappCtaTitle}
              className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
              WhatsApp Banner Subtext
            </label>
            <input
              type="text"
              maxLength={200}
              value={draft.whatsappCtaSubtitle ?? ''}
              onChange={(e) => update('whatsappCtaSubtitle', e.target.value)}
              placeholder={DEFAULT_STORE_SETTINGS.whatsappCtaSubtitle}
              className="w-full h-10 px-3 text-xs bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* 5. Store Operations Switches */}
      <section className="bg-surface border border-border-hairline rounded-lg p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-border-hairline pb-3">
          <CheckCircle2 className="w-4 h-4 text-ink" />
          <h3 className="font-display text-base font-bold text-ink">
            Store Controls
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex items-start gap-3 p-4 rounded-lg bg-canvas border border-border-hairline cursor-pointer">
            <input
              type="checkbox"
              checked={draft.ordersEnabled !== false}
              onChange={(e) => update('ordersEnabled', e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#0a0a0a]"
            />
            <div>
              <p className="text-xs font-semibold text-ink">Accepting checkout orders</p>
              <p className="text-[11px] text-ink-muted mt-0.5">
                Turn off to temporarily pause new orders on the storefront.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-4 rounded-lg bg-canvas border border-border-hairline cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(draft.maintenanceMode)}
              onChange={(e) => update('maintenanceMode', e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#0a0a0a]"
            />
            <div>
              <p className="text-xs font-semibold text-ink">Maintenance mode</p>
              <p className="text-[11px] text-ink-muted mt-0.5">
                Shows an &ldquo;updating store&rdquo; notice to visitors while you stay logged in.
              </p>
            </div>
          </label>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover disabled:opacity-50 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving changes...' : 'Save all changes'}
        </button>
      </div>
    </form>
  );
}
