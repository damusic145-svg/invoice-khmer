import { type ChangeEvent, useRef, useState } from 'react';
import {
  Check,
  Columns2,
  FilePlus2,
  ImagePlus,
  LayoutGrid,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ACCENT_SWATCHES, INVOICE_TEMPLATES } from '../constants/templates';
import type {
  CurrencyCode,
  DiscountType,
  InvoiceData,
  InvoiceStatus,
  Language,
  LineItem,
  TemplateId,
  ValidationErrors,
} from '../types/invoice';
import {
  getDefaultRateForPair,
  resolveSecondaryCurrency,
  type CustomExchangeRatesMap,
} from '../utils/exchangeRate';
import type { UiCopy } from '../utils/i18n';
import {
  IMAGE_SIZE_LIMITS,
  readAndOptimizeImage,
  resolveImageSizes,
  validateImageFile,
} from '../utils/imageUtils';
import { calculateLineTotal, formatMoney } from '../utils/invoiceMath';
import type {
  DeviceDisplayMode,
  DisplayProfile,
  WorkspaceLayoutMode,
} from '../utils/responsiveLayout';
import { ExchangeRateControl } from './ExchangeRateControl';
import { ImageSizeControl } from './ImageSizeControl';
import { InvoiceImagesSection } from './InvoiceImagesSection';

interface InvoiceFormProps {
  invoice: InvoiceData;
  customRates: CustomExchangeRatesMap;
  onChange: (updater: (prev: InvoiceData) => InvoiceData) => void;
  onSaveDefaultRate: (primary: CurrencyCode, secondary: CurrencyCode, rate: number) => void;
  onSave: () => void;
  onNew: () => void;
  onOpenTemplates: () => void;
  onSelectTemplate: (templateId: TemplateId) => void;
  justSaved: boolean;
  errors: ValidationErrors;
  isSplitView?: boolean;
  layoutMode?: WorkspaceLayoutMode;
  onChangeLayoutMode?: (mode: WorkspaceLayoutMode) => void;
  displayProfile: DisplayProfile;
  displayMode: DeviceDisplayMode;
  onChangeDisplayMode: (mode: DeviceDisplayMode) => void;
  copy: UiCopy;
}

const INPUT_CLASS =
  'w-full px-3 py-2 text-[16px] sm:text-[13.5px] text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors placeholder:text-slate-400';

const LABEL_CLASS = 'block text-[12px] font-medium text-slate-600 mb-1';

