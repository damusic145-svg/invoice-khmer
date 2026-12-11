import { type ChangeEvent, type DragEvent, useRef, useState } from 'react';
import { ImagePlus, QrCode, Stamp, Trash2, Upload, X } from 'lucide-react';
import type { InvoiceData, InvoiceImage } from '../types/invoice';
import type { UiCopy } from '../utils/i18n';
import {
  createInvoiceImage,
  IMAGE_SIZE_LIMITS,
  MAX_ATTACHED_IMAGES,
  readAndOptimizeImage,
  resolveAttachedImageDimensions,
  resolveImageSizes,
  validateImageFile,
} from '../utils/imageUtils';
import { ImageSizeControl } from './ImageSizeControl';

interface InvoiceImagesSectionProps {
  invoice: InvoiceData;
  onChange: (updater: (prev: InvoiceData) => InvoiceData) => void;
  copy: UiCopy;
}

export function InvoiceImagesSection({ invoice, onChange, copy }: InvoiceImagesSectionProps) {
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const qrInputRef = useRef<HTMLInputElement | null>(null);
  const signatureInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const attachedImages = invoice.attachedImages ?? [];
  const remainingSlots = Math.max(0, MAX_ATTACHED_IMAGES - attachedImages.length);
  const imageSizes = resolveImageSizes(invoice.imageSizes);

  const updateGlobalImageSize = (key: 'qrSize' | 'signatureHeight', nextValue: number) => {
    onChange((prev) => ({
      ...prev,
      imageSizes: {
        ...resolveImageSizes(prev.imageSizes),
        [key]: nextValue,
      },
    }));
  };

  const getValidationErrorMessage = (reason: 'invalid-type' | 'too-large'): string => {
    return reason === 'invalid-type' ? copy.imageErrorType : copy.imageErrorSize;
  };

  const processAttachedFiles = async (files: FileList | File[]) => {
    setImageError(null);
    const list = Array.from(files);
    if (list.length === 0 || remainingSlots <= 0) return;

    const toProcess = list.slice(0, remainingSlots);
    const added: InvoiceImage[] = [];

    for (const file of toProcess) {
      const check = validateImageFile(file);
      if (!check.valid) {
        setImageError(getValidationErrorMessage(check.reason));
        continue;
      }
      try {
        const dataUrl = await readAndOptimizeImage(file, {
          maxEdge: 960,
          preserveTransparency: false,
          quality: 0.82,
        });
        added.push(createInvoiceImage(dataUrl, ''));
      } catch {
        setImageError(copy.imageErrorType);
      }
    }

    if (added.length > 0) {
      onChange((prev) => ({
        ...prev,
        attachedImages: [...(prev.attachedImages ?? []), ...added].slice(0, MAX_ATTACHED_IMAGES),
      }));
    }
  };

  const handleGalleryChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      await processAttachedFiles(e.target.files);
    }
    e.target.value = '';
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processAttachedFiles(e.dataTransfer.files);
    }
  };

  const handleQrUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    setImageError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const check = validateImageFile(file);
    if (!check.valid) {
      setImageError(getValidationErrorMessage(check.reason));
      return;
    }

    try {
      const dataUrl = await readAndOptimizeImage(file, {
        maxEdge: 560,
        preserveTransparency: true,
        quality: 0.9,
      });
      onChange((prev) => ({ ...prev, paymentQrDataUrl: dataUrl }));
    } catch {
      setImageError(copy.imageErrorType);
    }
  };

  const handleSignatureUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    setImageError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const check = validateImageFile(file);
    if (!check.valid) {
      setImageError(getValidationErrorMessage(check.reason));
      return;
    }

    try {
      const dataUrl = await readAndOptimizeImage(file, {
        maxEdge: 640,
        preserveTransparency: true,
        quality: 0.9,
      });
      onChange((prev) => ({ ...prev, signatureDataUrl: dataUrl }));
    } catch {
      setImageError(copy.imageErrorType);
    }
  };

  const updateAttachedImage = (
    id: string,
    patch: Partial<Pick<InvoiceImage, 'caption' | 'widthPercent' | 'heightPx'>>
  ) => {
    onChange((prev) => ({
      ...prev,
      attachedImages: (prev.attachedImages ?? []).map((img) =>
        img.id === id ? { ...img, ...patch } : img
      ),
    }));
  };

  const removeAttachedImage = (id: string) => {
    onChange((prev) => ({
      ...prev,
      attachedImages: (prev.attachedImages ?? []).filter((img) => img.id !== id),
    }));
  };

  return (
    <section id="invoice-images-section" className="p-5 space-y-4 scroll-mt-24">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[14px] font-bold text-slate-900">{copy.sectionImages}</h2>
        <span className="text-[12px] font-mono-tabular text-slate-500">
          {attachedImages.length} / {MAX_ATTACHED_IMAGES}
        </span>
      </div>

      {imageError && (
        <div
          role="alert"
          className="p-2.5 rounded-md bg-red-50 border border-red-200 text-[12px] text-red-700"
        >
          {imageError}
        </div>
      )}

      {/* 1. Attached Invoice Photos Dropzone + Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-slate-600">{copy.attachedImagesLabel}</span>
          <input
            ref={galleryInputRef}
            data-testid="attached-images-input"
            type="file"
            accept="image/*"
            multiple
            onChange={handleGalleryChange}
            className="hidden"
            aria-label={copy.attachedImagesUpload}
          />
          {remainingSlots > 0 && (
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copy.attachedImagesUpload}</span>
            </button>
          )}
        </div>

        {/* Interactive Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (remainingSlots > 0) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-lg border border-dashed transition-colors ${
            isDragging
              ? 'border-slate-900 bg-slate-100/80'
              : 'border-slate-300 bg-slate-50/70 hover:border-slate-400'
          }`}
        >
          <button
            type="button"
            disabled={remainingSlots === 0}
            onClick={() => galleryInputRef.current?.click()}
            className="w-full px-4 py-4 flex flex-col items-center justify-center gap-1.5 text-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Upload className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <span className="text-[12.5px] font-medium text-slate-700">
              {remainingSlots > 0 ? copy.attachedImagesDropHint : copy.attachedImagesLimitHint}
            </span>
          </button>
        </div>

        {/* Uploaded Photos List */}
        {attachedImages.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" data-testid="attached-images-list">
            {attachedImages.map((img, idx) => {
              const dims = resolveAttachedImageDimensions(img);
              return (
                <div
                  key={img.id}
                  className="border border-slate-200 rounded-lg overflow-hidden bg-white flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-slate-100">
                    <img
                      src={img.dataUrl}
                      alt={img.caption || `${copy.attachedImagesLabel} ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeAttachedImage(img.id)}
                      aria-label={`${copy.attachedImagesRemove} ${idx + 1}`}
                      className="absolute top-1.5 right-1.5 p-1.5 bg-white/95 text-slate-600 hover:text-red-600 rounded-md border border-slate-200 shadow-xs transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="p-2.5 border-t border-slate-100 space-y-2.5">
                    <div>
                      <label htmlFor={`img-caption-${img.id}`} className="sr-only">
                        {copy.attachedImagesCaptionPlaceholder} #{idx + 1}
                      </label>
                      <input
                        id={`img-caption-${img.id}`}
                        type="text"
                        value={img.caption}
                        placeholder={copy.attachedImagesCaptionPlaceholder}
                        onChange={(e) => updateAttachedImage(img.id, { caption: e.target.value })}
                        className="w-full px-2 py-1 text-[12px] text-slate-800 bg-white border border-slate-200 rounded focus:outline-none focus:border-slate-900 placeholder:text-slate-400"
                      />
                    </div>

                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <ImageSizeControl
                        id={`img-width-${img.id}`}
                        testId={`attached-image-width-control-${idx}`}
                        label={`${copy.photoWidthLabel} #${idx + 1}`}
                        value={dims.widthPercent}
                        min={IMAGE_SIZE_LIMITS.attachedWidthPercent.min}
                        max={IMAGE_SIZE_LIMITS.attachedWidthPercent.max}
                        step={IMAGE_SIZE_LIMITS.attachedWidthPercent.step}
                        unit="%"
                        defaultValue={IMAGE_SIZE_LIMITS.attachedWidthPercent.default}
                        resetLabel={copy.sizeReset}
                        presets={[
                          { label: '1/3', value: IMAGE_SIZE_LIMITS.attachedWidthPercent.presets[0] },
                          { label: '1/2', value: IMAGE_SIZE_LIMITS.attachedWidthPercent.presets[1] },
                          { label: '100%', value: IMAGE_SIZE_LIMITS.attachedWidthPercent.presets[2] },
                        ]}
                        onChange={(val) => updateAttachedImage(img.id, { widthPercent: val })}
                        compact
                      />

                      <ImageSizeControl
                        id={`img-height-${img.id}`}
                        testId={`attached-image-height-control-${idx}`}
                        label={`${copy.photoHeightLabel} #${idx + 1}`}
                        value={dims.heightPx}
                        min={IMAGE_SIZE_LIMITS.attachedHeightPx.min}
                        max={IMAGE_SIZE_LIMITS.attachedHeightPx.max}
                        step={IMAGE_SIZE_LIMITS.attachedHeightPx.step}
                        unit="px"
                        defaultValue={IMAGE_SIZE_LIMITS.attachedHeightPx.default}
                        resetLabel={copy.sizeReset}
                        presets={[
                          { label: copy.sizeSmall, value: IMAGE_SIZE_LIMITS.attachedHeightPx.presets[0] },
                          { label: copy.sizeMedium, value: IMAGE_SIZE_LIMITS.attachedHeightPx.presets[1] },
                          { label: copy.sizeLarge, value: IMAGE_SIZE_LIMITS.attachedHeightPx.presets[2] },
                        ]}
                        onChange={(val) => updateAttachedImage(img.id, { heightPx: val })}
                        compact
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Payment QR Code + Stamp/Signature Image */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
        {/* Payment QR Code */}
        <div className="space-y-2">
          <span className="block text-[12px] font-medium text-slate-600">
            {copy.paymentQrLabel}
          </span>
          <input
            ref={qrInputRef}
            data-testid="payment-qr-input"
            type="file"
            accept="image/*"
            onChange={handleQrUpload}
            className="hidden"
            aria-label={copy.paymentQrUpload}
          />
          {invoice.paymentQrDataUrl ? (
            <div className="p-2.5 border border-slate-200 rounded-lg bg-slate-50/60 space-y-2.5">
              <div className="flex items-center gap-3">
                <img
                  src={invoice.paymentQrDataUrl}
                  alt={copy.paymentQrLabel}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 object-contain bg-white rounded border border-slate-200 p-0.5 shrink-0"
                />
                <div className="flex flex-col gap-1.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => qrInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap cursor-pointer"
                  >
                    <Upload className="w-3 h-3" aria-hidden="true" />
                    <span>{copy.paymentQrChange}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange((prev) => ({ ...prev, paymentQrDataUrl: null }))}
                    aria-label={copy.paymentQrRemove}
                    className="inline-flex items-center gap-1 text-[11.5px] text-slate-500 hover:text-red-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                    <span>{copy.paymentQrRemove}</span>
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/80">
                <ImageSizeControl
                  id="qr-size-range"
                  testId="qr-size-control"
                  label={copy.qrSizeLabel}
                  value={imageSizes.qrSize}
                  min={IMAGE_SIZE_LIMITS.qrSize.min}
                  max={IMAGE_SIZE_LIMITS.qrSize.max}
                  step={IMAGE_SIZE_LIMITS.qrSize.step}
                  defaultValue={IMAGE_SIZE_LIMITS.qrSize.default}
                  resetLabel={copy.sizeReset}
                  presets={[
                    { label: copy.sizeSmall, value: IMAGE_SIZE_LIMITS.qrSize.presets[0] },
                    { label: copy.sizeMedium, value: IMAGE_SIZE_LIMITS.qrSize.presets[1] },
                    { label: copy.sizeLarge, value: IMAGE_SIZE_LIMITS.qrSize.presets[2] },
                  ]}
                  onChange={(val) => updateGlobalImageSize('qrSize', val)}
                  compact
                />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => qrInputRef.current?.click()}
              className="w-full px-3 py-3 border border-dashed border-slate-300 hover:border-slate-400 bg-slate-50/60 rounded-lg flex items-center justify-center gap-2 text-[12.5px] font-medium text-slate-700 transition-colors cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              <span className="truncate">{copy.paymentQrUpload}</span>
            </button>
          )}
        </div>

        {/* Company Stamp / Signature */}
        <div className="space-y-2">
          <span className="block text-[12px] font-medium text-slate-600">
            {copy.signatureImageLabel}
          </span>
          <input
            ref={signatureInputRef}
            data-testid="signature-image-input"
            type="file"
            accept="image/*"
            onChange={handleSignatureUpload}
            className="hidden"
            aria-label={copy.signatureImageUpload}
          />
          {invoice.signatureDataUrl ? (
            <div className="p-2.5 border border-slate-200 rounded-lg bg-slate-50/60 space-y-2.5">
              <div className="flex items-center gap-3">
                <img
                  src={invoice.signatureDataUrl}
                  alt={copy.signatureImageLabel}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 object-contain bg-white rounded border border-slate-200 p-0.5 shrink-0"
                />
                <div className="flex flex-col gap-1.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => signatureInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap cursor-pointer"
                  >
                    <Upload className="w-3 h-3" aria-hidden="true" />
                    <span>{copy.signatureImageChange}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange((prev) => ({ ...prev, signatureDataUrl: null }))}
                    aria-label={copy.signatureImageRemove}
                    className="inline-flex items-center gap-1 text-[11.5px] text-slate-500 hover:text-red-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                    <span>{copy.signatureImageRemove}</span>
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/80">
                <ImageSizeControl
                  id="signature-size-range"
                  testId="signature-size-control"
                  label={copy.signatureSizeLabel}
                  value={imageSizes.signatureHeight}
                  min={IMAGE_SIZE_LIMITS.signatureHeight.min}
                  max={IMAGE_SIZE_LIMITS.signatureHeight.max}
                  step={IMAGE_SIZE_LIMITS.signatureHeight.step}
                  defaultValue={IMAGE_SIZE_LIMITS.signatureHeight.default}
                  resetLabel={copy.sizeReset}
                  presets={[
                    { label: copy.sizeSmall, value: IMAGE_SIZE_LIMITS.signatureHeight.presets[0] },
                    { label: copy.sizeMedium, value: IMAGE_SIZE_LIMITS.signatureHeight.presets[1] },
                    { label: copy.sizeLarge, value: IMAGE_SIZE_LIMITS.signatureHeight.presets[2] },
                  ]}
                  onChange={(val) => updateGlobalImageSize('signatureHeight', val)}
                  compact
                />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => signatureInputRef.current?.click()}
              className="w-full px-3 py-3 border border-dashed border-slate-300 hover:border-slate-400 bg-slate-50/60 rounded-lg flex items-center justify-center gap-2 text-[12.5px] font-medium text-slate-700 transition-colors cursor-pointer"
            >
              <Stamp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              <span className="truncate">{copy.signatureImageUpload}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
