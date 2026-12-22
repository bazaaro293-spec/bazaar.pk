import { useEffect, useState } from 'react';
import { Check, Palette, RotateCcw } from 'lucide-react';
import { saveStoreSettings } from '../lib/storeService';
import { applyStoreTheme, THEME_PRESETS } from '../lib/theme';
import type { StoreSettings, ThemePresetId, ThemeRadius } from '../types';

interface ThemeStudioPanelProps {
  storeSettings: StoreSettings;
  onSettingsChanged: () => Promise<void>;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

const RADIUS_OPTIONS: { id: ThemeRadius; label: string; desc: string }[] = [
  { id: 'sharp', label: 'Sharp', desc: 'Crisp editorial 0px corners' },
  { id: 'rounded', label: 'Rounded', desc: 'Balanced 8px modern corners' },
  { id: 'soft', label: 'Soft', desc: 'Smooth 14px boutique corners' },
];

export function ThemeStudioPanel({
  storeSettings,
  onSettingsChanged,
  onNotice,
  onError,
}: ThemeStudioPanelProps) {
  const [preset, setPreset] = useState<ThemePresetId>(
    storeSettings.themePreset || 'mono'
  );
  const [accent, setAccent] = useState(storeSettings.themeAccent || '#0a0a0a');
  const [canvas, setCanvas] = useState(storeSettings.themeCanvas || '#fafafa');
  const [surface, setSurface] = useState(
    storeSettings.themeSurface || '#ffffff'
  );
  const [ink, setInk] = useState(storeSettings.themeInk || '#0a0a0a');
  const [radius, setRadius] = useState<ThemeRadius>(
    storeSettings.themeRadius || 'rounded'
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setPreset(storeSettings.themePreset || 'mono');
    setAccent(storeSettings.themeAccent || '#0a0a0a');
    setCanvas(storeSettings.themeCanvas || '#fafafa');
    setSurface(storeSettings.themeSurface || '#ffffff');
    setInk(storeSettings.themeInk || '#0a0a0a');
    setRadius(storeSettings.themeRadius || 'rounded');
  }, [storeSettings]);

  const handleSelectPreset = (id: ThemePresetId) => {
    const found = THEME_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setPreset(found.id);
    setAccent(found.accent);
    setCanvas(found.canvas);
    setSurface(found.surface);
    setInk(found.ink);
    setRadius(found.radius);
    applyStoreTheme({
      themePreset: found.id,
      themeAccent: found.accent,
      themeCanvas: found.canvas,
      themeSurface: found.surface,
      themeInk: found.ink,
      themeRadius: found.radius,
    });
  };

  const handleCustomColor = (
    field: 'accent' | 'canvas' | 'surface' | 'ink',
    value: string
  ) => {
    setPreset('custom');
    const nextAccent = field === 'accent' ? value : accent;
    const nextCanvas = field === 'canvas' ? value : canvas;
    const nextSurface = field === 'surface' ? value : surface;
    const nextInk = field === 'ink' ? value : ink;
    if (field === 'accent') setAccent(value);
    if (field === 'canvas') setCanvas(value);
    if (field === 'surface') setSurface(value);
    if (field === 'ink') setInk(value);
    applyStoreTheme({
      themePreset: 'custom',
      themeAccent: nextAccent,
      themeCanvas: nextCanvas,
      themeSurface: nextSurface,
      themeInk: nextInk,
      themeRadius: radius,
    });
  };