export function InvoiceForm({
  invoice,
  customRates,
  onChange,
  onSaveDefaultRate,
  onSave,
  onNew,
  onOpenTemplates,
  onSelectTemplate,
  justSaved,
  errors,
  isSplitView = true,
  layoutMode = 'split',
  onChangeLayoutMode,
  displayProfile,
  displayMode,
  onChangeDisplayMode,
  copy,
}: InvoiceFormProps) {
  const isMobileDisplay = displayProfile === 'mobile';
  const activeDeviceButton: 'mobile' | 'ipad' | 'windows' =
    displayMode === 'mobile' || (displayMode === 'auto' && displayProfile === 'mobile')
      ? 'mobile'
      : displayMode === 'ipad' ||
          (displayMode === 'auto' &&
            (displayProfile === 'ipad-portrait' || displayProfile === 'ipad-landscape'))
        ? 'ipad'
        : 'windows';
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const itemFileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const check = validateImageFile(file);
    if (!check.valid) {
      setUploadError(check.reason === 'invalid-type' ? copy.imageErrorType : copy.imageErrorSize);
      return;
    }

    try {
      const result = await readAndOptimizeImage(file, {
        maxEdge: 480,
        preserveTransparency: true,
        quality: 0.9,
      });
      onChange((prev) => ({ ...prev, logoDataUrl: result }));
    } catch {
      setUploadError(copy.imageErrorType);
    }
  };

  const handleItemImageUpload = async (itemId: string, e: ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const check = validateImageFile(file);
    if (!check.valid) {
      setUploadError(check.reason === 'invalid-type' ? copy.imageErrorType : copy.imageErrorSize);
      return;
    }

    try {
      const result = await readAndOptimizeImage(file, {
        maxEdge: 360,
        preserveTransparency: false,
        quality: 0.82,
      });
      updateItem(itemId, { imageDataUrl: result });
    } catch {
      setUploadError(copy.imageErrorType);
    }
  };

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    onChange((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const addItem = () => {
    onChange((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          description: '',
          quantity: 1,
          unitPrice: 0,
          imageDataUrl: null,
        },
      ],
    }));
  };

  const removeItem = (id: string) => {
    onChange((prev) => ({
      ...prev,
      items: prev.items.length > 1 ? prev.items.filter((item) => item.id !== id) : prev.items,
    }));
  };

  const hasErrors = Object.keys(errors).length > 0;
  const imageSizes = resolveImageSizes(invoice.imageSizes);
  const hasAnyItemImage = invoice.items.some((item) => Boolean(item.imageDataUrl));

  const updateImageSize = (key: 'logoHeight' | 'itemImageSize', nextValue: number) => {
    onChange((prev) => ({
      ...prev,
      imageSizes: {
        ...resolveImageSizes(prev.imageSizes),
        [key]: nextValue,
      },
    }));
  };

  return (
    <div
      className={`bg-white flex flex-col ${
        isSplitView
          ? 'md:border-r border-slate-200'
          : 'md:border md:border-slate-200 md:rounded-xl md:overflow-hidden'
      }`}
    >
      {/* Studio Workspace Controls */}
      <div className="p-4 sm:p-5 border-b border-slate-200 space-y-4 bg-slate-50/60">
        {/* Top Row: Actions & Language / Currency */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onSave}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[36px] px-3.5 py-2 text-[13px] font-semibold bg-slate-900 text-white hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {justSaved ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{justSaved ? copy.savedFeedback : copy.saveInvoice}</span>
            </button>

            <button
              type="button"
              onClick={onNew}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[36px] px-3 py-2 text-[13px] font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copy.newInvoice}</span>
            </button>

            {layoutMode === 'edit' && onChangeLayoutMode && (
              <button
                type="button"
                onClick={() => onChangeLayoutMode('split')}
                className="hidden lg:inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 py-2 text-[12.5px] font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.splitTab}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Language Segmented Control */}
            <div
              role="group"
              aria-label={copy.languageLabel}
              className="inline-flex items-center p-0.5 bg-slate-200/80 rounded-md"
            >
              {(['km', 'en'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onChange((prev) => ({ ...prev, language: lang }))}
                  aria-pressed={invoice.language === lang}
                  className={`px-2.5 py-1 text-[12px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    invoice.language === lang
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang === 'km' ? 'ខ្មែរ' : 'EN'}
                </button>
              ))}
            </div>

            {/* Currency Select */}
            <select
              aria-label={copy.currencyLabel}
              value={invoice.currency}
              onChange={(e) => {
                const nextCurrency = e.target.value as CurrencyCode;
                onChange((prev) => {
                  const preferredSecondary =
                    prev.secondaryCurrency === nextCurrency
                      ? prev.currency
                      : prev.secondaryCurrency;
                  const nextSecondary = resolveSecondaryCurrency(nextCurrency, preferredSecondary);
                  const nextRate = getDefaultRateForPair(nextCurrency, nextSecondary, customRates);
                  return {
                    ...prev,
                    currency: nextCurrency,
                    secondaryCurrency: nextSecondary,
                    exchangeRateKhr: nextRate,
                  };
                });
              }}
              className="px-2.5 py-1.5 text-[12.5px] font-semibold text-slate-800 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-slate-900 cursor-pointer"
            >
              <option value="USD">USD ($)</option>
              <option value="KHR">KHR (៛)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
        </div>

        {/* Quick Template Switcher (01-10) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-slate-600">{copy.templateStripLabel}</span>
            <button
              type="button"
              onClick={onOpenTemplates}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-slate-900 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copy.browseAllTemplates}</span>
            </button>
          </div>

          <div
            className={`grid gap-1.5 ${
              isMobileDisplay
                ? 'grid-cols-5'
                : isSplitView
                  ? 'grid-cols-5 xl:grid-cols-10'
                  : 'grid-cols-5 sm:grid-cols-10'
            }`}
          >
            {INVOICE_TEMPLATES.map((tpl) => {
              const active = invoice.templateId === tpl.id;
              const label = invoice.language === 'km' ? tpl.nameKm : tpl.nameEn;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  title={`${tpl.number}. ${label}`}
                  aria-label={`${tpl.number}. ${label}`}
                  aria-pressed={active}
                  onClick={() => onSelectTemplate(tpl.id)}
                  className={`h-10 sm:h-9 text-[12px] font-mono-tabular font-semibold rounded-md border transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-950 text-white border-slate-950'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400 hover:text-slate-950'
                  }`}
                >
                  {tpl.number}
                </button>
              );
            })}
          </div>
        </div>

        {/* Accent Color Swatches */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-[12px] font-medium text-slate-600">{copy.accentLabel}</span>
          <div className="flex items-center gap-2.5 sm:gap-2">
            {ACCENT_SWATCHES.map((swatch) => {
              const selected = invoice.accentColor.toLowerCase() === swatch.hex.toLowerCase();
              const swatchName = invoice.language === 'km' ? swatch.labelKm : swatch.labelEn;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  aria-label={`${copy.accentLabel}: ${swatchName}`}
                  aria-pressed={selected}
                  onClick={() => onChange((prev) => ({ ...prev, accentColor: swatch.hex }))}
                  className={`w-7 h-7 sm:w-6 sm:h-6 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                    selected ? 'ring-2 ring-offset-2 ring-slate-900 scale-105' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                >
                  {selected && <Check className="w-3.5 h-3.5 text-white" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Mobile / iPad / Windows Display Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-200/80">
          <span className="text-[12px] font-medium text-slate-600">{copy.displayModeLabel}</span>
          <div
            role="group"
            aria-label={copy.displayModeLabel}
            className="inline-flex items-center p-0.5 bg-slate-200/80 rounded-md"
          >
            <button
              type="button"
              aria-pressed={activeDeviceButton === 'mobile'}
              onClick={() => onChangeDisplayMode('mobile')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeDeviceButton === 'mobile'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{copy.displayMobile}</span>
            </button>
            <button
              type="button"
              aria-pressed={activeDeviceButton === 'ipad'}
              onClick={() => onChangeDisplayMode('ipad')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeDeviceButton === 'ipad'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Tablet className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{copy.displayIpad}</span>
            </button>
            <button
              type="button"
              aria-pressed={activeDeviceButton === 'windows'}
              onClick={() => onChangeDisplayMode('windows')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeDeviceButton === 'windows'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{copy.displayWindows}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Validation Banner */}
      {hasErrors && (
        <div
          role="alert"
          className="mx-5 mt-4 p-3 rounded-md bg-red-50 border border-red-200 text-[12.5px] text-red-800"
        >
          {copy.validationBanner}
        </div>
      )}

      {/* Form Sections separated cleanly by hairlines */}
      <div className="divide-y divide-slate-200">
        {/* 1. Invoice Metadata */}
        <section className="p-4 sm:p-5 space-y-3.5">
          <h2 className="text-[14px] font-bold text-slate-900">{copy.sectionMeta}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <label htmlFor="invoice-number" className={LABEL_CLASS}>
                {copy.invoiceNumber} *
              </label>
              <input
                id="invoice-number"
                type="text"
                value={invoice.invoiceNumber}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, invoiceNumber: e.target.value }))
                }
                className={`${INPUT_CLASS} font-mono-tabular ${
                  errors.invoiceNumber ? 'border-red-500 focus:border-red-600 focus:ring-red-500' : ''
                }`}
                placeholder="INV-2026-001"
              />
              {errors.invoiceNumber && (
                <p className="text-[11.5px] text-red-600 mt-1">{errors.invoiceNumber}</p>
              )}
            </div>

            <div>
              <label htmlFor="invoice-status" className={LABEL_CLASS}>
                {copy.status}
              </label>
              <select
                id="invoice-status"
                value={invoice.status}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, status: e.target.value as InvoiceStatus }))
                }
                className={INPUT_CLASS}
              >
                <option value="unpaid">{copy.statuses.unpaid}</option>
                <option value="paid">{copy.statuses.paid}</option>
                <option value="overdue">{copy.statuses.overdue}</option>
                <option value="draft">{copy.statuses.draft}</option>
              </select>
            </div>

            <div>
              <label htmlFor="issue-date" className={LABEL_CLASS}>
                {copy.issueDate}
              </label>
              <input
                id="issue-date"
                type="date"
                value={invoice.issueDate}
                onChange={(e) => onChange((prev) => ({ ...prev, issueDate: e.target.value }))}
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="due-date" className={LABEL_CLASS}>
                {copy.dueDate}
              </label>
              <input
                id="due-date"
                type="date"
                value={invoice.dueDate}
                onChange={(e) => onChange((prev) => ({ ...prev, dueDate: e.target.value }))}
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>

          {/* Custom Exchange Rate & Dual Currency Panel */}
          <ExchangeRateControl
            invoice={invoice}
            customRates={customRates}
            onChange={onChange}
            onSaveDefaultRate={onSaveDefaultRate}
            error={errors.exchangeRate}
            copy={copy}
          />
        </section>

        {/* 2. Business Details */}
        <section className="p-5 space-y-3.5">
          <h2 className="text-[14px] font-bold text-slate-900">{copy.sectionBusiness}</h2>

          {uploadError && (
            <div
              role="alert"
              className="p-2.5 rounded-md bg-red-50 border border-red-200 text-[12px] text-red-700"
            >
              {uploadError}
            </div>
          )}

          {/* Visible Company Logo Upload / Preview Box */}
          <div className="p-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 space-y-3">
            <div className="flex items-center gap-3.5">
              <input
                ref={fileInputRef}
                data-testid="logo-upload-input"
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
                aria-label={copy.uploadLogo}
              />
              {invoice.logoDataUrl ? (
                <div className="w-14 h-14 rounded-md bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src={invoice.logoDataUrl}
                    alt={invoice.business.name || copy.uploadLogo}
                    referrerPolicy="no-referrer"
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label={copy.uploadLogo}
                  className="w-14 h-14 rounded-md bg-white border border-slate-200 hover:border-slate-400 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors shrink-0 cursor-pointer"
                >
                  <ImagePlus className="w-5 h-5" aria-hidden="true" />
                </button>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{invoice.logoDataUrl ? copy.changeLogo : copy.uploadLogo}</span>
                  </button>
                  {invoice.logoDataUrl && (
                    <button
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, logoDataUrl: null }))}
                      aria-label={copy.removeLogo}
                      className="inline-flex items-center gap-1 px-2 py-1.5 text-[12px] text-slate-500 hover:text-red-600 rounded-md border border-slate-200 bg-white whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{copy.removeLogo}</span>
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 mt-1">{copy.logoHint}</p>
              </div>
            </div>

            {invoice.logoDataUrl && (
              <div className="pt-2.5 border-t border-slate-200/80">
                <ImageSizeControl
                  id="logo-size-range"
                  testId="logo-size-control"
                  label={copy.logoSizeLabel}
                  value={imageSizes.logoHeight}
                  min={IMAGE_SIZE_LIMITS.logoHeight.min}
                  max={IMAGE_SIZE_LIMITS.logoHeight.max}
                  step={IMAGE_SIZE_LIMITS.logoHeight.step}
                  defaultValue={IMAGE_SIZE_LIMITS.logoHeight.default}
                  resetLabel={copy.sizeReset}
                  presets={[
                    { label: copy.sizeSmall, value: IMAGE_SIZE_LIMITS.logoHeight.presets[0] },
                    { label: copy.sizeMedium, value: IMAGE_SIZE_LIMITS.logoHeight.presets[1] },
                    { label: copy.sizeLarge, value: IMAGE_SIZE_LIMITS.logoHeight.presets[2] },
                  ]}
                  onChange={(val) => updateImageSize('logoHeight', val)}
                  compact
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div className="sm:col-span-2">
              <label htmlFor="business-name" className={LABEL_CLASS}>
                {copy.companyName} *
              </label>
              <input
                id="business-name"
                type="text"
                value={invoice.business.name}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    business: { ...prev.business, name: e.target.value },
                  }))
                }
                className={`${INPUT_CLASS} ${
                  errors.businessName ? 'border-red-500 focus:border-red-600 focus:ring-red-500' : ''
                }`}
              />
              {errors.businessName && (
                <p className="text-[11.5px] text-red-600 mt-1">{errors.businessName}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="business-address" className={LABEL_CLASS}>
                {copy.address}
              </label>
              <input
                id="business-address"
                type="text"
                value={invoice.business.address}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    business: { ...prev.business, address: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="business-phone" className={LABEL_CLASS}>
                {copy.phone}
              </label>
              <input
                id="business-phone"
                type="text"
                value={invoice.business.phone}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    business: { ...prev.business, phone: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="business-email" className={LABEL_CLASS}>
                {copy.email}
              </label>
              <input
                id="business-email"
                type="email"
                value={invoice.business.email}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    business: { ...prev.business, email: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="business-taxid" className={LABEL_CLASS}>
                {copy.taxId}
              </label>
              <input
                id="business-taxid"
                type="text"
                value={invoice.business.taxId ?? ''}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    business: { ...prev.business, taxId: e.target.value },
                  }))
                }
                className={`${INPUT_CLASS} font-mono-tabular`}
              />
            </div>

            <div>
              <label htmlFor="business-website" className={LABEL_CLASS}>
                {copy.website}
              </label>
              <input
                id="business-website"
                type="text"
                value={invoice.business.website ?? ''}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    business: { ...prev.business, website: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </section>

        {/* 3. Client Details */}
        <section className="p-5 space-y-3.5">
          <h2 className="text-[14px] font-bold text-slate-900">{copy.sectionClient}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div className="sm:col-span-2">
              <label htmlFor="client-name" className={LABEL_CLASS}>
                {copy.clientName} *
              </label>
              <input
                id="client-name"
                type="text"
                value={invoice.client.name}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    client: { ...prev.client, name: e.target.value },
                  }))
                }
                className={`${INPUT_CLASS} ${
                  errors.clientName ? 'border-red-500 focus:border-red-600 focus:ring-red-500' : ''
                }`}
              />
              {errors.clientName && (
                <p className="text-[11.5px] text-red-600 mt-1">{errors.clientName}</p>
              )}
            </div>

            <div>
              <label htmlFor="client-contact" className={LABEL_CLASS}>
                {copy.clientContact}
              </label>
              <input
                id="client-contact"
                type="text"
                value={invoice.client.contactName ?? ''}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    client: { ...prev.client, contactName: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="client-taxid" className={LABEL_CLASS}>
                {copy.taxId}
              </label>
              <input
                id="client-taxid"
                type="text"
                value={invoice.client.taxId ?? ''}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    client: { ...prev.client, taxId: e.target.value },
                  }))
                }
                className={`${INPUT_CLASS} font-mono-tabular`}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="client-address" className={LABEL_CLASS}>
                {copy.address}
              </label>
              <input
                id="client-address"
                type="text"
                value={invoice.client.address}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    client: { ...prev.client, address: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="client-phone" className={LABEL_CLASS}>
                {copy.phone}
              </label>
              <input
                id="client-phone"
                type="text"
                value={invoice.client.phone}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    client: { ...prev.client, phone: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="client-email" className={LABEL_CLASS}>
                {copy.email}
              </label>
              <input
                id="client-email"
                type="email"
                value={invoice.client.email}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    client: { ...prev.client, email: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </section>

        {/* 4. Line Items */}
        <section className="p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-bold text-slate-900">{copy.sectionItems}</h2>
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copy.addItem}</span>
            </button>
          </div>

          {errors.items && <p className="text-[12px] text-red-600">{errors.items}</p>}

          {hasAnyItemImage && (
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
              <ImageSizeControl
                id="item-photo-size-range"
                testId="item-image-size-control"
                label={copy.itemPhotoSizeLabel}
                value={imageSizes.itemImageSize}
                min={IMAGE_SIZE_LIMITS.itemImageSize.min}
                max={IMAGE_SIZE_LIMITS.itemImageSize.max}
                step={IMAGE_SIZE_LIMITS.itemImageSize.step}
                defaultValue={IMAGE_SIZE_LIMITS.itemImageSize.default}
                resetLabel={copy.sizeReset}
                presets={[
                  { label: copy.sizeSmall, value: IMAGE_SIZE_LIMITS.itemImageSize.presets[0] },
                  { label: copy.sizeMedium, value: IMAGE_SIZE_LIMITS.itemImageSize.presets[1] },
                  { label: copy.sizeLarge, value: IMAGE_SIZE_LIMITS.itemImageSize.presets[2] },
                ]}
                onChange={(val) => updateImageSize('itemImageSize', val)}
                compact
              />
            </div>
          )}

          <div className="space-y-3">
            {invoice.items.map((item, idx) => (
              <div
                key={item.id}
                className="pb-3 border-b border-slate-100 last:border-b-0 last:pb-0 space-y-2"
              >
                <div className="flex items-start gap-2">
                  {/* Per-item Product Image Uploader */}
                  <div className="relative shrink-0">
                    <input
                      ref={(el) => {
                        itemFileInputRefs.current[item.id] = el;
                      }}
                      data-testid={`item-image-input-${idx}`}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleItemImageUpload(item.id, e)}
                      className="hidden"
                      aria-label={`${copy.itemPhotoAdd} #${idx + 1}`}
                    />
                    {item.imageDataUrl ? (
                      <div className="relative w-10 h-10 rounded-md overflow-hidden border border-slate-200 bg-slate-50 group">
                        <button
                          type="button"
                          onClick={() => itemFileInputRefs.current[item.id]?.click()}
                          aria-label={`${copy.itemPhotoChange} #${idx + 1}`}
                          title={copy.itemPhotoChange}
                          className="w-full h-full block cursor-pointer"
                        >
                          <img
                            src={item.imageDataUrl}
                            alt={item.description || `#${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateItem(item.id, { imageDataUrl: null })}
                          aria-label={`${copy.itemPhotoRemove} #${idx + 1}`}
                          className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-bl bg-slate-900/85 text-white flex items-center justify-center hover:bg-red-600 cursor-pointer"
                        >
                          <X className="w-2.5 h-2.5" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => itemFileInputRefs.current[item.id]?.click()}
                        aria-label={`${copy.itemPhotoAdd} #${idx + 1}`}
                        title={copy.itemPhotoAdd}
                        className="w-10 h-10 rounded-md border border-dashed border-slate-300 bg-slate-50 hover:border-slate-500 hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ImagePlus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className="flex-1">
                    <label htmlFor={`item-desc-${item.id}`} className="sr-only">
                      {copy.itemDescription} #{idx + 1}
                    </label>
                    <input
                      id={`item-desc-${item.id}`}
                      type="text"
                      value={item.description}
                      placeholder={copy.itemDescription}
                      onChange={(e) => updateItem(item.id, { description: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    disabled={invoice.items.length <= 1}
                    aria-label={`Delete item ${item.description || `#${idx + 1}`}`}
                    className="mt-0.5 p-2 text-slate-400 hover:text-red-600 disabled:opacity-30 disabled:cursor-not-allowed rounded-md transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-12 gap-2 items-center">
                  <div className="col-span-3">
                    <label htmlFor={`item-qty-${item.id}`} className="block text-[11px] text-slate-500 mb-0.5">
                      {copy.itemQty}
                    </label>
                    <input
                      id={`item-qty-${item.id}`}
                      type="number"
                      min={0}
                      step="any"
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(item.id, { quantity: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className={`${INPUT_CLASS} font-mono-tabular text-right`}
                    />
                  </div>
                  <div className="col-span-5">
                    <label htmlFor={`item-price-${item.id}`} className="block text-[11px] text-slate-500 mb-0.5">
                      {copy.itemPrice}
                    </label>
                    <input
                      id={`item-price-${item.id}`}
                      type="number"
                      min={0}
                      step="any"
                      value={item.unitPrice}
                      onChange={(e) =>
                        updateItem(item.id, {
                          unitPrice: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className={`${INPUT_CLASS} font-mono-tabular text-right`}
                    />
                  </div>
                  <div className="col-span-4 text-right">
                    <div className="text-[11px] text-slate-500 mb-0.5">{copy.itemTotal}</div>
                    <div className="py-2 text-[13.5px] font-semibold font-mono-tabular text-slate-900">
                      {formatMoney(calculateLineTotal(item), invoice.currency)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Tax, Discount, Shipping & Paid */}
        <section className="p-4 sm:p-5 space-y-3.5">
          <h2 className="text-[14px] font-bold text-slate-900">{copy.sectionTotals}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <label htmlFor="tax-rate" className={LABEL_CLASS}>
                {copy.taxRate}
              </label>
              <input
                id="tax-rate"
                type="number"
                min={0}
                max={100}
                step="any"
                value={invoice.taxRate}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    taxRate: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className={`${INPUT_CLASS} font-mono-tabular text-right`}
              />
            </div>

            <div>
              <label htmlFor="discount-val" className={LABEL_CLASS}>
                {copy.discount}
              </label>
              <div className="flex">
                <input
                  id="discount-val"
                  type="number"
                  min={0}
                  step="any"
                  value={invoice.discountValue}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      discountValue: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className={`${INPUT_CLASS} rounded-r-none font-mono-tabular text-right`}
                />
                <select
                  aria-label="Discount Type"
                  value={invoice.discountType}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      discountType: e.target.value as DiscountType,
                    }))
                  }
                  className="px-2.5 text-[12.5px] font-semibold bg-slate-100 border border-l-0 border-slate-300 rounded-r-md focus:outline-none cursor-pointer"
                >
                  <option value="percent">%</option>
                  <option value="fixed">{invoice.currency}</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="shipping-fee" className={LABEL_CLASS}>
                {copy.shippingFee}
              </label>
              <input
                id="shipping-fee"
                type="number"
                min={0}
                step="any"
                value={invoice.shippingFee}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    shippingFee: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className={`${INPUT_CLASS} font-mono-tabular text-right`}
              />
            </div>

            <div>
              <label htmlFor="amount-paid" className={LABEL_CLASS}>
                {copy.amountPaid}
              </label>
              <input
                id="amount-paid"
                type="number"
                min={0}
                step="any"
                value={invoice.amountPaid}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    amountPaid: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className={`${INPUT_CLASS} font-mono-tabular text-right`}
              />
            </div>
          </div>
        </section>

        {/* 6. Payment & Notes */}
        <section className="p-5 space-y-3.5">
          <h2 className="text-[14px] font-bold text-slate-900">{copy.sectionPayment}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div className="sm:col-span-2">
              <label htmlFor="payment-bank" className={LABEL_CLASS}>
                {copy.bankName}
              </label>
              <input
                id="payment-bank"
                type="text"
                value={invoice.paymentBank}
                onChange={(e) => onChange((prev) => ({ ...prev, paymentBank: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="payment-acc-name" className={LABEL_CLASS}>
                {copy.accountName}
              </label>
              <input
                id="payment-acc-name"
                type="text"
                value={invoice.paymentAccountName}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, paymentAccountName: e.target.value }))
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="payment-acc-no" className={LABEL_CLASS}>
                {copy.accountNumber}
              </label>
              <input
                id="payment-acc-no"
                type="text"
                value={invoice.paymentAccountNumber}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, paymentAccountNumber: e.target.value }))
                }
                className={`${INPUT_CLASS} font-mono-tabular`}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="invoice-notes" className={LABEL_CLASS}>
                {copy.notes}
              </label>
              <textarea
                id="invoice-notes"
                rows={2}
                value={invoice.notes}
                onChange={(e) => onChange((prev) => ({ ...prev, notes: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="invoice-terms" className={LABEL_CLASS}>
                {copy.terms}
              </label>
              <textarea
                id="invoice-terms"
                rows={2}
                value={invoice.terms}
                onChange={(e) => onChange((prev) => ({ ...prev, terms: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </section>

        {/* 7. Images, Payment QR & Stamp */}
        <InvoiceImagesSection invoice={invoice} onChange={onChange} copy={copy} />
      </div>
    </div>
  );
}
