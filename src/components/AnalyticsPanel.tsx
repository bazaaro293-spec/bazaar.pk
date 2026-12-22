import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Eye,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trash2,
  Users,
} from 'lucide-react';
import {
  formatPKR,
  type Order,
  type PageViewRecord,
  type StoreSettings,
} from '../types';
import {
  clearPageViews,
  fetchRecentPageViews,
  saveStoreSettings,
} from '../lib/storeService';

interface AnalyticsPanelProps {
  orders: Order[];
  storeSettings: StoreSettings;
  onSettingsChanged: () => Promise<void>;
  onOpenOrders: () => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

function formatVisitTime(value?: PageViewRecord['createdAt']): string {
  if (!value) return 'Just now';
  const date =
    typeof (value as { toDate?: () => Date }).toDate === 'function'
      ? (value as { toDate: () => Date }).toDate()
      : (value as Date);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-PK', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function AnalyticsPanel({
  orders,
  storeSettings,
  onSettingsChanged,
  onOpenOrders,
  onNotice,
  onError,
}: AnalyticsPanelProps) {
  const [views, setViews] = useState<PageViewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingControl, setSavingControl] = useState(false);
  const [clearing, setClearing] = useState(false);

  const loadViews = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await fetchRecentPageViews(250);
      setViews(rows);
    } catch {
      onError('Unable to load traffic analytics from Firebase.');
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    void loadViews();
  }, [loadViews]);

  const stats = useMemo(() => {
    const todayKey = getTodayKey();
    const todayViews = views.filter((v) => v.dayKey === todayKey).length;
    const uniqueVisitors = new Set(views.map((v) => v.visitorKey)).size;
    const mobileCount = views.filter((v) => v.device === 'mobile').length;
    const desktopCount = views.filter((v) => v.device === 'desktop').length;

    const sourceMap = new Map<string, number>();
    const pageMap = new Map<string, number>();
    for (const v of views) {
      sourceMap.set(v.source, (sourceMap.get(v.source) ?? 0) + 1);
      pageMap.set(v.pageLabel, (pageMap.get(v.pageLabel) ?? 0) + 1);
    }

    const sources = Array.from(sourceMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const topPages = Array.from(pageMap.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const confirmedRevenue = orders
      .filter((o) => o.status !== 'Cancelled' && o.status !== 'Pending')
      .reduce((sum, o) => sum + o.total, 0);

    return {
      totalViews: views.length,
      todayViews,
      uniqueVisitors,
      mobileCount,
      desktopCount,
      sources,
      topPages,
      pendingOrders,
      confirmedRevenue,
    };
  }, [views, orders]);

  const handleToggleControl = async (
    field: 'ordersEnabled' | 'maintenanceMode',
    nextVal: boolean
  ) => {
    setSavingControl(true);
    try {
      await saveStoreSettings({
        ...storeSettings,
        [field]: nextVal,
      });
      await onSettingsChanged();
      onNotice(
        field === 'ordersEnabled'
          ? nextVal
            ? 'Orders are now OPEN on your storefront.'
            : 'Orders are now PAUSED on your storefront.'
          : nextVal
          ? 'Maintenance Mode enabled — visitors see a pause screen.'
          : 'Storefront is LIVE for all visitors.'
      );
    } catch {
      onError('Could not update traffic control setting in Firebase.');
    } finally {
      setSavingControl(false);
    }
  };

  const handleClearLog = async () => {
    if (views.length === 0) return;
    setClearing(true);
    try {
      await clearPageViews(views.map((v) => v.id));
      setViews([]);
      onNotice('Cleared recent traffic log from Firebase.');
    } catch {
      onError('Unable to clear traffic records.');
    } finally {
      setClearing(false);
    }
  };

  const maxSource = Math.max(1, ...stats.sources.map((s) => s.count));
  const maxPage = Math.max(1, ...stats.topPages.map((p) => p.count));
  const ordersEnabled = storeSettings.ordersEnabled !== false;
  const maintenanceMode = Boolean(storeSettings.maintenanceMode);

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-ink">
            Traffic &amp; Analytics
          </h2>
          <p className="text-sm text-ink-muted mt-0.5">
            Live Firebase visitor data, traffic sources, devices, and order controls.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadViews()}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md border border-border-hairline bg-surface text-ink hover:bg-canvas cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh live stats
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-surface border border-border-hairline rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-border-hairline">
        <div className="p-5">
          <div className="flex items-center gap-1.5 text-xs text-ink-muted mb-1">
            <Eye className="w-3.5 h-3.5" />
            <span>Website views</span>
          </div>
          <p className="font-mono-num text-2xl font-bold text-ink">
            {stats.totalViews}
          </p>
          <p className="text-xs text-ink-muted mt-1">
            Recent 250 tracked visits
          </p>
        </div>

        <div className="p-5">
          <div className="flex items-center gap-1.5 text-xs text-ink-muted mb-1">
            <Activity className="w-3.5 h-3.5" />
            <span>Today&apos;s views</span>
          </div>
          <p className="font-mono-num text-2xl font-bold text-ink">
            {stats.todayViews}
          </p>
          <p className="text-xs text-ink-muted mt-1">
            {getTodayKey()}
          </p>
        </div>

        <div className="p-5">
          <div className="flex items-center gap-1.5 text-xs text-ink-muted mb-1">
            <Users className="w-3.5 h-3.5" />
            <span>Unique visitors</span>
          </div>
          <p className="font-mono-num text-2xl font-bold text-ink">
            {stats.uniqueVisitors}
          </p>
          <p className="text-xs text-ink-muted mt-1">
            Anonymous browser count
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenOrders}
          className="p-5 text-left hover:bg-canvas transition-colors cursor-pointer"
        >
          <p className="text-xs text-ink-muted mb-1">Orders awaiting confirm</p>
          <p
            className={`font-mono-num text-2xl font-bold ${
              stats.pendingOrders > 0 ? 'text-amber-700' : 'text-ink'
            }`}
          >
            {stats.pendingOrders}
          </p>
          <p className="text-xs text-ink-muted mt-1">
            Confirmed revenue: {formatPKR(stats.confirmedRevenue)}
          </p>
        </button>
      </div>

      {/* Firebase Traffic & Orders Control */}
      <section className="bg-surface border border-border-hairline rounded-lg p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-ink" />
          <h3 className="font-display text-base font-bold text-ink">
            Live Store &amp; Traffic Control
          </h3>
        </div>
        <p className="text-xs text-ink-muted">
          Saved directly to Firebase Firestore and applied immediately for all visitors.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg border border-border-hairline bg-canvas flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-ink">Accept new orders</p>
              <p className="text-xs text-ink-muted mt-0.5">
                {ordersEnabled
                  ? 'Customers can submit Pending orders.'
                  : 'Checkout orders are paused.'}
              </p>
            </div>
            <button
              type="button"
              disabled={savingControl}
              onClick={() =>
                void handleToggleControl('ordersEnabled', !ordersEnabled)
              }
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer shrink-0 disabled:opacity-50 ${
                ordersEnabled
                  ? 'bg-emerald-brand text-white'
                  : 'bg-surface border border-border-hairline text-ink'
              }`}
            >
              {ordersEnabled ? 'ON' : 'PAUSED'}
            </button>
          </div>

          <div className="p-4 rounded-lg border border-border-hairline bg-canvas flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-ink">Maintenance mode</p>
              <p className="text-xs text-ink-muted mt-0.5">
                {maintenanceMode
                  ? 'Public store shows an update notice.'
                  : 'Store is open to all visitors.'}
              </p>
            </div>
            <button
              type="button"
              disabled={savingControl}
              onClick={() =>
                void handleToggleControl('maintenanceMode', !maintenanceMode)
              }
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer shrink-0 disabled:opacity-50 ${
                maintenanceMode
                  ? 'bg-amber-700 text-white'
                  : 'bg-surface border border-border-hairline text-ink'
              }`}
            >
              {maintenanceMode ? 'ACTIVE' : 'OFF'}
            </button>
          </div>
        </div>
      </section>

      {/* Sources, Top Pages & Devices */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-surface border border-border-hairline rounded-lg p-6">
          <h3 className="font-display text-base font-bold text-ink mb-4">
            Traffic sources
          </h3>
          {stats.sources.length === 0 ? (
            <p className="text-xs text-ink-muted">No visits recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {stats.sources.map(({ name, count }) => (
                <div key={name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-ink">{name}</span>
                    <span className="font-mono-num text-ink-muted">{count}</span>
                  </div>
                  <div className="h-2 bg-stone rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-brand"
                      style={{ width: `${(count / maxSource) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-surface border border-border-hairline rounded-lg p-6">
          <h3 className="font-display text-base font-bold text-ink mb-4">
            Most viewed pages
          </h3>
          {stats.topPages.length === 0 ? (
            <p className="text-xs text-ink-muted">No visits recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {stats.topPages.map(({ label, count }) => (
                <div key={label} className="space-y-1">
                  <div className="flex justify-between text-xs gap-2">
                    <span className="font-medium text-ink truncate">{label}</span>
                    <span className="font-mono-num text-ink-muted shrink-0">
                      {count}
                    </span>
                  </div>
                  <div className="h-2 bg-stone rounded-full overflow-hidden">
                    <div
                      className="h-full bg-ink"
                      style={{ width: `${(count / maxPage) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-surface border border-border-hairline rounded-lg p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-ink">
            Visitor devices
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-lg bg-canvas border border-border-hairline">
              <div className="flex items-center gap-1.5 text-xs text-ink-muted mb-1">
                <Smartphone className="w-3.5 h-3.5" />
                Mobile
              </div>
              <p className="font-mono-num text-2xl font-bold text-ink">
                {stats.mobileCount}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-canvas border border-border-hairline">
              <div className="flex items-center gap-1.5 text-xs text-ink-muted mb-1">
                <Monitor className="w-3.5 h-3.5" />
                Desktop
              </div>
              <p className="font-mono-num text-2xl font-bold text-ink">
                {stats.desktopCount}
              </p>
            </div>
          </div>
          <p className="text-xs text-ink-muted leading-relaxed">
            Visits are recorded anonymously with zero email, phone, or IP stored.
          </p>
        </section>
      </div>

      {/* Recent Visits Log */}
      <section className="bg-surface border border-border-hairline rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-border-hairline flex items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold text-ink">
            Recent visitor log
          </h3>
          {views.length > 0 && (
            <button
              type="button"
              disabled={clearing}
              onClick={() => void handleClearLog()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:underline cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {clearing ? 'Clearing...' : 'Clear log'}
            </button>
          )}
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-ink-muted">
            Loading traffic data...
          </div>
        ) : views.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-muted">
            When visitors open your store, their page views will appear here live.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-canvas text-xs text-ink-muted border-b border-border-hairline">
                <tr>
                  <th className="text-left font-medium px-5 py-3">Time</th>
                  <th className="text-left font-medium px-4 py-3">Page</th>
                  <th className="text-left font-medium px-4 py-3">Source</th>
                  <th className="text-left font-medium px-4 py-3">Device</th>
                  <th className="text-left font-medium px-5 py-3">Path</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-hairline">
                {views.slice(0, 40).map((v) => (
                  <tr key={v.id} className="hover:bg-canvas/70">
                    <td className="px-5 py-2.5 text-xs text-ink-muted whitespace-nowrap">
                      {formatVisitTime(v.createdAt)}
                    </td>
                    <td className="px-4 py-2.5 text-xs font-medium text-ink whitespace-nowrap">
                      {v.pageLabel}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-ink whitespace-nowrap">
                      {v.source}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-ink-muted capitalize whitespace-nowrap">
                      {v.device}
                    </td>
                    <td className="px-5 py-2.5 font-mono-num text-xs text-ink-muted truncate max-w-[220px]">
                      {v.path}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