  const handleReset = () => {
    handleSelectPreset('mono');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const next: StoreSettings = {
        ...storeSettings,
        themePreset: preset,
        themeAccent: accent,
        themeCanvas: canvas,
        themeSurface: surface,
        themeInk: ink,
        themeRadius: radius,
      };
      await saveStoreSettings(next);
      applyStoreTheme(next);
      await onSettingsChanged();
      onNotice('Store theme saved and applied live.');
    } catch {
      onError('Unable to save theme. Please check color hex values.');
    } finally {
      setSaving(false);
    }
  };

  const previewBtnRadius =
    radius === 'sharp' ? 'rounded-none' : radius === 'soft' ? 'rounded-2xl' : 'rounded-lg';

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="bg-surface border border-border-hairline rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Palette className="w-5 h-5 text-ink shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              Theme Studio
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Preview themes instantly across your entire store and save your
              favorite design permanently.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-canvas border border-border-hairline text-ink rounded-md hover:border-ink cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset default
        </button>
      </div>

      {/* Presets Grid */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Ready-made Themes
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {THEME_PRESETS.map((item) => {
            const active = preset === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPreset(item.id)}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'border-ink bg-surface ring-1 ring-ink'
                    : 'border-border-hairline bg-surface hover:border-ink/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-5 h-5 rounded-full border border-black/15"
                      style={{ backgroundColor: item.accent }}
                    />
                    <span
                      className="w-5 h-5 rounded-full border border-black/15"
                      style={{ backgroundColor: item.canvas }}
                    />
                    <span
                      className="w-5 h-5 rounded-full border border-black/15"
                      style={{ backgroundColor: item.surface }}
                    />
                  </div>
                  {active && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink">
                      <Check className="w-3.5 h-3.5" />
                      Active
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-ink">{item.name}</p>
                <p className="text-xs text-ink-muted mt-0.5">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Colors + Corner Radius */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-surface border border-border-hairline rounded-lg p-6 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink">
            Custom Colors
          </p>
          <div className="grid grid-cols-2 gap-4">
            {(
              [
                { key: 'accent', label: 'Primary / Buttons', val: accent },
                { key: 'canvas', label: 'Page Background', val: canvas },
                { key: 'surface', label: 'Card Surface', val: surface },
                { key: 'ink', label: 'Heading & Text', val: ink },
              ] as const
            ).map(({ key, label, val }) => (
              <div key={key} className="space-y-1.5">
                <label className="block text-xs font-medium text-ink-muted">
                  {label}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={val}
                    onChange={(e) => handleCustomColor(key, e.target.value)}
                    className="w-10 h-10 rounded border border-border-hairline bg-transparent cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={val}
                    maxLength={7}
                    onChange={(e) => {
                      const v = e.target.value;
                      if (key === 'accent') setAccent(v);
                      if (key === 'canvas') setCanvas(v);
                      if (key === 'surface') setSurface(v);
                      if (key === 'ink') setInk(v);
                      if (/^#[0-9a-fA-F]{6}$/.test(v)) {
                        handleCustomColor(key, v);
                      }
                    }}
                    className="w-full h-10 px-2.5 text-xs font-mono-num bg-canvas border border-border-hairline rounded-md text-ink uppercase"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-border-hairline space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink">
              Button &amp; Card Style
            </p>
            <div className="grid grid-cols-3 gap-2">
              {RADIUS_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRadius(opt.id)}
                  className={`p-3 text-left border rounded-md transition-colors cursor-pointer ${
                    radius === opt.id
                      ? 'border-ink bg-stone text-ink'
                      : 'border-border-hairline bg-canvas text-ink-muted hover:text-ink'
                  }`}
                >
                  <p className="text-xs font-semibold">{opt.label}</p>
                  <p className="text-[11px] text-ink-muted mt-0.5 line-clamp-1">
                    {opt.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Swatch Preview Card */}
        <div
          className="lg:col-span-5 rounded-xl border p-6 flex flex-col justify-between gap-5"
          style={{
            backgroundColor: canvas,
            borderColor: 'var(--color-border-hairline)',
          }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Live Store Preview
          </p>
          <div
            className={`p-5 border border-border-hairline space-y-3 ${previewBtnRadius}`}
            style={{ backgroundColor: surface, color: ink }}
          >
            <p className="text-xs opacity-65 uppercase tracking-wide">
              Kitchen Collection
            </p>
            <p className="font-display text-lg font-bold leading-snug">
              Silicone Kitchen Set 12 Pcs
            </p>
            <p className="font-mono-num text-base font-bold">Rs. 2,419</p>
            <button
              type="button"
              className={`w-full py-2.5 text-xs font-semibold ${previewBtnRadius}`}
              style={{
                backgroundColor: accent,
                color:
                  accent.toLowerCase() === '#f5f5f5' ||
                  accent.toLowerCase() === '#ffffff'
                    ? '#0a0a0a'
                    : '#ffffff',
              }}
            >
              Order on WhatsApp
            </button>
          </div>
          <p className="text-[11px] text-ink-muted">
            Click &ldquo;Save Theme&rdquo; below to make this live for all
            visitors.
          </p>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 text-sm font-semibold bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors disabled:opacity-50 cursor-pointer"
        >
          {saving ? 'Saving theme...' : 'Save theme'}
        </button>
      </div>
    </form>
  );
}
