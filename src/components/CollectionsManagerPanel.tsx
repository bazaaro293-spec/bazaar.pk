import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, FolderKanban, Plus } from 'lucide-react';
import {
  matchesCollection,
  resolveCollections,
  type Category,
  type CustomCollectionOverride,
  type Product,
  type StoreSettings,
} from '../types';
import { saveStoreSettings } from '../lib/storeService';

interface CollectionsManagerPanelProps {
  products: Product[];
  storeSettings: StoreSettings;
  onSettingsChanged: () => Promise<void>;
  onAddProduct: (category: Category) => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export function CollectionsManagerPanel({
  products,
  storeSettings,
  onSettingsChanged,
  onAddProduct,
  onNotice,
  onError,
}: CollectionsManagerPanelProps) {
  const [items, setItems] = useState<CustomCollectionOverride[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const resolved = resolveCollections(storeSettings.collectionConfigJson);
    setItems(
      resolved.map((c, idx) => ({
        category: c.category,
        label: c.label,
        tagline: c.tagline,
        bannerUrl: c.bannerUrl,
        visible: c.visible,
        order: idx,
      }))
    );
  }, [storeSettings.collectionConfigJson]);

  const move = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    const copy = [...items];
    const tmp = copy[idx];
    copy[idx] = copy[nextIdx];
    copy[nextIdx] = tmp;
    setItems(copy.map((item, i) => ({ ...item, order: i })));
  };

  const updateField = (
    idx: number,
    patch: Partial<CustomCollectionOverride>
  ) => {
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const compact = JSON.stringify(
        items.map((it, idx) => ({
          category: it.category,
          label: it.label.trim().slice(0, 40) || it.category,
          tagline: it.tagline.trim().slice(0, 140),
          bannerUrl: it.bannerUrl.trim().slice(0, 300),
          visible: it.visible !== false,
          order: idx,
        }))
      );
      if (compact.length > 3000) {
        onError('Collection descriptions are too long — shorten banner URLs or taglines.');
        return;
      }
      await saveStoreSettings({
        ...storeSettings,
        collectionConfigJson: compact,
      });
      await onSettingsChanged();
      onNotice('Collections order & details saved live.');
    } catch {
      onError('Unable to save collection settings right now.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-6 max-w-4xl">
      <div className="bg-surface border border-border-hairline rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <FolderKanban className="w-5 h-5 text-ink shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              Collections &amp; Categories
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Reorder sections, edit taglines &amp; banner images, or show/hide
              collections on your homepage.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="px-5 py-2.5 text-xs font-semibold bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover disabled:opacity-50 cursor-pointer whitespace-nowrap"
        >
          {saving ? 'Saving...' : 'Save collections'}
        </button>
      </div>

      <div className="space-y-4">
        {items.map((col, idx) => {
          const count = products.filter((p) =>
            matchesCollection(p.category, col.category)
          ).length;

          return (
            <div
              key={col.category}
              className={`bg-surface border border-border-hairline rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row gap-4 transition-opacity ${
                col.visible ? 'opacity-100' : 'opacity-60'
              }`}
            >
              {/* Thumbnail + Order Controls */}
              <div className="flex items-center gap-3 shrink-0">
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    aria-label={`Move ${col.label} up`}
                    className="w-7 h-7 flex items-center justify-center rounded border border-border-hairline bg-canvas text-ink hover:border-ink disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => move(idx, 1)}
                    aria-label={`Move ${col.label} down`}
                    className="w-7 h-7 flex items-center justify-center rounded border border-border-hairline bg-canvas text-ink hover:border-ink disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="w-24 h-20 rounded-lg overflow-hidden bg-stone border border-border-hairline shrink-0">
                  <img
                    src={col.bannerUrl}
                    alt={col.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Fields */}
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                <div>
                  <label className="block text-[11px] font-medium text-ink-muted mb-1">
                    Display Name ({col.category})
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={col.label}
                    onChange={(e) => updateField(idx, { label: e.target.value })}
                    className="w-full h-9 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-ink-muted mb-1">
                    Banner Image URL
                  </label>
                  <input
                    type="text"
                    maxLength={300}
                    value={col.bannerUrl}
                    onChange={(e) =>
                      updateField(idx, { bannerUrl: e.target.value })
                    }
                    className="w-full h-9 px-3 text-xs bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-ink-muted mb-1">
                    Short Tagline
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={col.tagline}
                    onChange={(e) => updateField(idx, { tagline: e.target.value })}
                    className="w-full h-9 px-3 text-xs bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex lg:flex-col items-center lg:items-end justify-between gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-border-hairline">
                <span className="font-mono-num text-xs text-ink-muted">
                  {count} {count === 1 ? 'item' : 'items'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateField(idx, { visible: !col.visible })}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-canvas border border-border-hairline text-ink rounded-md hover:border-ink cursor-pointer"
                  >
                    {col.visible ? (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        Shown
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        Hidden
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddProduct(col.category)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-ink text-white rounded-md hover:bg-neutral-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add item
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
