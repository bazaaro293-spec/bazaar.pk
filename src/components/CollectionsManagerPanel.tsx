import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  FolderKanban,
  FolderPlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEFAULT_HERO_BANNER_URL,
  matchesCollection,
  resolveCollections,
  type Category,
  type CustomCollectionOverride,
  type Product,
  type StoreSettings,
} from '../types';
import { saveStoreSettings } from '../lib/storeService';
import { ImagePickerField } from './ImagePickerField';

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

  // New Collection Modal/Form
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTagline, setNewTagline] = useState('');
  const [newSlideTitle, setNewSlideTitle] = useState('');
  const [newBannerUrl, setNewBannerUrl] = useState('');

  useEffect(() => {
    const resolved = resolveCollections(storeSettings.collectionConfigJson);
    setItems(
      resolved.map((c, idx) => ({
        category: c.category,
        label: c.label,
        tagline: c.tagline,
        slideTitle: c.slideTitle,
        bannerUrl: c.bannerUrl,
        visible: c.visible,
        order: idx,
        isCustom: c.isCustom,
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

  const persistList = async (list: CustomCollectionOverride[], successMsg: string) => {
    setSaving(true);
    try {
      const compact = JSON.stringify(
        list.map((it, idx) => ({
          category: it.category.trim().slice(0, 40),
          label: it.label.trim().slice(0, 40) || it.category,
          tagline: it.tagline.trim().slice(0, 140),
          slideTitle: (it.slideTitle || '').trim().slice(0, 80),
          bannerUrl: it.bannerUrl.trim().slice(0, 300),
          visible: it.visible !== false,
          order: idx,
          isCustom: Boolean(it.isCustom),
        }))
      );
      if (compact.length > 10000) {
        onError(
          'Too many collections or very long descriptions — please shorten a few URLs or taglines.'
        );
        return false;
      }
      await saveStoreSettings({
        ...storeSettings,
        collectionConfigJson: compact,
      });
      await onSettingsChanged();
      onNotice(successMsg);
      return true;
    } catch {
      onError('Unable to save collection settings right now.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    await persistList(items, 'Collections order, names & images saved live.');
  };

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newName.trim().replace(/[^a-zA-Z0-9 &-]/g, '').replace(/\s+/g, ' ').slice(0, 40);
    if (cleaned.length < 2) {
      onError('Enter a collection name (at least 2 letters, numbers, & or -).');
      return;
    }
    const exists = items.some(
      (it) => it.category.toLowerCase() === cleaned.toLowerCase()
    );
    if (exists) {
      onError(`A collection named "${cleaned}" already exists.`);
      return;
    }

    const nextItem: CustomCollectionOverride = {
      category: cleaned,
      label: cleaned,
      tagline:
        newTagline.trim().slice(0, 140) ||
        `Explore our latest ${cleaned} collection`,
      slideTitle: newSlideTitle.trim().slice(0, 80) || cleaned,
      bannerUrl: newBannerUrl.trim() || DEFAULT_HERO_BANNER_URL,
      visible: true,
      order: items.length,
      isCustom: true,
    };

    const nextList = [...items, nextItem];
    const ok = await persistList(
      nextList,
      `Created "${cleaned}" collection with your selected image!`
    );
    if (ok) {
      setItems(nextList);
      setNewName('');
      setNewTagline('');
      setNewSlideTitle('');
      setNewBannerUrl('');
      setShowCreate(false);
    }
  };

  const handleDeleteCustom = async (idx: number) => {
    const target = items[idx];
    if (!target || !target.isCustom) return;
    const nextList = items
      .filter((_, i) => i !== idx)
      .map((it, i) => ({ ...it, order: i }));
    const ok = await persistList(
      nextList,
      `Removed "${target.label}" collection.`
    );
    if (ok) setItems(nextList);
  };

  return (
    <section className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="bg-surface border border-border-hairline rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <FolderKanban className="w-5 h-5 text-ink shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              Collections &amp; Categories
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Create new collections with your own photo, reorder sections, edit
              names, taglines &amp; hero slide titles, or show/hide them live.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-canvas border border-border-hairline text-ink rounded-md hover:border-ink cursor-pointer whitespace-nowrap"
          >
            {showCreate ? (
              <>
                <X className="w-3.5 h-3.5" />
                Close
              </>
            ) : (
              <>
                <FolderPlus className="w-3.5 h-3.5" />
                New collection
              </>
            )}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="px-5 py-2.5 text-xs font-semibold bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            {saving ? 'Saving...' : 'Save collections'}
          </button>
        </div>
      </div>

      {/* Create New Collection Form */}
      {showCreate && (
        <form
          onSubmit={handleCreateCollection}
          className="bg-surface border-2 border-ink rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-ink">
                Create New Collection
              </h3>
              <p className="text-xs text-ink-muted">
                Choose your own name, tagline, and upload or pick the exact image
                customers will see.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                Collection Name *
              </label>
              <input
                type="text"
                required
                maxLength={40}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Bags, Shoes, Kids, Watches"
                className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                Hero Banner Slide Title
              </label>
              <input
                type="text"
                maxLength={80}
                value={newSlideTitle}
                onChange={(e) => setNewSlideTitle(e.target.value)}
                placeholder="e.g. Luxury Everyday Bags"
                className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-1">
                Short Tagline
              </label>
              <input
                type="text"
                maxLength={140}
                value={newTagline}
                onChange={(e) => setNewTagline(e.target.value)}
                placeholder="e.g. Handcrafted leather bags, crossbody totes & daily essentials"
                className="w-full h-10 px-3 text-xs bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
              />
            </div>
          </div>

          <ImagePickerField
            label="Collection Cover Photo"
            value={newBannerUrl}
            defaultPreviewUrl={DEFAULT_HERO_BANNER_URL}
            prefix="col"
            helperText="Upload straight from your phone gallery, pick a studio preset, or paste any HTTPS image URL."
            onChange={setNewBannerUrl}
            onError={onError}
            onNotice={onNotice}
          />

          <div className="pt-2 border-t border-border-hairline flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-4 py-2 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover disabled:opacity-50 cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              {saving ? 'Creating...' : 'Create collection'}
            </button>
          </div>
        </form>
      )}

      {/* Existing & Custom Collection Cards */}
      <div className="space-y-4">
        {items.map((col, idx) => {
          const count = products.filter((p) =>
            matchesCollection(p.category, col.category)
          ).length;

          return (
            <div
              key={col.category}
              className={`bg-surface border border-border-hairline rounded-xl p-4 sm:p-5 space-y-4 transition-opacity ${
                col.visible ? 'opacity-100' : 'opacity-60'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border-hairline">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex items-center gap-1 shrink-0">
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
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink truncate">
                      {col.label}
                      {col.isCustom && (
                        <span className="ml-2 text-[10px] font-semibold uppercase tracking-wider text-emerald-brand">
                          Custom
                        </span>
                      )}
                    </p>
                    <p className="font-mono-num text-[11px] text-ink-muted">
                      Key: {col.category} · {count} {count === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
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
                  {col.isCustom && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleDeleteCustom(idx)}
                      aria-label={`Delete ${col.label} collection`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 bg-canvas border border-border-hairline rounded-md hover:border-red-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-ink-muted mb-1">
                    Display Name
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
                    Hero Slide Title
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={col.slideTitle ?? ''}
                    onChange={(e) =>
                      updateField(idx, { slideTitle: e.target.value })
                    }
                    placeholder={col.label}
                    className="w-full h-9 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-ink focus:outline-none"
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

              <ImagePickerField
                label={`Collection Image (${col.label})`}
                value={col.bannerUrl}
                defaultPreviewUrl={DEFAULT_HERO_BANNER_URL}
                prefix="col"
                onChange={(url) => updateField(idx, { bannerUrl: url })}
                onError={onError}
                onNotice={onNotice}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
