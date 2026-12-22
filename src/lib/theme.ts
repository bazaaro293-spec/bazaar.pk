import type { StoreSettings, ThemePresetId, ThemeRadius } from '../types';

export interface ThemePreset {
  id: ThemePresetId;
  name: string;
  description: string;
  accent: string;
  canvas: string;
  surface: string;
  ink: string;
  muted: string;
  stone: string;
  border: string;
  radius: ThemeRadius;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'mono',
    name: 'Pure Monochrome',
    description: 'Signature black & white luxury storefront',
    accent: '#0a0a0a',
    canvas: '#fafafa',
    surface: '#ffffff',
    ink: '#0a0a0a',
    muted: '#525252',
    stone: '#f4f4f4',
    border: '#e5e5e5',
    radius: 'rounded',
  },
  {
    id: 'emerald',
    name: 'Emerald Studio',
    description: 'Deep forest emerald & warm off-white retail',
    accent: '#065f46',
    canvas: '#fafaf9',
    surface: '#ffffff',
    ink: '#1c1917',
    muted: '#57534e',
    stone: '#f5f5f4',
    border: '#e7e5e4',
    radius: 'rounded',
  },
  {
    id: 'ivory',
    name: 'Warm Ivory & Espresso',
    description: 'Boutique cream backdrop with rich espresso buttons',
    accent: '#3b2f2f',
    canvas: '#fcfaf7',
    surface: '#ffffff',
    ink: '#221c1c',
    muted: '#6b5f5c',
    stone: '#f4efe9',
    border: '#e6ddd4',
    radius: 'soft',
  },
  {
    id: 'slate',
    name: 'Slate Minimal',
    description: 'Cool steel navy & sharp modern typography',
    accent: '#1e293b',
    canvas: '#f8fafc',
    surface: '#ffffff',
    ink: '#0f172a',
    muted: '#475569',
    stone: '#f1f5f9',
    border: '#e2e8f0',
    radius: 'sharp',
  },
  {
    id: 'obsidian',
    name: 'Midnight Dark',
    description: 'High-contrast dark luxury storefront mode',
    accent: '#f5f5f5',
    canvas: '#0b0b0c',
    surface: '#141416',
    ink: '#f5f5f5',
    muted: '#a3a3a3',
    stone: '#1c1c1f',
    border: '#27272a',
    radius: 'rounded',
  },
];

function isValidHex(hex?: string): hex is string {
  return Boolean(hex && /^#[0-9a-fA-F]{6}$/.test(hex));
}

function mixHex(hex: string, ratio: number): string {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 255) * ratio)));
  const g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 255) * ratio)));
  const b = Math.min(255, Math.max(0, Math.round((num & 255) * ratio)));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function isDarkHex(hex: string): boolean {
  const num = parseInt(hex.slice(1), 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b < 128;
}

export function applyStoreTheme(settings: Partial<StoreSettings>) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const preset =
    THEME_PRESETS.find((p) => p.id === settings.themePreset) ??
    THEME_PRESETS[0];

  const accent = isValidHex(settings.themeAccent)
    ? settings.themeAccent
    : preset.accent;
  const canvas = isValidHex(settings.themeCanvas)
    ? settings.themeCanvas
    : preset.canvas;
  const surface = isValidHex(settings.themeSurface)
    ? settings.themeSurface
    : preset.surface;
  const ink = isValidHex(settings.themeInk) ? settings.themeInk : preset.ink;
  const darkMode = isDarkHex(canvas);
  const radius = settings.themeRadius || preset.radius;

  const hover = isDarkHex(accent) ? mixHex(accent, 1.35) : mixHex(accent, 0.85);
  const muted = darkMode ? '#a3a3a3' : preset.muted;
  const stone = darkMode ? '#1c1c1f' : preset.stone;
  const border = darkMode ? '#27272a' : preset.border;

  root.style.setProperty('--color-canvas', canvas);
  root.style.setProperty('--color-surface', surface);
  root.style.setProperty('--color-stone', stone);
  root.style.setProperty('--color-border-hairline', border);
  root.style.setProperty('--color-ink', ink);
  root.style.setProperty('--color-ink-muted', muted);
  root.style.setProperty('--color-emerald-brand', accent);
  root.style.setProperty('--color-emerald-brand-hover', hover);
  root.style.setProperty('--color-forest', accent);
  root.style.setProperty('--color-emerald-soft', stone);
  root.style.setProperty('color-scheme', darkMode ? 'dark' : 'light');

  const btnText = isDarkHex(accent) ? '#ffffff' : '#0a0a0a';
  root.style.setProperty('--color-brand-contrast', btnText);

  const radiusVal =
    radius === 'sharp' ? '0px' : radius === 'soft' ? '14px' : '8px';
  root.style.setProperty('--store-radius', radiusVal);
}
