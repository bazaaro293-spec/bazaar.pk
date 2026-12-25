export const MEDIA_PREFIX = 'media:';
export const MAX_DATA_URL_LENGTH = 270000;

export type SiteMediaMap = Record<string, string>;

export function isMediaRef(url?: string): boolean {
  return Boolean(url && url.startsWith(MEDIA_PREFIX));
}

export function extractMediaId(url: string): string {
  return url.slice(MEDIA_PREFIX.length).trim();
}

export function resolveMediaUrl(
  url: string | undefined,
  mediaMap: SiteMediaMap,
  fallback = ''
): string {
  if (!url || !url.trim()) return fallback;
  const trimmed = url.trim();
  if (trimmed.startsWith(MEDIA_PREFIX)) {
    const id = extractMediaId(trimmed);
    return mediaMap[id] || fallback;
  }
  return trimmed;
}

export function makeMediaId(prefix = 'img'): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12) || 'img';
  return `${safePrefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not read the selected image file.'));
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Unable to read image file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Resizes and compresses a user-selected image file so it fits comfortably
 * inside a dedicated Firestore /siteMedia document (< ~200 KB binary)
 * while staying crisp for mobile and desktop storefronts.
 */
export async function compressImageFile(
  file: File,
  initialMaxWidth = 1080
): Promise<{ dataUrl: string; mimeType: 'image/jpeg' | 'image/webp' }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG, or WebP).');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Your browser does not support image compression.');
  }

  const attempts: { maxW: number; quality: number }[] = [
    { maxW: initialMaxWidth, quality: 0.78 },
    { maxW: Math.min(initialMaxWidth, 900), quality: 0.68 },
    { maxW: Math.min(initialMaxWidth, 720), quality: 0.58 },
    { maxW: 540, quality: 0.5 },
  ];

  const preferWebp = false; // JPEG has universal support across all browsers & devices
  const mimeType: 'image/jpeg' | 'image/webp' = preferWebp ? 'image/webp' : 'image/jpeg';

  for (const { maxW, quality } of attempts) {
    const scale = img.width > maxW ? maxW / img.width : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));
    canvas.width = width;
    canvas.height = height;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const out = canvas.toDataURL(mimeType, quality);
    if (
      out.length <= MAX_DATA_URL_LENGTH &&
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(out)
    ) {
      return { dataUrl: out, mimeType };
    }
  }

  throw new Error(
    'This image is still too large after compression. Try a simpler/smaller photo or paste an image link.'
  );
}
