import { toJpeg, toPng } from 'html-to-image';

export type ImageExportFormat = 'png' | 'jpeg';

export function buildInvoiceImageFilename(
  invoiceNumber: string,
  format: ImageExportFormat = 'png'
): string {
  const cleaned = invoiceNumber
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  const base = cleaned || 'invoice';
  const ext = format === 'jpeg' ? 'jpg' : 'png';
  return `${base}.${ext}`;
}

export interface ExportInvoiceImageOptions {
  filename: string;
  format: ImageExportFormat;
  pixelRatio?: number;
}

export async function renderElementToImageDataUrl(
  element: HTMLElement,
  format: ImageExportFormat = 'png',
  pixelRatio = 2
): Promise<string> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness check rejects
    }
  }

  const width = Math.max(794, Math.ceil(element.offsetWidth || 794));
  const height = Math.max(1123, Math.ceil(element.scrollHeight || 1123));

  const baseOptions = {
    width,
    height,
    pixelRatio,
    backgroundColor: '#ffffff',
    cacheBust: true,
    style: {
      transform: 'none',
      margin: '0',
    },
  };

  const renderFn = format === 'jpeg' ? toJpeg : toPng;

  try {
    return await renderFn(element, {
      ...baseOptions,
      ...(format === 'jpeg' ? { quality: 0.95 } : {}),
    });
  } catch {
    // Fallback without font embedding if a cross-origin stylesheet cannot be read
    return await renderFn(element, {
      ...baseOptions,
      skipFonts: true,
      ...(format === 'jpeg' ? { quality: 0.95 } : {}),
    });
  }
}

export async function exportElementAsImage(
  element: HTMLElement,
  options: ExportInvoiceImageOptions
): Promise<string> {
  const dataUrl = await renderElementToImageDataUrl(
    element,
    options.format,
    options.pixelRatio ?? 2
  );

  const link = document.createElement('a');
  link.download = options.filename;
  link.href = dataUrl;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return dataUrl;
}
