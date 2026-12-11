import type { ImageSizeSettings, InvoiceImage } from '../types/invoice';

export const MAX_IMAGE_FILE_BYTES = 10 * 1024 * 1024; // 10 MB input limit before optimization
export const MAX_ATTACHED_IMAGES = 6;

export const IMAGE_SIZE_LIMITS = {
  logoHeight: { min: 28, max: 140, default: 52, step: 2, presets: [36, 52, 88] as const },
  itemImageSize: { min: 24, max: 120, default: 44, step: 2, presets: [32, 44, 72] as const },
  qrSize: { min: 48, max: 180, default: 76, step: 4, presets: [60, 84, 128] as const },
  signatureHeight: { min: 32, max: 140, default: 56, step: 2, presets: [40, 56, 96] as const },
  attachedWidthPercent: { min: 25, max: 100, default: 50, step: 1, presets: [33, 50, 100] as const },
  attachedHeightPx: { min: 80, max: 420, default: 160, step: 10, presets: [110, 160, 260] as const },
};

export const DEFAULT_IMAGE_SIZES: ImageSizeSettings = {
  logoHeight: IMAGE_SIZE_LIMITS.logoHeight.default,
  itemImageSize: IMAGE_SIZE_LIMITS.itemImageSize.default,
  qrSize: IMAGE_SIZE_LIMITS.qrSize.default,
  signatureHeight: IMAGE_SIZE_LIMITS.signatureHeight.default,
};

export function clampImageSize(
  value: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.round(Math.min(max, Math.max(min, num)));
}

export function resolveImageSizes(
  sizes?: Partial<ImageSizeSettings> | null
): ImageSizeSettings {
  return {
    logoHeight: clampImageSize(
      sizes?.logoHeight,
      IMAGE_SIZE_LIMITS.logoHeight.min,
      IMAGE_SIZE_LIMITS.logoHeight.max,
      IMAGE_SIZE_LIMITS.logoHeight.default
    ),
    itemImageSize: clampImageSize(
      sizes?.itemImageSize,
      IMAGE_SIZE_LIMITS.itemImageSize.min,
      IMAGE_SIZE_LIMITS.itemImageSize.max,
      IMAGE_SIZE_LIMITS.itemImageSize.default
    ),
    qrSize: clampImageSize(
      sizes?.qrSize,
      IMAGE_SIZE_LIMITS.qrSize.min,
      IMAGE_SIZE_LIMITS.qrSize.max,
      IMAGE_SIZE_LIMITS.qrSize.default
    ),
    signatureHeight: clampImageSize(
      sizes?.signatureHeight,
      IMAGE_SIZE_LIMITS.signatureHeight.min,
      IMAGE_SIZE_LIMITS.signatureHeight.max,
      IMAGE_SIZE_LIMITS.signatureHeight.default
    ),
  };
}

export function resolveAttachedImageDimensions(
  image?: Partial<Pick<InvoiceImage, 'widthPercent' | 'heightPx'>> | null
): { widthPercent: number; heightPx: number } {
  return {
    widthPercent: clampImageSize(
      image?.widthPercent,
      IMAGE_SIZE_LIMITS.attachedWidthPercent.min,
      IMAGE_SIZE_LIMITS.attachedWidthPercent.max,
      IMAGE_SIZE_LIMITS.attachedWidthPercent.default
    ),
    heightPx: clampImageSize(
      image?.heightPx,
      IMAGE_SIZE_LIMITS.attachedHeightPx.min,
      IMAGE_SIZE_LIMITS.attachedHeightPx.max,
      IMAGE_SIZE_LIMITS.attachedHeightPx.default
    ),
  };
}

export function getAttachedImageWidthCss(widthPercent: number, gapPx = 14): string {
  const clamped = clampImageSize(
    widthPercent,
    IMAGE_SIZE_LIMITS.attachedWidthPercent.min,
    IMAGE_SIZE_LIMITS.attachedWidthPercent.max,
    IMAGE_SIZE_LIMITS.attachedWidthPercent.default
  );
  if (clamped >= 98) return '100%';
  const exactPercent = clamped === 33 ? 33.3333 : clamped === 67 ? 66.6667 : clamped;
  const offset = (gapPx * (1 - exactPercent / 100)).toFixed(2);
  return `calc(${exactPercent}% - ${offset}px)`;
}

export type ImageValidationResult =
  | { valid: true }
  | { valid: false; reason: 'invalid-type' | 'too-large' };

export function validateImageFile(
  file: Pick<File, 'type' | 'size'>,
  maxBytes: number = MAX_IMAGE_FILE_BYTES
): ImageValidationResult {
  if (!file.type || !file.type.startsWith('image/')) {
    return { valid: false, reason: 'invalid-type' };
  }
  if (!Number.isFinite(file.size) || file.size <= 0 || file.size > maxBytes) {
    return { valid: false, reason: 'too-large' };
  }
  return { valid: true };
}

export function calculateFitDimensions(
  width: number,
  height: number,
  maxEdge: number
): { width: number; height: number } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { width: maxEdge, height: maxEdge };
  }
  if (width <= maxEdge && height <= maxEdge) {
    return { width: Math.round(width), height: Math.round(height) };
  }
  const scale = maxEdge / Math.max(width, height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export function createInvoiceImage(
  dataUrl: string,
  caption = '',
  widthPercent: number = IMAGE_SIZE_LIMITS.attachedWidthPercent.default,
  heightPx: number = IMAGE_SIZE_LIMITS.attachedHeightPx.default
): InvoiceImage {
  return {
    id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    dataUrl,
    caption,
    widthPercent: clampImageSize(
      widthPercent,
      IMAGE_SIZE_LIMITS.attachedWidthPercent.min,
      IMAGE_SIZE_LIMITS.attachedWidthPercent.max,
      IMAGE_SIZE_LIMITS.attachedWidthPercent.default
    ),
    heightPx: clampImageSize(
      heightPx,
      IMAGE_SIZE_LIMITS.attachedHeightPx.min,
      IMAGE_SIZE_LIMITS.attachedHeightPx.max,
      IMAGE_SIZE_LIMITS.attachedHeightPx.default
    ),
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image'));
    img.src = src;
  });
}

/**
 * Reads an image file and downscales large photos on an offscreen canvas
 * so invoices stay crisp while fitting comfortably within localStorage limits.
 */
export async function readAndOptimizeImage(
  file: File,
  options: { maxEdge?: number; preserveTransparency?: boolean; quality?: number } = {}
): Promise<string> {
  const { maxEdge = 900, preserveTransparency = false, quality = 0.82 } = options;
  const rawDataUrl = await readFileAsDataUrl(file);

  // Keep SVG vector graphics untouched
  if (file.type === 'image/svg+xml') {
    return rawDataUrl;
  }

  try {
    const img = await loadImageElement(rawDataUrl);
    const { width, height } = calculateFitDimensions(img.naturalWidth, img.naturalHeight, maxEdge);

    // If image is already compact and doesn't need resizing, keep original if small
    if (
      width === img.naturalWidth &&
      height === img.naturalHeight &&
      rawDataUrl.length < 180_000
    ) {
      return rawDataUrl;
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawDataUrl;

    const keepPng =
      preserveTransparency && (file.type === 'image/png' || file.type === 'image/webp');
    if (!keepPng) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
    }

    ctx.drawImage(img, 0, 0, width, height);
    return keepPng ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', quality);
  } catch {
    return rawDataUrl;
  }
}
