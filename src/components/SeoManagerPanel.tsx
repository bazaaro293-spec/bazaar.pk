import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  FileCode2,
  Globe,
  MapPin,
  Pencil,
  Search,
  Share2,
  Sparkles,
  Wrench,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  formatPKR,
  LIVE_STORE_URL,
  MAX_LENGTHS,
  type BlogPost,
  type Product,
  type SitePageId,
  type SitePagesMap,
  type StoreSettings,
} from '../types';
import {
  saveSitePage,
  saveStoreSettings,
  updateProductSeo,
} from '../lib/storeService';
import { ProductVisual } from './ProductVisual';

export type SeoSection = 'google' | 'technical' | 'social' | 'local';

interface SeoManagerPanelProps {
  products: Product[];
  blogPosts: BlogPost[];
  sitePages: SitePagesMap;
  storeSettings: StoreSettings;
  isPreviewCatalog: boolean;
  initialSection?: SeoSection;
  onProductsChanged: () => Promise<void>;
  onPagesChanged: () => Promise<void>;
  onSettingsChanged: () => Promise<void>;
  onOpenBlogTab: () => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

const PAGE_LABELS: { id: SitePageId; label: string; path: string }[] = [
  { id: 'home', label: 'Home Page', path: '/' },
  { id: 'about', label: 'About Us', path: '/?view=about' },
  { id: 'policy', label: 'Store & Privacy Policy', path: '/?view=policy' },
  { id: 'returns', label: 'Return & Refund Policy', path: '/?view=returns' },
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function downloadTextFile(filename: string, content: string, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function LengthBadge({
  length,
  min,
  max,
}: {
  length: number;
  min: number;
  max: number;
}) {
  const state =
    length === 0
      ? 'Auto'
      : length >= min && length <= max
      ? 'Good'
      : length < min
      ? 'Short'
      : 'Long';
  return (
    <span className="font-mono-num text-[11px] text-ink-muted">
      {length}/{max} ·{' '}
      <span
        className={
          state === 'Good'
            ? 'text-ink font-semibold'
            : state === 'Long'
            ? 'text-red-700 font-medium'
            : 'text-ink-muted'
        }
      >
        {state}
      </span>
    </span>
  );
}

function GooglePreview({
  title,
  url,
  description,
}: {
  title: string;
  url: string;
  description: string;
}) {
  return (
    <div className="p-4 rounded-lg bg-canvas border border-border-hairline space-y-1">
      <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-muted mb-1.5">
        Google Search Preview
      </p>
      <p className="text-xs text-ink-muted truncate">{url}</p>
      <p className="text-base font-medium text-ink leading-snug line-clamp-1">
        {title || 'bazaar.pk – Online Shopping in Pakistan'}
      </p>
      <p className="text-xs text-ink-muted leading-relaxed line-clamp-2">
        {description ||
          'Shop kitchenware, perfumes, jewelry, hangers, t-shirts, and beauty essentials on bazaar.pk.'}
      </p>
    </div>
  );
}

export function SeoManagerPanel({
  products,
  blogPosts,
  sitePages,
  storeSettings,
  isPreviewCatalog,
  initialSection,
  onProductsChanged,
  onPagesChanged,
  onSettingsChanged,
  onOpenBlogTab,
  onNotice,
  onError,
}: SeoManagerPanelProps) {
  const [section, setSection] = useState<SeoSection>(initialSection || 'google');
  const [googleSub, setGoogleSub] = useState<'pages' | 'products'>('pages');

  useEffect(() => {
    if (initialSection) setSection(initialSection);
  }, [initialSection]);

  // Page SEO state
  const [selectedPageId, setSelectedPageId] = useState<SitePageId>('home');
  const [pageSeoTitle, setPageSeoTitle] = useState('');
  const [pageSeoDesc, setPageSeoDesc] = useState('');
  const [pageSeoKeywords, setPageSeoKeywords] = useState('');
  const [savingPageSeo, setSavingPageSeo] = useState(false);

  // Product SEO state
  const [prodSearch, setProdSearch] = useState('');
  const [prodFilter, setProdFilter] = useState<'all' | 'custom' | 'auto'>('all');
  const [editingProd, setEditingProd] = useState<Product | null>(null);
  const [prodSeoTitle, setProdSeoTitle] = useState('');
  const [prodSeoDesc, setProdSeoDesc] = useState('');
  const [prodSeoKeywords, setProdSeoKeywords] = useState('');
  const [savingProdSeo, setSavingProdSeo] = useState(false);

  // Social / Global SEO state
  const [globalTitle, setGlobalTitle] = useState('');
  const [globalDesc, setGlobalDesc] = useState('');
  const [globalKeywords, setGlobalKeywords] = useState('');
  const [globalOgImage, setGlobalOgImage] = useState('');
  const [savingSocial, setSavingSocial] = useState(false);

  // Technical SEO state
  const [verificationTag, setVerificationTag] = useState('');
  const [customRobots, setCustomRobots] = useState('');
  const [seoNoIndex, setSeoNoIndex] = useState(false);
  const [savingTech, setSavingTech] = useState(false);

  // Local PK SEO state
  const [storeName, setStoreName] = useState('');
  const [localCity, setLocalCity] = useState('');
  const [savingLocal, setSavingLocal] = useState(false);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const rawDomain = storeSettings.liveDomain?.trim();
  const origin =
    rawDomain && /^https?:\/\//i.test(rawDomain)
      ? rawDomain.replace(/\/+$/, '')
      : typeof window !== 'undefined'
      ? window.location.origin
      : LIVE_STORE_URL;

  useEffect(() => {
    const page = sitePages[selectedPageId];
    setPageSeoTitle(page.seoTitle ?? '');
    setPageSeoDesc(page.seoDescription ?? '');
    setPageSeoKeywords(page.seoKeywords ?? '');
  }, [selectedPageId, sitePages]);

  useEffect(() => {
    setGlobalTitle(storeSettings.defaultSeoTitle ?? '');
    setGlobalDesc(storeSettings.defaultSeoDescription ?? '');
    setGlobalKeywords(storeSettings.defaultSeoKeywords ?? '');
    setGlobalOgImage(storeSettings.ogImageUrl ?? '');
    setVerificationTag(storeSettings.googleSiteVerification ?? '');
    setCustomRobots(storeSettings.robotsTxt ?? '');
    setSeoNoIndex(Boolean(storeSettings.seoNoIndex));
    setStoreName(storeSettings.storeName || 'bazaar.pk');
    setLocalCity(storeSettings.localSeoCity || 'Karachi, Pakistan');
  }, [storeSettings]);

  const openProductSeoEditor = (product: Product) => {
    setEditingProd(product);
    setProdSeoTitle(product.seoTitle ?? '');
    setProdSeoDesc(product.seoDescription ?? '');
    setProdSeoKeywords(product.seoKeywords ?? '');
  };

  const applyRecommendedProductSeo = (product: Product) => {
    setProdSeoTitle(
      `${product.title} – ${formatPKR(product.price)} | ${storeName || 'bazaar.pk'}`.slice(
        0,
        MAX_LENGTHS.seoTitle
      )
    );
    setProdSeoDesc(
      `Buy ${product.brand} ${product.title} in Pakistan. ${product.description
        .slice(0, 95)
        .trim()} ${product.deliveryTag} & Cash on Delivery.`.slice(
        0,
        MAX_LENGTHS.seoDescription
      )
    );
    setProdSeoKeywords(
      `${product.title}, ${product.brand}, ${product.category} Pakistan, buy ${product.title} online, ${product.sku}, ${storeName || 'bazaar.pk'}`.slice(
        0,
        MAX_LENGTHS.seoKeywords
      )
    );
  };

  const handleSavePageSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPageSeo(true);
    try {
      await saveSitePage(selectedPageId, {
        ...sitePages[selectedPageId],
        seoTitle: pageSeoTitle.trim(),
        seoDescription: pageSeoDesc.trim(),
        seoKeywords: pageSeoKeywords.trim(),
      });
      await onPagesChanged();
      const label =
        PAGE_LABELS.find((p) => p.id === selectedPageId)?.label ?? 'Page';
      onNotice(`${label} Google SEO saved live.`);
    } catch {
      onError('Unable to save page SEO. Please check field lengths.');
    } finally {
      setSavingPageSeo(false);
    }
  };

  const handleSaveProductSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProd) return;
    if (editingProd.isPreview) {
      onError('Save your product live first before editing SEO.');
      return;
    }
    setSavingProdSeo(true);
    try {
      await updateProductSeo(editingProd.id, {
        seoTitle: prodSeoTitle.trim(),
        seoDescription: prodSeoDesc.trim(),
        seoKeywords: prodSeoKeywords.trim(),
      });
      await onProductsChanged();
      onNotice(`SEO updated for "${editingProd.title}".`);
      setEditingProd(null);
    } catch {
      onError('Unable to save product SEO right now.');
    } finally {
      setSavingProdSeo(false);
    }
  };

