import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Globe2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { saveStoreSettings } from '../lib/storeService';
import { ADMIN_EMAIL, LIVE_STORE_URL, type StoreSettings } from '../types';

interface DomainPanelProps {
  storeSettings: StoreSettings;
  onSettingsChanged: () => Promise<void>;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export function DomainPanel({
  storeSettings,
  onSettingsChanged,
  onNotice,
  onError,
}: DomainPanelProps) {
  const [liveDomain, setLiveDomain] = useState(
    storeSettings.liveDomain || LIVE_STORE_URL
  );
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    setLiveDomain(storeSettings.liveDomain || LIVE_STORE_URL);
  }, [storeSettings.liveDomain]);

  const cleanDomainUrl =
    liveDomain.trim().replace(/\/+$/, '') || LIVE_STORE_URL;
  const bareHostname = cleanDomainUrl
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '');
  const privateAdminUrl = `${cleanDomainUrl}/?view=admin`;

  const copyValue = async (key: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      onNotice(`${label} copied.`);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      onError('Unable to copy automatically — please select and copy.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = liveDomain.trim().replace(/\/+$/, '');
    if (!trimmed) {
      onError('Enter a valid live website URL.');
      return;
    }
    const normalized = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    setSaving(true);
    try {
      await saveStoreSettings({
        ...storeSettings,
        liveDomain: normalized,
      });
      await onSettingsChanged();
      onNotice('Connected domain saved! Sitemap & SEO URLs updated.');
    } catch {
      onError('Unable to save domain settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Connected Domain Form */}
      <form
        onSubmit={handleSave}
        className="bg-surface border border-border-hairline rounded-lg p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-start gap-3">
          <Globe2 className="w-5 h-5 text-ink shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              Domain &amp; Netlify Hosting
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Connect your real Netlify link or custom domain (like{' '}
              <code>https://bazaar.pk</code>). All SEO canonicals, sitemaps, and
              social share links automatically use this address.
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="live-domain-input"
            className="block text-xs font-semibold uppercase tracking-wide text-ink"
          >
            Live Website URL
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="live-domain-input"
              type="text"
              maxLength={160}
              value={liveDomain}
              onChange={(e) => setLiveDomain(e.target.value)}
              placeholder="https://bazaar-pk-7o66.netlify.app"
              className="flex-1 h-11 px-3.5 text-sm font-mono-num bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
            />
            <button
              type="submit"
              disabled={saving}
              className="px-5 h-11 text-sm font-semibold bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {saving ? 'Saving...' : 'Save domain'}
            </button>
          </div>
          <p className="text-xs text-ink-muted">
            Current Netlify deploy:{' '}
            <a
              href={LIVE_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-num text-ink underline underline-offset-2 inline-flex items-center gap-1"
            >
              {LIVE_STORE_URL}
              <ExternalLink className="w-3 h-3" />
            </a>
          </p>
        </div>
      </form>

      {/* Private Admin Panel Direct Link */}
      <div className="bg-surface border border-border-hairline rounded-lg p-6 space-y-3">
        <div className="flex items-start gap-3">
          <Lock className="w-5 h-5 text-ink shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-base font-bold text-ink">
              Your Private Admin Panel Link
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Bookmark this link on your mobile &amp; laptop. Only{' '}
              <span className="font-semibold text-ink">{ADMIN_EMAIL}</span> can
              sign in and manage this store — everyone else is blocked.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            readOnly
            value={privateAdminUrl}
            className="flex-1 h-10 px-3 text-xs font-mono-num bg-canvas border border-border-hairline rounded-md text-ink"
          />
          <button
            type="button"
            onClick={() => copyValue('admin', privateAdminUrl, 'Admin link')}
            className="inline-flex items-center justify-center gap-1.5 px-4 h-10 text-xs font-semibold bg-ink text-white rounded-md hover:bg-neutral-800 cursor-pointer whitespace-nowrap"
          >
            {copied === 'admin' ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copied === 'admin' ? 'Copied' : 'Copy Admin Link'}
          </button>
        </div>
      </div>

      {/* Real Netlify Custom Domain DNS Guide */}
      <div className="bg-surface border border-border-hairline rounded-lg p-6 sm:p-8 space-y-5">
        <h3 className="font-display text-base font-bold text-ink">
          How to connect a real custom domain on Netlify (.com / .pk)
        </h3>

        <ol className="space-y-3 text-xs sm:text-sm text-ink-muted list-decimal list-inside">
          <li>
            Open your Netlify dashboard &rarr; select your site &rarr;{' '}
            <strong className="text-ink">Domain management</strong> &rarr;{' '}
            <strong className="text-ink">Add a domain</strong>.
          </li>
          <li>
            Type your purchased domain (e.g. <code>yourstore.pk</code> or{' '}
            <code>yourstore.com</code>) and verify ownership.
          </li>
          <li>
            At your domain registrar (PKNIC, Namecheap, GoDaddy), add these two
            exact DNS records:
          </li>
        </ol>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-lg bg-canvas border border-border-hairline space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-ink">
                A Record (Root @)
              </span>
              <button
                type="button"
                onClick={() => copyValue('arec', '75.2.60.5', 'A record IP')}
                className="text-xs font-medium text-ink underline cursor-pointer inline-flex items-center gap-1"
              >
                {copied === 'arec' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                Copy
              </button>
            </div>
            <p className="font-mono-num text-sm font-bold text-ink">
              75.2.60.5
            </p>
            <p className="text-[11px] text-ink-muted">Host / Name: <code>@</code></p>
          </div>

          <div className="p-4 rounded-lg bg-canvas border border-border-hairline space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-ink">
                CNAME Record (www)
              </span>
              <button
                type="button"
                onClick={() =>
                  copyValue(
                    'cname',
                    'bazaar-pk-7o66.netlify.app',
                    'CNAME target'
                  )
                }
                className="text-xs font-medium text-ink underline cursor-pointer inline-flex items-center gap-1"
              >
                {copied === 'cname' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                Copy
              </button>
            </div>
            <p className="font-mono-num text-xs sm:text-sm font-bold text-ink break-all">
              bazaar-pk-7o66.netlify.app
            </p>
            <p className="text-[11px] text-ink-muted">Host / Name: <code>www</code></p>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-canvas border border-border-hairline flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-ink shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs text-ink-muted">
            <p className="font-semibold text-ink">
              Required for Google Sign-In on your domain:
            </p>
            <p>
              In <strong>Firebase Console &rarr; Authentication &rarr; Settings &rarr; Authorized domains</strong>, add{' '}
              <code className="font-mono-num text-ink">{bareHostname}</code> so
              admin login works on both mobile and laptop.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
