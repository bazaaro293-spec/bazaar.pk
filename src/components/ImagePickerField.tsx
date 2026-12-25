import { useRef, useState } from 'react';
import { Image as ImageIcon, Link2, RotateCcw, Upload, X } from 'lucide-react';
import { STUDIO_GALLERY_ASSETS } from '../types';
import { compressImageFile, isMediaRef } from '../lib/mediaCache';
import { uploadSiteMedia } from '../lib/storeService';
import { useMedia } from '../lib/MediaContext';

interface ImagePickerFieldProps {
  label: string;
  value: string;
  defaultPreviewUrl?: string;
  prefix?: string;
  helperText?: string;
  onChange: (nextUrl: string) => void;
  onError?: (msg: string) => void;
  onNotice?: (msg: string) => void;
  aspectClass?: string;
}

export function ImagePickerField({
  label,
  value,
  defaultPreviewUrl,
  prefix = 'img',
  helperText,
  onChange,
  onError,
  onNotice,
  aspectClass = 'aspect-[16/10]',
}: ImagePickerFieldProps) {
  const { resolve, registerMedia } = useMedia();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [galleryTab, setGalleryTab] = useState<'All' | 'Banners' | 'Brand' | 'Products'>('All');

  const resolvedPreview = resolve(value, defaultPreviewUrl || '');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    setLocalError(null);
    try {
      const { dataUrl, mimeType } = await compressImageFile(
        file,
        prefix === 'logo' ? 480 : 1080
      );
      const uploaded = await uploadSiteMedia({
        label: file.name.replace(/\.[^.]+$/, '').slice(0, 80) || label,
        mimeType,
        dataUrl,
        prefix,
      });
      registerMedia(uploaded.id, uploaded.dataUrl);
      onChange(uploaded.ref);
      onNotice?.('Photo uploaded & ready — click Save to apply live.');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not upload photo. Try a smaller image or paste a URL.';
      setLocalError(msg);
      onError?.(msg);
    } finally {
      setUploading(false);
    }
  };

  const galleryItems =
    galleryTab === 'All'
      ? STUDIO_GALLERY_ASSETS
      : STUDIO_GALLERY_ASSETS.filter((a) => a.group === galleryTab);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
          {label}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setLocalError(null);
            }}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted hover:text-ink cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset default
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-start">
        {/* Live Thumbnail Preview */}
        <div
          className={`w-full sm:w-32 shrink-0 ${aspectClass} rounded-lg overflow-hidden bg-stone border border-border-hairline flex items-center justify-center`}
        >
          {resolvedPreview ? (
            <img
              src={resolvedPreview}
              alt={label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <ImageIcon className="w-6 h-6 text-ink-muted/60" />
          )}
        </div>

        {/* Action Buttons + URL Input */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-ink text-white rounded-md hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Uploading...' : 'Upload from gallery'}
            </button>
            <button
              type="button"
              onClick={() => setGalleryOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-canvas border border-border-hairline text-ink rounded-md hover:border-ink cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Studio presets
            </button>
          </div>

          <div className="relative">
            <Link2 className="w-3.5 h-3.5 text-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              maxLength={300}
              value={isMediaRef(value) ? '' : value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={
                isMediaRef(value)
                  ? 'Custom uploaded photo active (paste link to replace)'
                  : 'Or paste image link (https://...)'
              }
              className="w-full h-9 pl-8 pr-3 text-xs bg-canvas border border-border-hairline rounded-md text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none"
            />
          </div>

          {helperText && (
            <p className="text-[11px] text-ink-muted leading-snug">
              {helperText}
            </p>
          )}
          {localError && (
            <p className="text-[11px] font-medium text-red-700">{localError}</p>
          )}
        </div>
      </div>

      {/* Built-in Studio Gallery Picker Modal */}
      {galleryOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Choose studio image"
          onClick={() => setGalleryOpen(false)}
        >
          <div
            className="bg-surface border border-border-hairline rounded-xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-border-hairline flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  Choose Studio Image
                </h3>
                <p className="text-xs text-ink-muted">
                  Tap any photo below to apply it immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGalleryOpen(false)}
                aria-label="Close image gallery"
                className="w-9 h-9 rounded-md border border-border-hairline flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-border-hairline flex items-center gap-1.5 overflow-x-auto">
              {(['All', 'Banners', 'Brand', 'Products'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGalleryTab(g)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                    galleryTab === g
                      ? 'bg-ink text-white'
                      : 'bg-canvas text-ink-muted border border-border-hairline hover:text-ink'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            <div className="p-5 grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto">
              {galleryItems.map((asset) => {
                const selected = value === asset.url;
                return (
                  <button
                    key={asset.url}
                    type="button"
                    onClick={() => {
                      onChange(asset.url);
                      setGalleryOpen(false);
                    }}
                    className={`text-left rounded-lg overflow-hidden border transition-all cursor-pointer ${
                      selected
                        ? 'border-ink ring-2 ring-ink'
                        : 'border-border-hairline hover:border-ink/60'
                    }`}
                  >
                    <div className="aspect-[16/10] bg-stone overflow-hidden">
                      <img
                        src={asset.url}
                        alt={asset.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                    <div className="px-2.5 py-2 bg-surface">
                      <p className="text-xs font-medium text-ink truncate">
                        {asset.label}
                      </p>
                      <p className="text-[10px] text-ink-muted">{asset.group}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