  const handleSaveSocialSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSocial(true);
    try {
      await saveStoreSettings({
        ...storeSettings,
        defaultSeoTitle: globalTitle.trim(),
        defaultSeoDescription: globalDesc.trim(),
        defaultSeoKeywords: globalKeywords.trim(),
        ogImageUrl: globalOgImage.trim(),
      });
      await onSettingsChanged();
      onNotice('Social & OpenGraph SEO saved live.');
    } catch {
      onError('Unable to save Social SEO settings.');
    } finally {
      setSavingSocial(false);
    }
  };

  const handleSaveTechSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingTech(true);
    try {
      await saveStoreSettings({
        ...storeSettings,
        googleSiteVerification: verificationTag.trim(),
        robotsTxt: customRobots.trim(),
        seoNoIndex,
      });
      await onSettingsChanged();
      onNotice('Technical SEO settings saved live.');
    } catch {
      onError('Unable to save Technical SEO settings.');
    } finally {
      setSavingTech(false);
    }
  };

  const handleSaveLocalSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLocal(true);
    try {
      await saveStoreSettings({
        ...storeSettings,
        storeName: storeName.trim() || 'bazaar.pk',
        localSeoCity: localCity.trim() || 'Karachi, Pakistan',
      });
      await onSettingsChanged();
      onNotice('Local Pakistan SEO & Schema saved live.');
    } catch {
      onError('Unable to save Local SEO settings.');
    } finally {
      setSavingLocal(false);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return products.filter((p) => {
      const hasCustom = Boolean(
        p.seoTitle?.trim() || p.seoDescription?.trim() || p.seoKeywords?.trim()
      );
      if (prodFilter === 'custom' && !hasCustom) return false;
      if (prodFilter === 'auto' && hasCustom) return false;
      if (q) {
        const hay = `${p.title} ${p.sku} ${p.brand} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, prodSearch, prodFilter]);

  const customPageCount = PAGE_LABELS.filter(({ id }) => {
    const p = sitePages[id];
    return Boolean(
      p.seoTitle?.trim() || p.seoDescription?.trim() || p.seoKeywords?.trim()
    );
  }).length;

  const customProdCount = products.filter((p) =>
    Boolean(
      p.seoTitle?.trim() || p.seoDescription?.trim() || p.seoKeywords?.trim()
    )
  ).length;

  const sitemapXml = useMemo(() => {
    const urls = [
      `${origin}/`,
      `${origin}/?view=about`,
      `${origin}/?view=policy`,
      `${origin}/?view=returns`,
      `${origin}/?view=blog`,
      ...products
        .filter((p) => p.active)
        .map((p) => `${origin}/?product=${encodeURIComponent(p.id)}`),
      ...blogPosts
        .filter((b) => b.published)
        .map((b) => `${origin}/?blog=${encodeURIComponent(b.slug)}`),
    ];
    const items = urls
      .map(
        (u) =>
          `  <url>\n    <loc>${escapeXml(u)}</loc>\n    <changefreq>weekly</changefreq>\n  </url>`
      )
      .join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>`;
  }, [origin, products, blogPosts]);

  const effectiveRobotsTxt =
    customRobots.trim() ||
    `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml`;

  const localSchemaJson = useMemo(
    () =>
      JSON.stringify(
        {
          '@context': 'https://schema.org',
          '@type': 'OnlineStore',
          name: storeName || 'bazaar.pk',
          url: `${origin}/`,
          email: storeSettings.supportEmail || 'support@bazaar.pk',
          telephone: storeSettings.supportPhone || '+92 306 5568912',
          address: {
            '@type': 'PostalAddress',
            addressLocality: localCity || 'Karachi, Pakistan',
            addressCountry: 'PK',
          },
          areaServed: { '@type': 'Country', name: 'Pakistan' },
          currenciesAccepted: 'PKR',
          paymentAccepted: 'Cash on Delivery, EasyPaisa, JazzCash, Card',
        },
        null,
        2
      ),
    [origin, storeName, localCity, storeSettings.supportEmail, storeSettings.supportPhone]
  );

  const auditChecks = useMemo(
    () => [
      {
        label: 'HTTPS live domain connected',
        ok: /^https:\/\//i.test(origin),
        detail: origin,
      },
      {
        label: 'Search indexing enabled',
        ok: !seoNoIndex,
        detail: seoNoIndex ? 'Currently blocked (noindex)' : 'index, follow active',
      },
      {
        label: 'Google Search Console verification meta tag',
        ok: Boolean(verificationTag.trim()),
        detail: verificationTag.trim() ? 'Tag injected on homepage' : 'Add your Google token below',
      },
      {
        label: 'Default meta title & description set',
        ok: Boolean(globalTitle.trim() && globalDesc.trim()),
        detail: globalTitle.trim() ? 'Custom global defaults active' : 'Using automatic store defaults',
      },
      {
        label: 'OpenGraph share image configured',
        ok: Boolean(globalOgImage.trim()),
        detail: globalOgImage.trim() ? 'Custom social image active' : 'Using default banner image',
      },
      {
        label: 'Products with custom SEO metadata',
        ok: customProdCount > 0,
        detail: `${customProdCount} / ${products.length} customized`,
      },
    ],
    [origin, seoNoIndex, verificationTag, globalTitle, globalDesc, globalOgImage, customProdCount, products.length]
  );

  const handleCopy = async (key: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      onNotice(`${label} copied.`);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      onError('Copy failed — please select and copy manually.');
    }
  };

  const activePageMeta =
    PAGE_LABELS.find((p) => p.id === selectedPageId) ?? PAGE_LABELS[0];

  const sharePreviewImage =
    globalOgImage.trim() ||
    '/src/assets/images/hero_lifestyle_monochrome_1797862525794.jpg';

  return (
    <section className="space-y-6">
      {/* Compact SEO Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-surface border border-border-hairline rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-border-hairline">
        <div className="p-4 sm:p-5">
          <p className="text-xs text-ink-muted mb-1">Pages SEO</p>
          <p className="font-mono-num text-xl sm:text-2xl font-bold text-ink">
            {customPageCount} / {PAGE_LABELS.length}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs text-ink-muted mb-1">Products SEO</p>
          <p className="font-mono-num text-xl sm:text-2xl font-bold text-ink">
            {customProdCount} / {products.length}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs text-ink-muted mb-1">Indexing</p>
          <p className="font-mono-num text-sm sm:text-base font-bold text-ink mt-1">
            {seoNoIndex ? 'Paused' : 'Live'}
          </p>
        </div>
        <div className="p-4 sm:p-5 flex items-center justify-between gap-2">
          <div>
            <p className="text-xs text-ink-muted mb-1">Blog Guides</p>
            <p className="font-mono-num text-xl sm:text-2xl font-bold text-ink">
              {blogPosts.filter((b) => b.published).length}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenBlogTab}
            className="text-xs font-semibold text-ink underline underline-offset-4 hover:opacity-75 cursor-pointer whitespace-nowrap"
          >
            Blog
          </button>
        </div>
      </div>

      {/* 4 Separate SEO Suite Sections */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(
          [
            { id: 'google', label: 'Google SEO', desc: 'Pages & Products', icon: Globe },
            { id: 'technical', label: 'Technical SEO', desc: 'Sitemap, Robots & Tags', icon: Wrench },
            { id: 'social', label: 'Social / OG SEO', desc: 'WhatsApp & Facebook', icon: Share2 },
            { id: 'local', label: 'Local / PK SEO', desc: 'Schema & City', icon: MapPin },
          ] as const
        ).map(({ id, label, desc, icon: Icon }) => {
          const active = section === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                active
                  ? 'bg-ink text-white border-ink'
                  : 'bg-surface text-ink border-border-hairline hover:border-ink/50'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-xs font-semibold truncate">{label}</span>
              </div>
              <p
                className={`text-[11px] truncate ${
                  active ? 'text-white/75' : 'text-ink-muted'
                }`}
              >
                {desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: GOOGLE / ON-PAGE SEO */}
      {section === 'google' && (
        <div className="space-y-5">
          <div className="flex items-center gap-1.5 p-1 bg-stone rounded-lg max-w-xs">
            <button
              type="button"
              onClick={() => setGoogleSub('pages')}
              className={`flex-1 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                googleSub === 'pages'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Pages SEO
            </button>
            <button
              type="button"
              onClick={() => setGoogleSub('products')}
              className={`flex-1 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                googleSub === 'products'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Products SEO
            </button>
          </div>

          {googleSub === 'pages' ? (
            <div className="max-w-3xl space-y-4">
              <div className="flex items-center gap-1.5 p-1 bg-stone rounded-lg overflow-x-auto no-scrollbar">
                {PAGE_LABELS.map(({ id, label }) => {
                  const active = selectedPageId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedPageId(id)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-surface text-ink border border-border-hairline shadow-xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <form
                onSubmit={handleSavePageSeo}
                className="bg-surface border border-border-hairline rounded-lg p-6 sm:p-8 space-y-5"
              >
                <GooglePreview
                  title={pageSeoTitle || sitePages[selectedPageId].title}
                  url={`${origin}${activePageMeta.path}`}
                  description={pageSeoDesc || sitePages[selectedPageId].subtitle}
                />

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="cpanel-page-seo-title"
                      className="text-xs font-semibold text-ink uppercase tracking-wide"
                    >
                      Meta Title
                    </label>
                    <LengthBadge length={pageSeoTitle.length} min={30} max={60} />
                  </div>
                  <input
                    id="cpanel-page-seo-title"
                    type="text"
                    maxLength={MAX_LENGTHS.seoTitle}
                    value={pageSeoTitle}
                    onChange={(e) => setPageSeoTitle(e.target.value)}
                    placeholder={`${activePageMeta.label} – ${storeName || 'bazaar.pk'}`}
                    className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="cpanel-page-seo-desc"
                      className="text-xs font-semibold text-ink uppercase tracking-wide"
                    >
                      Meta Description
                    </label>
                    <LengthBadge length={pageSeoDesc.length} min={120} max={160} />
                  </div>
                  <textarea
                    id="cpanel-page-seo-desc"
                    rows={3}
                    maxLength={MAX_LENGTHS.seoDescription}
                    value={pageSeoDesc}
                    onChange={(e) => setPageSeoDesc(e.target.value)}
                    placeholder="Concise summary for Google search results..."
                    className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none resize-y"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cpanel-page-seo-keywords"
                    className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
                  >
                    Keywords (comma-separated)
                  </label>
                  <input
                    id="cpanel-page-seo-keywords"
                    type="text"
                    maxLength={MAX_LENGTHS.seoKeywords}
                    value={pageSeoKeywords}
                    onChange={(e) => setPageSeoKeywords(e.target.value)}
                    placeholder="online shopping Pakistan, cash on delivery, bazaar.pk"
                    className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
                  />
                </div>

                <div className="pt-4 border-t border-border-hairline flex justify-end">
                  <button
                    type="submit"
                    disabled={savingPageSeo}
                    className="px-5 py-2.5 text-sm font-semibold bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover disabled:opacity-50 cursor-pointer"
                  >
                    {savingPageSeo ? 'Saving...' : 'Save page SEO'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="space-y-4">
              {isPreviewCatalog && (
                <div className="p-4 rounded-lg bg-surface border border-border-hairline text-xs text-ink-muted">
                  Save your products live to customize individual product SEO.
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative sm:w-80">
                  <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={prodSearch}
                    onChange={(e) => setProdSearch(e.target.value)}
                    placeholder="Search products by title, SKU, category..."
                    className="w-full h-10 pl-9 pr-3 text-sm bg-surface border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 bg-stone rounded-lg">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'custom', label: 'Custom SEO' },
                      { id: 'auto', label: 'Auto' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setProdFilter(f.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                        prodFilter === f.id
                          ? 'bg-surface text-ink shadow-xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-surface border border-border-hairline rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-canvas text-xs text-ink-muted border-b border-border-hairline">
                      <tr>
                        <th className="text-left font-medium px-5 py-3">Product</th>
                        <th className="text-left font-medium px-4 py-3">SKU</th>
                        <th className="text-left font-medium px-4 py-3">SEO Title</th>
                        <th className="text-left font-medium px-4 py-3">Status</th>
                        <th className="text-right font-medium px-5 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-hairline">
                      {filteredProducts.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-6 py-10 text-center text-ink-muted"
                          >
                            No products match your search.
                          </td>
                        </tr>
                      ) : (
                        filteredProducts.map((product) => {
                          const hasCustom = Boolean(
                            product.seoTitle?.trim() ||
                              product.seoDescription?.trim() ||
                              product.seoKeywords?.trim()
                          );
                          return (
                            <tr
                              key={product.id}
                              className="hover:bg-canvas/70 transition-colors"
                            >
                              <td className="px-5 py-3">
                                <div className="flex items-center gap-3 min-w-[200px]">
                                  <div className="w-10 h-10 rounded overflow-hidden bg-stone border border-border-hairline shrink-0">
                                    <ProductVisual
                                      src={product.imageUrl}
                                      alt={product.title}
                                      visualKey={product.visualKey}
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-medium text-ink truncate max-w-[220px]">
                                      {product.title}
                                    </p>
                                    <p className="text-xs text-ink-muted">
                                      {product.category} · {formatPKR(product.price)}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3 font-mono-num text-xs text-ink-muted whitespace-nowrap">
                                {product.sku}
                              </td>
                              <td className="px-4 py-3 text-xs text-ink-muted max-w-[240px] truncate">
                                {product.seoTitle?.trim() ||
                                  `${product.title} – ${formatPKR(product.price)} | bazaar.pk`}
                              </td>
                              <td className="px-4 py-3 text-xs whitespace-nowrap">
                                <span
                                  className={
                                    hasCustom ? 'text-ink font-semibold' : 'text-ink-muted'
                                  }
                                >
                                  {hasCustom ? 'Custom' : 'Auto'}
                                </span>
                              </td>
                              <td className="px-5 py-3 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => openProductSeoEditor(product)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-surface border border-border-hairline text-ink rounded-md hover:border-ink cursor-pointer"
                                >
                                  <Pencil className="w-3 h-3" />
                                  Edit SEO
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: TECHNICAL SEO */}
      {section === 'technical' && (
        <div className="space-y-6 max-w-4xl">
          {/* Technical Health Audit */}
          <div className="bg-surface border border-border-hairline rounded-lg p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-ink">
              Technical SEO Audit Checklist
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {auditChecks.map((check) => (
                <div
                  key={check.label}
                  className="p-3.5 rounded-lg bg-canvas border border-border-hairline flex items-start gap-2.5"
                >
                  {check.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-ink shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink">
                      {check.label}
                    </p>
                    <p className="text-[11px] text-ink-muted truncate mt-0.5">
                      {check.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Indexing + Google Search Console */}
          <form
            onSubmit={handleSaveTechSeo}
            className="bg-surface border border-border-hairline rounded-lg p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-start gap-2.5">
              <Code2 className="w-4 h-4 text-ink shrink-0 mt-1" />
              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  Google Search Console &amp; Crawl Directives
                </h3>
                <p className="text-xs text-ink-muted mt-0.5">
                  Paste your verification code from Google Search Console
                  (HTML tag method &rarr; content value only).
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="tech-gsc-token"
                className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
              >
                Google Site Verification Token
              </label>
              <input
                id="tech-gsc-token"
                type="text"
                maxLength={160}
                value={verificationTag}
                onChange={(e) => setVerificationTag(e.target.value)}
                placeholder="e.g. XyZ123_abcDEF..."
                className="w-full h-10 px-3.5 text-sm font-mono-num bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
              />
            </div>

            <label className="flex items-start gap-3 p-3.5 rounded-lg bg-canvas border border-border-hairline cursor-pointer">
              <input
                type="checkbox"
                checked={seoNoIndex}
                onChange={(e) => setSeoNoIndex(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-[#0a0a0a]"
              />
              <div>
                <p className="text-xs font-semibold text-ink">
                  Pause search engine indexing (noindex)
                </p>
                <p className="text-[11px] text-ink-muted mt-0.5">
                  Keep OFF for normal live stores so Google can rank all your
                  pages &amp; products.
                </p>
              </div>
            </label>

            <div>
              <label
                htmlFor="tech-robots"
                className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
              >
                Custom robots.txt Rules (saved in Firestore)
              </label>
              <textarea
                id="tech-robots"
                rows={4}
                maxLength={1200}
                value={customRobots}
                onChange={(e) => setCustomRobots(e.target.value)}
                placeholder={`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml`}
                className="w-full p-3 text-xs font-mono-num bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
              />
            </div>

            <div className="pt-4 border-t border-border-hairline flex justify-end">
              <button
                type="submit"
                disabled={savingTech}
                className="px-5 py-2.5 text-sm font-semibold bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover disabled:opacity-50 cursor-pointer"
              >
                {savingTech ? 'Saving...' : 'Save technical SEO'}
              </button>
            </div>
          </form>

          {/* Sitemap & Robots Files Download / Copy */}
          <div className="bg-surface border border-border-hairline rounded-lg p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-ink shrink-0" />
              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  Live sitemap.xml &amp; robots.txt Generator
                </h3>
                <p className="text-xs text-ink-muted">
                  Generated from your connected domain (<code>{origin}</code>),
                  all pages, active products, and blog guides.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink uppercase tracking-wide">
                  sitemap.xml
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy('sitemap', sitemapXml, 'sitemap.xml')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-canvas border border-border-hairline rounded-md hover:border-ink cursor-pointer"
                  >
                    {copiedKey === 'sitemap' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadTextFile('sitemap.xml', sitemapXml, 'application/xml')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-canvas border border-border-hairline rounded-md hover:border-ink cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </button>
                </div>
              </div>
              <textarea
                readOnly
                rows={6}
                value={sitemapXml}
                className="w-full p-3 text-xs font-mono-num bg-canvas border border-border-hairline rounded-md text-ink-muted"
              />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink uppercase tracking-wide">
                  robots.txt
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy('robots', effectiveRobotsTxt, 'robots.txt')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-canvas border border-border-hairline rounded-md hover:border-ink cursor-pointer"
                  >
                    {copiedKey === 'robots' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadTextFile('robots.txt', effectiveRobotsTxt)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-canvas border border-border-hairline rounded-md hover:border-ink cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </button>
                </div>
              </div>
              <textarea
                readOnly
                rows={4}
                value={effectiveRobotsTxt}
                className="w-full p-3 text-xs font-mono-num bg-canvas border border-border-hairline rounded-md text-ink-muted"
              />
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: SOCIAL / OPENGRAPH SEO */}
      {section === 'social' && (
        <form
          onSubmit={handleSaveSocialSeo}
          className="bg-surface border border-border-hairline rounded-lg p-6 sm:p-8 space-y-5 max-w-3xl"
        >
          <div>
            <h3 className="font-display text-lg font-bold text-ink">
              Social Share, WhatsApp &amp; OpenGraph SEO
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Controls how your link card looks when shared on WhatsApp,
              Facebook, Instagram, and X (Twitter).
            </p>
          </div>

          {/* Live WhatsApp / Facebook Card Preview */}
          <div className="rounded-xl border border-border-hairline overflow-hidden bg-canvas max-w-md">
            <div className="aspect-[16/9] bg-stone overflow-hidden">
              <img
                src={sharePreviewImage}
                alt="Social preview"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 space-y-1">
              <p className="text-[11px] uppercase tracking-wide text-ink-muted truncate">
                {origin.replace(/^https?:\/\//i, '')}
              </p>
              <p className="text-sm font-bold text-ink line-clamp-1">
                {globalTitle || `${storeName || 'bazaar.pk'} – Online Shopping in Pakistan`}
              </p>
              <p className="text-xs text-ink-muted line-clamp-2">
                {globalDesc ||
                  'Shop kitchen essentials, perfumes, jewelry, hangers, t-shirts, and beauty products with Cash on Delivery.'}
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="social-title"
                className="text-xs font-semibold text-ink uppercase tracking-wide"
              >
                Default Share / Site Title
              </label>
              <LengthBadge length={globalTitle.length} min={30} max={60} />
            </div>
            <input
              id="social-title"
              type="text"
              maxLength={MAX_LENGTHS.seoTitle}
              value={globalTitle}
              onChange={(e) => setGlobalTitle(e.target.value)}
              placeholder="bazaar.pk – Online Shopping in Pakistan"
              className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="social-desc"
                className="text-xs font-semibold text-ink uppercase tracking-wide"
              >
                Default Share Description
              </label>
              <LengthBadge length={globalDesc.length} min={120} max={160} />
            </div>
            <textarea
              id="social-desc"
              rows={3}
              maxLength={MAX_LENGTHS.seoDescription}
              value={globalDesc}
              onChange={(e) => setGlobalDesc(e.target.value)}
              placeholder="Shop curated essentials with Cash on Delivery across Pakistan..."
              className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none resize-y"
            />
          </div>

          <div>
            <label
              htmlFor="social-keywords"
              className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
            >
              Default Keywords
            </label>
            <input
              id="social-keywords"
              type="text"
              maxLength={MAX_LENGTHS.seoKeywords}
              value={globalKeywords}
              onChange={(e) => setGlobalKeywords(e.target.value)}
              placeholder="bazaar.pk, online shopping Pakistan, Cash on Delivery"
              className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="social-og-image"
              className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
            >
              OpenGraph Share Image URL
            </label>
            <input
              id="social-og-image"
              type="text"
              maxLength={MAX_LENGTHS.imageUrl}
              value={globalOgImage}
              onChange={(e) => setGlobalOgImage(e.target.value)}
              placeholder="https://... (leave blank for default banner)"
              className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div className="pt-4 border-t border-border-hairline flex justify-end">
            <button
              type="submit"
              disabled={savingSocial}
              className="px-5 py-2.5 text-sm font-semibold bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover disabled:opacity-50 cursor-pointer"
            >
              {savingSocial ? 'Saving...' : 'Save social SEO'}
            </button>
          </div>
        </form>
      )}

      {/* SECTION 4: LOCAL / PAKISTAN SEO & SCHEMA */}
      {section === 'local' && (
        <div className="space-y-6 max-w-3xl">
          <form
            onSubmit={handleSaveLocalSeo}
            className="bg-surface border border-border-hairline rounded-lg p-6 sm:p-8 space-y-5"
          >
            <div>
              <h3 className="font-display text-lg font-bold text-ink">
                Local &amp; Pakistan Business SEO
              </h3>
              <p className="text-xs text-ink-muted mt-0.5">
                Helps Google understand your Pakistani business name, city,
                currency (PKR), and Cash on Delivery options.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="local-store-name"
                  className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
                >
                  Store / Brand Name
                </label>
                <input
                  id="local-store-name"
                  type="text"
                  maxLength={80}
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="bazaar.pk"
                  className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="local-city"
                  className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
                >
                  Primary City / Region
                </label>
                <input
                  id="local-city"
                  type="text"
                  maxLength={80}
                  value={localCity}
                  onChange={(e) => setLocalCity(e.target.value)}
                  placeholder="Karachi, Pakistan"
                  className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-border-hairline flex justify-end">
              <button
                type="submit"
                disabled={savingLocal}
                className="px-5 py-2.5 text-sm font-semibold bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover disabled:opacity-50 cursor-pointer"
              >
                {savingLocal ? 'Saving...' : 'Save local SEO'}
              </button>
            </div>
          </form>

          <div className="bg-surface border border-border-hairline rounded-lg p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink">
                Live Schema.org JSON-LD (OnlineStore)
              </p>
              <button
                type="button"
                onClick={() => handleCopy('schema', localSchemaJson, 'JSON-LD schema')}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-canvas border border-border-hairline rounded-md hover:border-ink cursor-pointer"
              >
                {copiedKey === 'schema' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                Copy JSON-LD
              </button>
            </div>
            <pre className="p-4 rounded-lg bg-canvas border border-border-hairline text-[11px] font-mono-num text-ink-muted overflow-x-auto">
              {localSchemaJson}
            </pre>
          </div>
        </div>
      )}

      {/* Product SEO Modal */}
      {editingProd && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-fade-in"
          onClick={() => setEditingProd(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Edit SEO for ${editingProd.title}`}
        >
          <div
            className="bg-surface border border-border-hairline rounded-lg w-full max-w-xl max-h-[90vh] overflow-y-auto animate-rise-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-surface px-6 py-4 border-b border-border-hairline flex items-center justify-between">
              <div className="min-w-0 pr-3">
                <h3 className="font-display text-base font-bold text-ink truncate">
                  SEO: {editingProd.title}
                </h3>
                <p className="text-xs text-ink-muted font-mono-num">
                  {editingProd.sku} · {editingProd.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingProd(null)}
                aria-label="Close product SEO editor"
                className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-stone text-ink cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProductSeo} className="p-6 space-y-5">
              <GooglePreview
                title={
                  prodSeoTitle ||
                  `${editingProd.title} – ${formatPKR(editingProd.price)} | bazaar.pk`
                }
                url={`${origin}/?product=${encodeURIComponent(editingProd.id)}`}
                description={
                  prodSeoDesc ||
                  `${editingProd.brand} ${editingProd.title} in Pakistan. ${editingProd.description.slice(0, 110)}`
                }
              />

              <button
                type="button"
                onClick={() => applyRecommendedProductSeo(editingProd)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink underline underline-offset-4 hover:opacity-75 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Auto-fill recommended SEO
              </button>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="prod-seo-title"
                    className="text-xs font-semibold text-ink uppercase tracking-wide"
                  >
                    Meta Title
                  </label>
                  <LengthBadge length={prodSeoTitle.length} min={30} max={60} />
                </div>
                <input
                  id="prod-seo-title"
                  type="text"
                  maxLength={MAX_LENGTHS.seoTitle}
                  value={prodSeoTitle}
                  onChange={(e) => setProdSeoTitle(e.target.value)}
                  className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="prod-seo-desc"
                    className="text-xs font-semibold text-ink uppercase tracking-wide"
                  >
                    Meta Description
                  </label>
                  <LengthBadge length={prodSeoDesc.length} min={120} max={160} />
                </div>
                <textarea
                  id="prod-seo-desc"
                  rows={3}
                  maxLength={MAX_LENGTHS.seoDescription}
                  value={prodSeoDesc}
                  onChange={(e) => setProdSeoDesc(e.target.value)}
                  className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none resize-y"
                />
              </div>

              <div>
                <label
                  htmlFor="prod-seo-keywords"
                  className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
                >
                  Keywords (comma-separated)
                </label>
                <input
                  id="prod-seo-keywords"
                  type="text"
                  maxLength={MAX_LENGTHS.seoKeywords}
                  value={prodSeoKeywords}
                  onChange={(e) => setProdSeoKeywords(e.target.value)}
                  className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-border-hairline flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProd(null)}
                  className="px-4 py-2 text-sm font-medium text-ink-muted hover:text-ink cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProdSeo}
                  className="px-5 py-2.5 text-sm font-semibold bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover disabled:opacity-50 cursor-pointer"
                >
                  {savingProdSeo ? 'Saving...' : 'Save product SEO'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
