import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  FileCode2,
  Globe,
  Pencil,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  formatPKR,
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

interface SeoManagerPanelProps {
  products: Product[];
  blogPosts: BlogPost[];
  sitePages: SitePagesMap;
  storeSettings: StoreSettings;
  isPreviewCatalog: boolean;
  onProductsChanged: () => Promise<void>;
  onPagesChanged: () => Promise<void>;
  onSettingsChanged: () => Promise<void>;
  onOpenBlogTab: () => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

type SeoSection = 'pages' | 'products' | 'global';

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
          'Shop curated essentials on bazaar.pk with Cash on Delivery and fast nationwide shipping.'}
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
  onProductsChanged,
  onPagesChanged,
  onSettingsChanged,
  onOpenBlogTab,
  onNotice,
  onError,
}: SeoManagerPanelProps) {
  const [section, setSection] = useState<SeoSection>('pages');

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

  // Global SEO defaults state
  const [globalTitle, setGlobalTitle] = useState('');
  const [globalDesc, setGlobalDesc] = useState('');
  const [globalKeywords, setGlobalKeywords] = useState('');
  const [globalOgImage, setGlobalOgImage] = useState('');
  const [savingGlobal, setSavingGlobal] = useState(false);

  // Clipboard feedback
  const [copiedKey, setCopiedKey] = useState<'sitemap' | 'robots' | null>(null);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://bazaar.pk';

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
  }, [storeSettings]);

  const openProductSeoEditor = (product: Product) => {
    setEditingProd(product);
    setProdSeoTitle(product.seoTitle ?? '');
    setProdSeoDesc(product.seoDescription ?? '');
    setProdSeoKeywords(product.seoKeywords ?? '');
  };

  const applyRecommendedProductSeo = (product: Product) => {
    setProdSeoTitle(
      `${product.title} – ${formatPKR(product.price)} | bazaar.pk`.slice(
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
      `${product.title}, ${product.brand}, ${product.category} Pakistan, buy ${product.title} online, ${product.sku}, bazaar.pk`.slice(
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
      onNotice(`${label} SEO saved and applied live.`);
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
      onError(
        'Publish the starter catalog first so you can save live SEO for this product.'
      );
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

  const handleSaveGlobalSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGlobal(true);
    try {
      await saveStoreSettings({
        ...storeSettings,
        defaultSeoTitle: globalTitle.trim(),
        defaultSeoDescription: globalDesc.trim(),
        defaultSeoKeywords: globalKeywords.trim(),
        ogImageUrl: globalOgImage.trim(),
      });
      await onSettingsChanged();
      onNotice('Global SEO defaults saved and applied live.');
    } catch {
      onError('Unable to save global SEO defaults.');
    } finally {
      setSavingGlobal(false);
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
        (u) => `  <url>\n    <loc>${escapeXml(u)}</loc>\n    <changefreq>weekly</changefreq>\n  </url>`
      )
      .join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>`;
  }, [origin, products, blogPosts]);

  const robotsTxt = useMemo(
    () =>
      `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml`,
    [origin]
  );

  const handleCopy = async (key: 'sitemap' | 'robots', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      onNotice(
        key === 'sitemap' ? 'sitemap.xml copied.' : 'robots.txt copied.'
      );
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      onError('Copy failed — please select and copy the text manually.');
    }
  };

  const activePageMeta =
    PAGE_LABELS.find((p) => p.id === selectedPageId) ?? PAGE_LABELS[0];

  return (
    <section className="space-y-6">
      {/* Compact SEO Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 bg-surface border border-border-hairline rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-border-hairline">
        <div className="p-5">
          <p className="text-xs text-ink-muted mb-1">Pages with custom SEO</p>
          <p className="font-mono-num text-2xl font-bold text-ink">
            {customPageCount} / {PAGE_LABELS.length}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-ink-muted mb-1">Products with custom SEO</p>
          <p className="font-mono-num text-2xl font-bold text-ink">
            {customProdCount} / {products.length}
          </p>
        </div>
        <div className="p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-ink-muted mb-1">Blog articles</p>
            <p className="font-mono-num text-2xl font-bold text-ink">
              {blogPosts.filter((b) => b.published).length}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenBlogTab}
            className="text-xs font-semibold text-ink underline underline-offset-4 hover:opacity-75 cursor-pointer whitespace-nowrap"
          >
            Edit blog SEO
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-stone rounded-lg overflow-x-auto no-scrollbar max-w-xl">
        {(
          [
            { id: 'pages', label: 'Pages SEO' },
            { id: 'products', label: 'Products SEO' },
            { id: 'global', label: 'Global & Sitemap' },
          ] as const
        ).map((item) => {
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`flex-1 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-emerald-brand text-white'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* PAGES SEO */}
      {section === 'pages' && (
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
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-ink shrink-0" />
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  {activePageMeta.label} SEO
                </h2>
                <p className="text-xs text-ink-muted">
                  Customize how Google displays this page. Leave blank to use
                  automatic defaults.
                </p>
              </div>
            </div>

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
                placeholder={`${activePageMeta.label} – bazaar.pk`}
                className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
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
                placeholder="Write a concise 1–2 sentence summary for Google search results..."
                className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none resize-y"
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
                placeholder="online shopping Pakistan, bazaar.pk, cash on delivery"
                className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
              />
            </div>

            <div className="pt-4 border-t border-border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-ink-muted">
                Saved directly to Firestore and applied live immediately.
              </p>
              <button
                type="submit"
                disabled={savingPageSeo}
                className="px-5 py-2.5 text-sm font-semibold bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {savingPageSeo ? 'Saving...' : 'Save page SEO'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PRODUCTS SEO */}
      {section === 'products' && (
        <div className="space-y-4">
          {isPreviewCatalog && (
            <div className="p-4 rounded-lg bg-surface border border-border-hairline text-xs text-ink-muted">
              Publish the starter catalog from Overview first to edit live SEO
              metadata on those items.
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
                className="w-full h-10 pl-9 pr-3 text-sm bg-surface border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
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
                                hasCustom
                                  ? 'text-ink font-semibold'
                                  : 'text-ink-muted'
                              }
                            >
                              {hasCustom ? 'Custom SEO' : 'Auto'}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openProductSeoEditor(product)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-surface border border-border-hairline text-ink rounded-md hover:border-ink transition-colors cursor-pointer"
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

      {/* GLOBAL SEO & SITEMAP */}
      {section === 'global' && (
        <div className="max-w-3xl space-y-6">
          <form
            onSubmit={handleSaveGlobalSeo}
            className="bg-surface border border-border-hairline rounded-lg p-6 sm:p-8 space-y-5"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-ink">
                Global Default SEO &amp; Social Share
              </h2>
              <p className="text-xs text-ink-muted mt-1">
                Used as the fallback title, description, keywords, and preview
                image when a page doesn’t have its own custom SEO.
              </p>
            </div>

            <GooglePreview
              title={
                globalTitle ||
                'bazaar.pk – Online Shopping & Fast Delivery in Pakistan'
              }
              url={`${origin}/`}
              description={
                globalDesc ||
                'Shop electronics, watches, fragrance, kitchenware, apparel, and home goods on bazaar.pk with Cash on Delivery.'
              }
            />

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="global-seo-title"
                  className="text-xs font-semibold text-ink uppercase tracking-wide"
                >
                  Default Site Title
                </label>
                <LengthBadge length={globalTitle.length} min={30} max={60} />
              </div>
              <input
                id="global-seo-title"
                type="text"
                maxLength={MAX_LENGTHS.seoTitle}
                value={globalTitle}
                onChange={(e) => setGlobalTitle(e.target.value)}
                placeholder="bazaar.pk – Online Shopping & Fast Delivery in Pakistan"
                className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="global-seo-desc"
                  className="text-xs font-semibold text-ink uppercase tracking-wide"
                >
                  Default Meta Description
                </label>
                <LengthBadge length={globalDesc.length} min={120} max={160} />
              </div>
              <textarea
                id="global-seo-desc"
                rows={3}
                maxLength={MAX_LENGTHS.seoDescription}
                value={globalDesc}
                onChange={(e) => setGlobalDesc(e.target.value)}
                placeholder="Shop quality watches, fragrance, kitchenware, fashion, and home essentials across Pakistan..."
                className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none resize-y"
              />
            </div>

            <div>
              <label
                htmlFor="global-seo-keywords"
                className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
              >
                Default Keywords
              </label>
              <input
                id="global-seo-keywords"
                type="text"
                maxLength={MAX_LENGTHS.seoKeywords}
                value={globalKeywords}
                onChange={(e) => setGlobalKeywords(e.target.value)}
                placeholder="bazaar.pk, online shopping Pakistan, Cash on Delivery"
                className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="global-og-image"
                className="block text-xs font-semibold text-ink uppercase tracking-wide mb-1.5"
              >
                Default Social Share Image URL (optional)
              </label>
              <input
                id="global-og-image"
                type="text"
                maxLength={MAX_LENGTHS.imageUrl}
                value={globalOgImage}
                onChange={(e) => setGlobalOgImage(e.target.value)}
                placeholder="https://... (leave blank for default banner)"
                className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
              />
            </div>

            <div className="pt-4 border-t border-border-hairline flex justify-end">
              <button
                type="submit"
                disabled={savingGlobal}
                className="px-5 py-2.5 text-sm font-semibold bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors disabled:opacity-50 cursor-pointer"
              >
                {savingGlobal ? 'Saving...' : 'Save global SEO'}
              </button>
            </div>
          </form>

          {/* Auto Sitemap & Robots */}
          <div className="bg-surface border border-border-hairline rounded-lg p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-ink shrink-0" />
              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  Live Sitemap &amp; Robots Generator
                </h3>
                <p className="text-xs text-ink-muted">
                  Generated automatically from your current domain ({origin}),
                  pages, active products, and published blog articles.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink uppercase tracking-wide">
                  sitemap.xml
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('sitemap', sitemapXml)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-canvas border border-border-hairline rounded-md hover:border-ink cursor-pointer"
                >
                  {copiedKey === 'sitemap' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedKey === 'sitemap' ? 'Copied' : 'Copy sitemap.xml'}
                </button>
              </div>
              <textarea
                readOnly
                rows={7}
                value={sitemapXml}
                className="w-full p-3 text-xs font-mono-num bg-canvas border border-border-hairline rounded-md text-ink-muted"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink uppercase tracking-wide">
                  robots.txt
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('robots', robotsTxt)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-canvas border border-border-hairline rounded-md hover:border-ink cursor-pointer"
                >
                  {copiedKey === 'robots' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedKey === 'robots' ? 'Copied' : 'Copy robots.txt'}
                </button>
              </div>
              <textarea
                readOnly
                rows={4}
                value={robotsTxt}
                className="w-full p-3 text-xs font-mono-num bg-canvas border border-border-hairline rounded-md text-ink-muted"
              />
            </div>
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
                  placeholder={`${editingProd.title} – ${formatPKR(editingProd.price)} | bazaar.pk`}
                  className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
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
                  placeholder="Describe this product clearly for Google shoppers..."
                  className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none resize-y"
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
                  placeholder={`${editingProd.title}, ${editingProd.brand}, Pakistan`}
                  className="w-full h-10 px-3.5 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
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
                  className="px-5 py-2.5 text-sm font-semibold bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors disabled:opacity-50 cursor-pointer"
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
